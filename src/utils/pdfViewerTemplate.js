import { PDFJS_MAIN, PDFJS_WORKER } from "../vendor/pdfjsBundle";

/**
 * Gera o HTML autocontido do leitor de PDF offline utilizando PDF.js embutido.
 */
export function buildPdfViewerHtml() {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=4.0, user-scalable=yes" />
  <title>Lêbook Reader</title>
  <style>
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: #F4F1EA;
      color: #1C1917;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      overflow-x: auto;
    }
    body.dark {
      background: #181816;
      color: #E7E5E0;
    }
    #viewer-container {
      padding: 64px 8px 80px 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      min-height: 100vh;
    }
    .page-slot {
      position: relative;
      background: #FFFFFF;
      border-radius: 4px;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.10);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    body.dark .page-slot {
      background: #262523;
      box-shadow: 0 1px 6px rgba(0, 0, 0, 0.45);
    }
    .page-slot canvas {
      display: block;
    }
    .page-placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      color: #9C958D;
      pointer-events: none;
    }
    .page-badge {
      position: absolute;
      right: 8px;
      bottom: 6px;
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 999px;
      background: rgba(28, 25, 23, 0.45);
      color: #FAF8F5;
      pointer-events: none;
    }
  </style>
</head>
<body>
  <div id="viewer-container"></div>

  <script id="pdf-worker-src" type="text/plain">${PDFJS_WORKER}</script>
  <script>${PDFJS_MAIN}</script>
  <script>
    (function () {
      var container = document.getElementById("viewer-container");
      var base64Chunks = [];
      var pdfDoc = null;
      var totalPages = 0;
      var currentPage = 1;
      var zoomFactor = 1;
      var pageSlots = [];
      var pageAspectRatios = {};
      var defaultAspectRatio = 1.414;
      var renderTasks = {};
      var renderedPages = {};
      var observer = null;
      var scrollTimer = null;
      var programmaticScrollUntil = 0;
      var workerBlobUrl = null;

      function postToApp(payload) {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
      }

      try {
        var workerCode = document.getElementById("pdf-worker-src").textContent;
        var blob = new Blob([workerCode], { type: "application/javascript" });
        workerBlobUrl = URL.createObjectURL(blob);
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerBlobUrl;
      } catch (e) {
        workerBlobUrl = null;
      }

      function base64ToUint8Array(base64) {
        var binary = atob(base64);
        var len = binary.length;
        var bytes = new Uint8Array(len);
        for (var i = 0; i < len; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
      }

      function getTargetPageWidth() {
        var baseWidth = Math.max(260, (window.innerWidth || 360) - 16);
        return Math.round(baseWidth * zoomFactor);
      }

      function updateSlotDimensions() {
        var width = getTargetPageWidth();
        for (var i = 0; i < pageSlots.length; i++) {
          var pageNum = i + 1;
          var ratio = pageAspectRatios[pageNum] || defaultAspectRatio;
          var slot = pageSlots[i];
          slot.style.width = width + "px";
          slot.style.height = Math.round(width * ratio) + "px";
        }
      }

      function cleanupFarPages(centerPage) {
        var keepRadius = 6;
        Object.keys(renderedPages).forEach(function (key) {
          var pageNum = Number(key);
          if (Math.abs(pageNum - centerPage) > keepRadius) {
            if (renderTasks[pageNum]) {
              try { renderTasks[pageNum].cancel(); } catch (e) {}
              delete renderTasks[pageNum];
            }
            var slot = pageSlots[pageNum - 1];
            if (slot) {
              var canvas = slot.querySelector("canvas");
              if (canvas) {
                canvas.width = 0;
                canvas.height = 0;
                canvas.remove();
              }
              var placeholder = slot.querySelector(".page-placeholder");
              if (placeholder) placeholder.style.display = "flex";
            }
            delete renderedPages[pageNum];
          }
        });
      }

      function renderPage(pageNum) {
        if (!pdfDoc || renderedPages[pageNum] || renderTasks[pageNum]) {
          return;
        }
        var slot = pageSlots[pageNum - 1];
        if (!slot) return;

        renderedPages[pageNum] = "pending";
        pdfDoc.getPage(pageNum).then(function (page) {
          if (!pdfDoc || renderedPages[pageNum] !== "pending") return;

          var unscaled = page.getViewport({ scale: 1 });
          var ratio = unscaled.height / unscaled.width;
          pageAspectRatios[pageNum] = ratio;

          var cssWidth = getTargetPageWidth();
          var cssHeight = Math.round(cssWidth * ratio);
          slot.style.width = cssWidth + "px";
          slot.style.height = cssHeight + "px";

          var dpr = Math.min(window.devicePixelRatio || 1, 2.25);
          var cssScale = cssWidth / unscaled.width;
          var renderViewport = page.getViewport({ scale: cssScale * dpr });

          var oldCanvas = slot.querySelector("canvas");
          if (oldCanvas) oldCanvas.remove();

          var canvas = document.createElement("canvas");
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = cssWidth + "px";
          canvas.style.height = cssHeight + "px";

          slot.insertBefore(canvas, slot.firstChild);

          var ctx = canvas.getContext("2d", { alpha: false });
          var task = page.render({
            canvasContext: ctx,
            viewport: renderViewport
          });
          renderTasks[pageNum] = task;

          return task.promise.then(function () {
            delete renderTasks[pageNum];
            renderedPages[pageNum] = true;
            var placeholder = slot.querySelector(".page-placeholder");
            if (placeholder) placeholder.style.display = "none";
          });
        }).catch(function () {
          delete renderTasks[pageNum];
          if (renderedPages[pageNum] === "pending") {
            delete renderedPages[pageNum];
          }
        });
      }

      function setupObserver() {
        if (observer) {
          observer.disconnect();
        }
        if ("IntersectionObserver" in window) {
          observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                var pageNum = Number(entry.target.getAttribute("data-page"));
                renderPage(pageNum);
              }
            });
          }, { rootMargin: "1200px 0px" });

          pageSlots.forEach(function (slot) {
            observer.observe(slot);
          });
        } else {
          for (var i = 1; i <= Math.min(totalPages, 5); i++) {
            renderPage(i);
          }
        }
      }

      function detectVisiblePage() {
        if (!pageSlots.length) return currentPage;
        var viewportMid = window.scrollY + window.innerHeight * 0.42;
        var bestPage = currentPage;
        var bestDist = Infinity;

        for (var i = 0; i < pageSlots.length; i++) {
          var slot = pageSlots[i];
          var top = slot.offsetTop;
          var bottom = top + slot.offsetHeight;
          if (viewportMid >= top && viewportMid <= bottom) {
            return i + 1;
          }
          var center = (top + bottom) / 2;
          var dist = Math.abs(center - viewportMid);
          if (dist < bestDist) {
            bestDist = dist;
            bestPage = i + 1;
          }
        }
        return bestPage;
      }

      function renderWindowAround(pageNum) {
        var start = Math.max(1, pageNum - 2);
        var end = Math.min(totalPages, pageNum + 2);
        for (var p = start; p <= end; p++) {
          renderPage(p);
        }
        cleanupFarPages(pageNum);
      }

      function scrollToPageInternal(pageNum, smooth) {
        if (!pageSlots.length) return;
        var clamped = Math.max(1, Math.min(pageNum, totalPages));
        var slot = pageSlots[clamped - 1];
        if (!slot) return;

        programmaticScrollUntil = Date.now() + 700;
        currentPage = clamped;
        renderWindowAround(clamped);

        window.scrollTo({
          top: Math.max(0, slot.offsetTop - 58),
          behavior: smooth ? "smooth" : "auto"
        });

        postToApp({
          type: "pageChange",
          currentPage: currentPage,
          totalPages: totalPages
        });
      }

      window.addEventListener("scroll", function () {
        if (!pdfDoc) return;
        if (scrollTimer) clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function () {
          if (Date.now() < programmaticScrollUntil) return;
          var detected = detectVisiblePage();
          renderWindowAround(detected);
          if (detected !== currentPage) {
            currentPage = detected;
            postToApp({
              type: "pageChange",
              currentPage: currentPage,
              totalPages: totalPages
            });
          }
        }, 120);
      }, { passive: true });

      // Toque simples para alternar barras do leitor
      var tapStartX = 0;
      var tapStartY = 0;
      var tapMoved = false;
      document.addEventListener("touchstart", function (e) {
        if (e.touches.length !== 1) { tapMoved = true; return; }
        tapStartX = e.touches[0].clientX;
        tapStartY = e.touches[0].clientY;
        tapMoved = false;
      }, { passive: true });
      document.addEventListener("touchmove", function (e) {
        if (!e.touches.length) return;
        var dx = Math.abs(e.touches[0].clientX - tapStartX);
        var dy = Math.abs(e.touches[0].clientY - tapStartY);
        if (dx > 10 || dy > 10) tapMoved = true;
      }, { passive: true });
      document.addEventListener("touchend", function () {
        if (!tapMoved && pdfDoc) {
          postToApp({ type: "toggleControls" });
        }
      }, { passive: true });

      function buildSlots() {
        container.innerHTML = "";
        pageSlots = [];
        var width = getTargetPageWidth();

        for (var i = 1; i <= totalPages; i++) {
          var ratio = pageAspectRatios[i] || defaultAspectRatio;
          var slot = document.createElement("div");
          slot.className = "page-slot";
          slot.setAttribute("data-page", String(i));
          slot.style.width = width + "px";
          slot.style.height = Math.round(width * ratio) + "px";

          var placeholder = document.createElement("div");
          placeholder.className = "page-placeholder";
          placeholder.textContent = "Página " + i;
          slot.appendChild(placeholder);

          var badge = document.createElement("div");
          badge.className = "page-badge";
          badge.textContent = i + " / " + totalPages;
          slot.appendChild(badge);

          container.appendChild(slot);
          pageSlots.push(slot);
        }
      }

      async function loadDocument(bytes, initialPage) {
        try {
          var loadingTask = pdfjsLib.getDocument({
            data: bytes,
            disableWorker: !workerBlobUrl
          });
          pdfDoc = await loadingTask.promise;
        } catch (workerErr) {
          // Fallback automático sem Web Worker caso o WebView restrinja Blob Worker
          var fallbackTask = pdfjsLib.getDocument({
            data: bytes,
            disableWorker: true
          });
          pdfDoc = await fallbackTask.promise;
        }

        totalPages = pdfDoc.numPages || 1;
        var firstPage = await pdfDoc.getPage(1);
        var vp = firstPage.getViewport({ scale: 1 });
        defaultAspectRatio = vp.height / vp.width;
        pageAspectRatios[1] = defaultAspectRatio;

        buildSlots();
        setupObserver();

        var startPage = Math.max(1, Math.min(Number(initialPage) || 1, totalPages));
        currentPage = startPage;
        renderWindowAround(startPage);

        if (startPage > 1) {
          setTimeout(function () {
            scrollToPageInternal(startPage, false);
          }, 80);
        }

        postToApp({
          type: "loaded",
          totalPages: totalPages,
          currentPage: startPage
        });
      }

      window.__lebookReset = function () {
        base64Chunks = [];
        Object.keys(renderTasks).forEach(function (k) {
          try { renderTasks[k].cancel(); } catch (e) {}
        });
        renderTasks = {};
        renderedPages = {};
        if (pdfDoc) {
          try { pdfDoc.destroy(); } catch (e) {}
          pdfDoc = null;
        }
        container.innerHTML = "";
        pageSlots = [];
      };

      window.__lebookPushChunk = function (chunk) {
        base64Chunks.push(chunk);
      };

      window.__lebookOpenPdf = function (initialPage) {
        try {
          var fullBase64 = base64Chunks.join("");
          base64Chunks = [];
          var bytes = base64ToUint8Array(fullBase64);
          fullBase64 = "";
          loadDocument(bytes, initialPage).catch(function (err) {
            postToApp({
              type: "error",
              message: err && err.message ? err.message : "Falha ao abrir o PDF."
            });
          });
        } catch (err) {
          postToApp({
            type: "error",
            message: err && err.message ? err.message : "Erro ao processar o arquivo PDF."
          });
        }
      };

      window.__lebookGoToPage = function (pageNum) {
        scrollToPageInternal(Number(pageNum) || 1, true);
      };

      window.__lebookSetZoom = function (nextZoom) {
        if (!pdfDoc) return;
        var anchorPage = currentPage;
        zoomFactor = Math.max(0.8, Math.min(2.2, Number(nextZoom) || 1));
        Object.keys(renderTasks).forEach(function (k) {
          try { renderTasks[k].cancel(); } catch (e) {}
        });
        renderTasks = {};
        renderedPages = {};
        pageSlots.forEach(function (slot) {
          var canvas = slot.querySelector("canvas");
          if (canvas) { canvas.width = 0; canvas.height = 0; canvas.remove(); }
          var placeholder = slot.querySelector(".page-placeholder");
          if (placeholder) placeholder.style.display = "flex";
        });
        updateSlotDimensions();
        scrollToPageInternal(anchorPage, false);
      };

      window.__lebookSetTheme = function (theme) {
        if (theme === "dark") {
          document.body.classList.add("dark");
        } else {
          document.body.classList.remove("dark");
        }
      };

      postToApp({ type: "ready" });
    })();
  </script>
</body>
</html>`;
}
