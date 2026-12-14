import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import {
  ensurePdfViewerHtmlFile,
  readPdfBase64Chunks,
} from "../services/pdfViewerService";
import { getReadingProgress } from "../utils/bookHelpers";

/**
 * Leitor de PDF embutido offline com salvamento automático da última página lida.
 */
export default function PdfReaderModal({
  visible,
  book,
  onClose,
  onSaveProgress,
}) {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef(null);
  const saveTimerRef = useRef(null);
  const injectedRef = useRef(false);

  const initialPage = Math.max(1, book?.currentPage || 1);
  const latestPageRef = useRef(book?.currentPage || 0);
  const latestTotalPagesRef = useRef(book?.totalPages || 0);
  const lastSavedKeyRef = useRef(
    `${book?.currentPage || 0}:${book?.totalPages || 0}`
  );

  const [viewerUri, setViewerUri] = useState(null);
  const [pdfChunks, setPdfChunks] = useState(null);
  const [webReady, setWebReady] = useState(false);
  const [pdfLoaded, setPdfLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(book?.totalPages || 0);
  const [zoom, setZoom] = useState(1);
  const [theme, setTheme] = useState("light");
  const [controlsVisible, setControlsVisible] = useState(true);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [jumpValue, setJumpValue] = useState(String(initialPage));

  const persistProgressNow = useCallback(
    async (pageToSave, totalToSave) => {
      if (!book) {
        return;
      }

      const safePage = Math.max(0, Number(pageToSave) || 0);
      const safeTotal = Math.max(0, Number(totalToSave) || 0);
      const key = `${safePage}:${safeTotal}`;
      if (key === lastSavedKeyRef.current) {
        return;
      }

      lastSavedKeyRef.current = key;
      const nextStatus =
        safeTotal > 0 && safePage >= safeTotal
          ? "completed"
          : safePage > 0
            ? "reading"
            : "unread";

      try {
        await onSaveProgress(book.id, {
          currentPage: safePage,
          totalPages: safeTotal > 0 ? safeTotal : undefined,
          status: nextStatus,
        });
      } catch {
        // Mantém a leitura fluida mesmo se uma gravação intermediária falhar
      }
    },
    [book, onSaveProgress]
  );

  const schedulePersistProgress = useCallback(
    (pageToSave, totalToSave) => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        persistProgressNow(pageToSave, totalToSave);
      }, 600);
    },
    [persistProgressNow]
  );

  useEffect(() => {
    let cancelled = false;

    async function prepareReader() {
      if (!book?.pdfUri) {
        if (!cancelled) {
          setLoadError("Nenhum arquivo PDF vinculado a este livro.");
        }
        return;
      }

      try {
        const [htmlUri, chunks] = await Promise.all([
          ensurePdfViewerHtmlFile(),
          readPdfBase64Chunks(book.pdfUri),
        ]);

        if (!cancelled) {
          setViewerUri(htmlUri);
          setPdfChunks(chunks);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err.message || "Não foi possível carregar o arquivo PDF."
          );
        }
      }
    }

    prepareReader();

    return () => {
      cancelled = true;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [book]);

  useEffect(() => {
    if (!webReady || !pdfChunks || injectedRef.current || !webViewRef.current) {
      return;
    }

    injectedRef.current = true;
    const startPage = Math.max(1, book?.currentPage || 1);

    webViewRef.current.injectJavaScript(
      `window.__lebookSetTheme(${JSON.stringify(theme)}); window.__lebookReset(); true;`
    );

    for (const chunk of pdfChunks) {
      webViewRef.current.injectJavaScript(
        `window.__lebookPushChunk(${JSON.stringify(chunk)}); true;`
      );
    }

    webViewRef.current.injectJavaScript(
      `window.__lebookOpenPdf(${startPage}); true;`
    );
  }, [webReady, pdfChunks, book, theme]);

  async function handleCloseReader() {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (pdfLoaded) {
      await persistProgressNow(
        latestPageRef.current,
        latestTotalPagesRef.current
      );
    }
    onClose();
  }

  function handleWebViewMessage(event) {
    let message;
    try {
      message = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }

    if (message.type === "ready") {
      setWebReady(true);
      return;
    }

    if (message.type === "loaded") {
      const nextTotal = Number(message.totalPages) || 0;
      const nextCurrent = Number(message.currentPage) || 1;
      latestPageRef.current = nextCurrent;
      latestTotalPagesRef.current = nextTotal;
      setTotalPages(nextTotal);
      setCurrentPage(nextCurrent);
      setJumpValue(String(nextCurrent));
      setPdfLoaded(true);
      persistProgressNow(nextCurrent, nextTotal);
      return;
    }

    if (message.type === "pageChange") {
      const nextCurrent = Number(message.currentPage) || 1;
      const nextTotal = Number(message.totalPages) || latestTotalPagesRef.current;
      latestPageRef.current = nextCurrent;
      if (nextTotal > 0) {
        latestTotalPagesRef.current = nextTotal;
        setTotalPages(nextTotal);
      }
      setCurrentPage(nextCurrent);
      setJumpValue(String(nextCurrent));
      schedulePersistProgress(nextCurrent, nextTotal);
      return;
    }

    if (message.type === "toggleControls") {
      setControlsVisible((prev) => !prev);
      setJumpOpen(false);
      return;
    }

    if (message.type === "error") {
      setLoadError(message.message || "Falha ao renderizar o PDF.");
    }
  }

  function goToPage(pageNum) {
    if (!webViewRef.current || !pdfLoaded) {
      return;
    }
    const maxPage = totalPages > 0 ? totalPages : pageNum;
    const clamped = Math.max(1, Math.min(pageNum, maxPage));
    webViewRef.current.injectJavaScript(
      `window.__lebookGoToPage(${clamped}); true;`
    );
  }

  function handleChangeZoom(delta) {
    if (!webViewRef.current || !pdfLoaded) {
      return;
    }
    const nextZoom = Math.max(
      0.8,
      Math.min(2.0, Math.round((zoom + delta) * 10) / 10)
    );
    setZoom(nextZoom);
    webViewRef.current.injectJavaScript(
      `window.__lebookSetZoom(${nextZoom}); true;`
    );
  }

  function handleToggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(
        `window.__lebookSetTheme(${JSON.stringify(nextTheme)}); true;`
      );
    }
  }

  function handleConfirmJump() {
    const parsed = parseInt(jumpValue, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      goToPage(parsed);
    }
    setJumpOpen(false);
  }

  if (!book) {
    return null;
  }

  const isDark = theme === "dark";
  const progress = getReadingProgress(currentPage, totalPages);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={handleCloseReader}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <View
        className={isDark ? "flex-1 bg-[#181816]" : "flex-1 bg-[#F4F1EA]"}
      >
        {/* Área de renderização do PDF */}
        {loadError ? (
          <View className="flex-1 items-center justify-center px-8">
            <View className="w-12 h-12 rounded-2xl bg-surface border border-border items-center justify-center mb-4">
              <Feather name="alert-circle" size={22} color="#991B1B" />
            </View>
            <Text
              className={
                isDark
                  ? "text-base font-semibold text-[#E7E5E0] text-center"
                  : "text-base font-semibold text-ink text-center"
              }
            >
              Não foi possível abrir o PDF
            </Text>
            <Text className="text-sm text-secondary text-center mt-1.5 leading-5">
              {loadError}
            </Text>
            <Pressable
              onPress={handleCloseReader}
              className="mt-5 px-5 h-10 rounded-full bg-accent items-center justify-center"
            >
              <Text className="text-sm font-semibold text-paper">Voltar</Text>
            </Pressable>
          </View>
        ) : viewerUri ? (
          <WebView
            ref={webViewRef}
            source={{ uri: viewerUri }}
            originWhitelist={["*"]}
            javaScriptEnabled
            domStorageEnabled
            allowFileAccess
            allowFileAccessFromFileURLs
            allowUniversalAccessFromFileURLs
            setBuiltInZoomControls
            setDisplayZoomControls={false}
            showsVerticalScrollIndicator={false}
            onMessage={handleWebViewMessage}
            onError={() =>
              setLoadError("Erro interno ao inicializar o leitor de PDF.")
            }
            style={{
              flex: 1,
              backgroundColor: isDark ? "#181816" : "#F4F1EA",
            }}
          />
        ) : null}

        {/* Indicador de carregamento */}
        {!pdfLoaded && !loadError ? (
          <View
            pointerEvents="none"
            className="absolute inset-0 items-center justify-center bg-paper/90"
          >
            <ActivityIndicator size="small" color="#46644D" />
            <Text className="text-xs font-medium text-secondary mt-3">
              Abrindo {book.title}...
            </Text>
          </View>
        ) : null}

        {/* Barra superior do leitor */}
        {controlsVisible ? (
          <View
            style={{ paddingTop: insets.top + 8 }}
            className={
              isDark
                ? "absolute top-0 left-0 right-0 px-4 pb-3 bg-[#181816]/95 border-b border-white/10 flex-row items-center justify-between"
                : "absolute top-0 left-0 right-0 px-4 pb-3 bg-paper/95 border-b border-border flex-row items-center justify-between"
            }
          >
            <Pressable
              onPress={handleCloseReader}
              hitSlop={10}
              accessibilityLabel="Voltar para biblioteca"
              className="flex-row items-center py-1 pr-2"
            >
              <Feather
                name="arrow-left"
                size={20}
                color={isDark ? "#E7E5E0" : "#1C1917"}
              />
            </Pressable>

            <View className="flex-1 mx-2">
              <Text
                numberOfLines={1}
                className={
                  isDark
                    ? "text-sm font-semibold text-[#E7E5E0]"
                    : "text-sm font-semibold text-ink"
                }
              >
                {book.title}
              </Text>
              <Text className="text-[11px] text-secondary">
                {totalPages > 0
                  ? `Pág. ${currentPage} de ${totalPages} · ${progress}%`
                  : "Carregando páginas..."}
              </Text>
            </View>

            <View className="flex-row items-center gap-1.5">
              <Pressable
                onPress={() => handleChangeZoom(-0.2)}
                hitSlop={6}
                accessibilityLabel="Diminuir zoom"
                className={
                  isDark
                    ? "w-8 h-8 rounded-lg bg-white/10 items-center justify-center"
                    : "w-8 h-8 rounded-lg bg-surface border border-border items-center justify-center"
                }
              >
                <Feather
                  name="zoom-out"
                  size={15}
                  color={isDark ? "#E7E5E0" : "#1C1917"}
                />
              </Pressable>

              <Pressable
                onPress={() => handleChangeZoom(0.2)}
                hitSlop={6}
                accessibilityLabel="Aumentar zoom"
                className={
                  isDark
                    ? "w-8 h-8 rounded-lg bg-white/10 items-center justify-center"
                    : "w-8 h-8 rounded-lg bg-surface border border-border items-center justify-center"
                }
              >
                <Feather
                  name="zoom-in"
                  size={15}
                  color={isDark ? "#E7E5E0" : "#1C1917"}
                />
              </Pressable>

              <Pressable
                onPress={handleToggleTheme}
                hitSlop={6}
                accessibilityLabel="Alternar tema de leitura"
                className={
                  isDark
                    ? "w-8 h-8 rounded-lg bg-white/10 items-center justify-center"
                    : "w-8 h-8 rounded-lg bg-surface border border-border items-center justify-center"
                }
              >
                <Feather
                  name={isDark ? "sun" : "moon"}
                  size={15}
                  color={isDark ? "#E7E5E0" : "#1C1917"}
                />
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* Barra inferior de navegação entre páginas */}
        {controlsVisible && pdfLoaded ? (
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 10) }}
            className={
              isDark
                ? "absolute bottom-0 left-0 right-0 bg-[#181816]/95 border-t border-white/10"
                : "absolute bottom-0 left-0 right-0 bg-paper/95 border-t border-border"
            }
          >
            {jumpOpen ? (
              <View className="px-4 pt-3 pb-1 flex-row items-center gap-2">
                <Text
                  className={
                    isDark
                      ? "text-xs text-[#D6D3CD]"
                      : "text-xs text-secondary"
                  }
                >
                  Ir para página:
                </Text>
                <TextInput
                  value={jumpValue}
                  onChangeText={(txt) =>
                    setJumpValue(txt.replace(/[^0-9]/g, ""))
                  }
                  keyboardType="number-pad"
                  autoFocus
                  onSubmitEditing={handleConfirmJump}
                  className={
                    isDark
                      ? "w-20 h-8 rounded-lg bg-white/10 px-2.5 text-center text-xs font-semibold text-[#E7E5E0]"
                      : "w-20 h-8 rounded-lg bg-surface border border-border px-2.5 text-center text-xs font-semibold text-ink"
                  }
                />
                <Pressable
                  onPress={handleConfirmJump}
                  className="px-3 h-8 rounded-lg bg-accent items-center justify-center"
                >
                  <Text className="text-xs font-semibold text-paper">Ir</Text>
                </Pressable>
              </View>
            ) : null}

            <View className="px-4 py-2.5 flex-row items-center justify-between">
              <Pressable
                disabled={currentPage <= 1}
                onPress={() => goToPage(currentPage - 1)}
                className="flex-row items-center px-3 py-1.5 rounded-lg active:opacity-70"
              >
                <Feather
                  name="chevron-left"
                  size={18}
                  color={
                    currentPage <= 1
                      ? "#9C958D"
                      : isDark
                        ? "#E7E5E0"
                        : "#1C1917"
                  }
                />
                <Text
                  className={
                    currentPage <= 1
                      ? "text-xs font-medium text-muted ml-1"
                      : isDark
                        ? "text-xs font-medium text-[#E7E5E0] ml-1"
                        : "text-xs font-medium text-ink ml-1"
                  }
                >
                  Anterior
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setJumpOpen((prev) => !prev)}
                className={
                  isDark
                    ? "px-3.5 py-1.5 rounded-full bg-white/10"
                    : "px-3.5 py-1.5 rounded-full bg-surface border border-border"
                }
              >
                <Text
                  className={
                    isDark
                      ? "text-xs font-semibold text-[#E7E5E0]"
                      : "text-xs font-semibold text-ink"
                  }
                >
                  {currentPage} / {totalPages}
                </Text>
              </Pressable>

              <Pressable
                disabled={totalPages > 0 && currentPage >= totalPages}
                onPress={() => goToPage(currentPage + 1)}
                className="flex-row items-center px-3 py-1.5 rounded-lg active:opacity-70"
              >
                <Text
                  className={
                    totalPages > 0 && currentPage >= totalPages
                      ? "text-xs font-medium text-muted mr-1"
                      : isDark
                        ? "text-xs font-medium text-[#E7E5E0] mr-1"
                        : "text-xs font-medium text-ink mr-1"
                  }
                >
                  Próxima
                </Text>
                <Feather
                  name="chevron-right"
                  size={18}
                  color={
                    totalPages > 0 && currentPage >= totalPages
                      ? "#9C958D"
                      : isDark
                        ? "#E7E5E0"
                        : "#1C1917"
                  }
                />
              </Pressable>
            </View>

            <View className="h-[3px] w-full bg-black/10">
              <View
                style={{ width: `${progress}%` }}
                className="h-full bg-accent"
              />
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
