import { getDatabase } from "./db";

function mapRowToBook(row) {
  return {
    id: String(row.id),
    title: row.title,
    author: row.author || "",
    genre: row.genre || "Geral",
    description: row.description || "",
    pdfUri: row.pdf_uri,
    pdfName: row.pdf_name || "",
    coverUri: row.cover_uri || null,
    coverTheme: row.cover_theme || "forest",
    totalPages: Number(row.total_pages) || 0,
    currentPage: Number(row.current_page) || 0,
    status: row.status || "unread",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function resolveReadingStatus(currentPage, totalPages, explicitStatus) {
  if (explicitStatus === "completed") {
    return "completed";
  }
  if (totalPages > 0 && currentPage >= totalPages) {
    return "completed";
  }
  if (currentPage > 0) {
    return "reading";
  }
  return explicitStatus || "unread";
}

export async function getAllBooks() {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    "SELECT * FROM books ORDER BY updated_at DESC, id DESC"
  );
  return rows.map(mapRowToBook);
}

export async function createBook({
  title,
  author = "",
  genre = "Geral",
  description = "",
  pdfUri,
  pdfName = "",
  coverUri = null,
  coverTheme = "forest",
  totalPages = 0,
}) {
  const db = await getDatabase();
  const now = new Date().toISOString();

  const result = await db.runAsync(
    `INSERT INTO books (
      title, author, genre, description,
      pdf_uri, pdf_name, cover_uri, cover_theme,
      total_pages, current_page, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title.trim(),
      author.trim(),
      genre.trim() || "Geral",
      description.trim(),
      pdfUri,
      pdfName,
      coverUri,
      coverTheme,
      Math.max(0, Number(totalPages) || 0),
      0,
      "unread",
      now,
      now,
    ]
  );

  const created = await db.getFirstAsync(
    "SELECT * FROM books WHERE id = ?",
    [result.lastInsertRowId]
  );

  return mapRowToBook(created);
}

export async function updateBook(id, updates) {
  const db = await getDatabase();
  const existing = await db.getFirstAsync("SELECT * FROM books WHERE id = ?", [
    Number(id),
  ]);

  if (!existing) {
    throw new Error("Livro não encontrado.");
  }

  const nextTotalPages =
    updates.totalPages !== undefined
      ? Math.max(0, Number(updates.totalPages) || 0)
      : Number(existing.total_pages) || 0;

  const rawCurrentPage =
    updates.currentPage !== undefined
      ? Math.max(0, Number(updates.currentPage) || 0)
      : Number(existing.current_page) || 0;

  const nextCurrentPage =
    nextTotalPages > 0 ? Math.min(rawCurrentPage, nextTotalPages) : rawCurrentPage;

  const nextStatus = resolveReadingStatus(
    nextCurrentPage,
    nextTotalPages,
    updates.status ?? existing.status
  );

  const now = new Date().toISOString();

  await db.runAsync(
    `UPDATE books SET
      title = ?,
      author = ?,
      genre = ?,
      description = ?,
      cover_uri = ?,
      cover_theme = ?,
      total_pages = ?,
      current_page = ?,
      status = ?,
      updated_at = ?
    WHERE id = ?`,
    [
      updates.title !== undefined ? updates.title.trim() : existing.title,
      updates.author !== undefined ? updates.author.trim() : existing.author,
      updates.genre !== undefined
        ? updates.genre.trim() || "Geral"
        : existing.genre,
      updates.description !== undefined
        ? updates.description.trim()
        : existing.description,
      updates.coverUri !== undefined ? updates.coverUri : existing.cover_uri,
      updates.coverTheme !== undefined
        ? updates.coverTheme
        : existing.cover_theme,
      nextTotalPages,
      nextCurrentPage,
      nextStatus,
      now,
      Number(id),
    ]
  );

  const updated = await db.getFirstAsync("SELECT * FROM books WHERE id = ?", [
    Number(id),
  ]);
  return mapRowToBook(updated);
}

export async function deleteBookById(id) {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM books WHERE id = ?", [Number(id)]);
}
