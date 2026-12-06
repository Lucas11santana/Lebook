import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

const PDF_DIR = new Directory(Paths.document, "lebook", "pdfs");
const COVER_DIR = new Directory(Paths.document, "lebook", "covers");

function ensureDirectories() {
  PDF_DIR.create({ intermediates: true, idempotent: true });
  COVER_DIR.create({ intermediates: true, idempotent: true });
}

function sanitizeFileName(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_");
}

/**
 * Converte um nome de arquivo PDF em uma sugestão legível de título.
 */
export function suggestTitleFromFileName(fileName = "") {
  return fileName
    .replace(/\.pdf$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Abre o seletor de documentos do Android para escolher um arquivo PDF.
 * No Android, `copyToCacheDirectory: false` evita copiar para o cache global do host
 * (que falha na checagem de escopo no Expo Go) e retorna a URI `content://` para
 * cópia direta ao diretório persistente do app.
 */
export async function pickPdfDocument() {
  const result = await DocumentPicker.getDocumentAsync({
    type: "application/pdf",
    copyToCacheDirectory: Platform.OS !== "android",
    multiple: false,
  });

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  return result.assets[0];
}

/**
 * Copia o PDF selecionado para o armazenamento permanente do aplicativo.
 */
export async function savePdfLocally(sourceUri, originalName = "livro.pdf") {
  ensureDirectories();
  const safeName = sanitizeFileName(originalName || "livro.pdf");
  const finalName = safeName.toLowerCase().endsWith(".pdf")
    ? `${Date.now()}-${safeName}`
    : `${Date.now()}-${safeName}.pdf`;

  const sourceFile = new File(sourceUri);
  const destinationFile = new File(PDF_DIR, finalName);
  await sourceFile.copy(destinationFile, { overwrite: true });

  return destinationFile.uri;
}

/**
 * Abre a galeria do aparelho para escolher uma capa personalizada em proporção 2:3.
 */
export async function pickCoverImage() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [2, 3],
    quality: 0.85,
  });

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  return result.assets[0];
}

/**
 * Copia a imagem de capa escolhida para o armazenamento permanente do aplicativo.
 */
export async function saveCoverLocally(sourceUri, mimeType = "") {
  ensureDirectories();
  const ext = mimeType.includes("png") ? "png" : "jpg";
  const fileName = `${Date.now()}-cover.${ext}`;

  const sourceFile = new File(sourceUri);
  const destinationFile = new File(COVER_DIR, fileName);
  await sourceFile.copy(destinationFile, { overwrite: true });

  return destinationFile.uri;
}

/**
 * Remove um arquivo local caso ele exista (usado ao excluir livros ou trocar capas).
 */
export function deleteLocalFile(uri) {
  if (!uri) {
    return;
  }
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Evita interromper o fluxo caso o arquivo já tenha sido removido manualmente
  }
}

/**
 * Abre o PDF salvo localmente utilizando o fluxo nativo de visualização do sistema.
 */
export async function openPdfFile(pdfUri, title = "Livro") {
  if (!pdfUri) {
    throw new Error("Nenhum arquivo PDF vinculado a este livro.");
  }

  const file = new File(pdfUri);
  if (!file.exists) {
    throw new Error("O arquivo PDF não foi encontrado no armazenamento local.");
  }

  const canPreview = await file.canPreview({ mimeType: "application/pdf" });
  if (!canPreview) {
    throw new Error(
      "Nenhum leitor de PDF instalado no aparelho foi encontrado para abrir este arquivo."
    );
  }

  await file.preview({
    title,
    mimeType: "application/pdf",
  });
}
