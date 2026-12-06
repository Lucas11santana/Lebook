import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "lebook.db";

let dbPromise = null;

/**
 * Abre e inicializa o banco SQLite local do Lêbook apenas uma vez por sessão.
 */
export async function getDatabase() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS books (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          author TEXT NOT NULL DEFAULT '',
          genre TEXT NOT NULL DEFAULT 'Geral',
          description TEXT NOT NULL DEFAULT '',
          pdf_uri TEXT NOT NULL,
          pdf_name TEXT NOT NULL DEFAULT '',
          cover_uri TEXT,
          cover_theme TEXT NOT NULL DEFAULT 'forest',
          total_pages INTEGER NOT NULL DEFAULT 0,
          current_page INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'unread',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);
      return db;
    })().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }

  return dbPromise;
}
