import { File, Paths } from "expo-file-system";
import { buildPdfViewerHtml } from "../utils/pdfViewerTemplate";

const VIEWER_FILENAME = "lebook-pdf-viewer-v1.html";
const CHUNK_SIZE = 512 * 1024; // Múltiplo de 4 para manter base64 válido em fatias

let cachedViewerUri = null;

/**
 * Garante que o HTML autocontido do leitor PDF esteja salvo no cache local do app.
 */
export async function ensurePdfViewerHtmlFile() {
  const viewerFile = new File(Paths.cache, VIEWER_FILENAME);
  if (cachedViewerUri && viewerFile.exists) {
    return cachedViewerUri;
  }

  const html = buildPdfViewerHtml();
  await viewerFile.write(html);
  cachedViewerUri = viewerFile.uri;
  return cachedViewerUri;
}

/**
 * Lê o PDF salvo localmente e divide em blocos base64 prontos para envio ao WebView.
 */
export async function readPdfBase64Chunks(pdfUri) {
  if (!pdfUri) {
    throw new Error("Nenhum arquivo PDF vinculado a este livro.");
  }

  const file = new File(pdfUri);
  if (!file.exists) {
    throw new Error("O arquivo PDF não foi encontrado no armazenamento local.");
  }

  const base64 = await file.base64();
  const chunks = [];
  for (let offset = 0; offset < base64.length; offset += CHUNK_SIZE) {
    chunks.push(base64.slice(offset, offset + CHUNK_SIZE));
  }
  return chunks;
}
