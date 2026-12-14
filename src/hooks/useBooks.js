import { useCallback, useEffect, useState } from "react";
import {
  createBook,
  deleteBookById,
  getAllBooks,
  updateBook,
} from "../database/bookRepository";
import {
  deleteLocalFile,
  saveCoverLocally,
  savePdfLocally,
} from "../services/fileStorage";

/**
 * Hook central para leitura e mutações da biblioteca local no SQLite.
 */
export function useBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshBooks = useCallback(async () => {
    try {
      const rows = await getAllBooks();
      setError(null);
      setBooks(rows);
    } catch (err) {
      setError(err.message || "Erro ao carregar a biblioteca.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialBooks() {
      try {
        const rows = await getAllBooks();
        if (!cancelled) {
          setError(null);
          setBooks(rows);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Erro ao carregar a biblioteca.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadInitialBooks();

    return () => {
      cancelled = true;
    };
  }, []);

  const addBook = useCallback(async (formValues) => {
    const persistentPdfUri = await savePdfLocally(
      formValues.pickedPdf.uri,
      formValues.pickedPdf.name
    );

    let persistentCoverUri = null;
    if (formValues.pickedCoverUri) {
      persistentCoverUri = await saveCoverLocally(
        formValues.pickedCoverUri,
        formValues.pickedCoverMimeType
      );
    }

    try {
      const created = await createBook({
        title: formValues.title,
        author: formValues.author,
        genre: formValues.genre,
        description: formValues.description,
        pdfUri: persistentPdfUri,
        pdfName: formValues.pickedPdf.name || "",
        coverUri: persistentCoverUri,
        coverTheme: formValues.coverTheme,
        totalPages: formValues.totalPages,
      });

      setBooks((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      deleteLocalFile(persistentPdfUri);
      deleteLocalFile(persistentCoverUri);
      throw err;
    }
  }, []);

  const editBook = useCallback(async (existingBook, formValues) => {
    let nextCoverUri = existingBook.coverUri;
    let newlySavedCoverUri = null;

    if (formValues.removeCover) {
      nextCoverUri = null;
    } else if (
      formValues.pickedCoverUri &&
      formValues.pickedCoverUri !== existingBook.coverUri
    ) {
      newlySavedCoverUri = await saveCoverLocally(
        formValues.pickedCoverUri,
        formValues.pickedCoverMimeType
      );
      nextCoverUri = newlySavedCoverUri;
    }

    try {
      const updated = await updateBook(existingBook.id, {
        title: formValues.title,
        author: formValues.author,
        genre: formValues.genre,
        description: formValues.description,
        coverUri: nextCoverUri,
        coverTheme: formValues.coverTheme,
        totalPages: formValues.totalPages,
      });

      if (
        existingBook.coverUri &&
        existingBook.coverUri !== nextCoverUri
      ) {
        deleteLocalFile(existingBook.coverUri);
      }

      setBooks((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      return updated;
    } catch (err) {
      deleteLocalFile(newlySavedCoverUri);
      throw err;
    }
  }, []);

  const saveProgress = useCallback(
    async (bookId, { currentPage, totalPages, status }) => {
      const updated = await updateBook(bookId, {
        currentPage,
        totalPages,
        status,
      });
      setBooks((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      return updated;
    },
    []
  );

  const removeBook = useCallback(async (book) => {
    await deleteBookById(book.id);
    deleteLocalFile(book.pdfUri);
    deleteLocalFile(book.coverUri);
    setBooks((prev) => prev.filter((item) => item.id !== book.id));
  }, []);

  return {
    books,
    loading,
    error,
    refreshBooks,
    addBook,
    editBook,
    saveProgress,
    removeBook,
  };
}
