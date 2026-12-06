/**
 * Calcula o percentual inteiro de leitura (0 a 100) com proteção contra divisão por zero.
 */
export function getReadingProgress(currentPage, totalPages) {
  if (!totalPages || totalPages <= 0) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(currentPage || 0, totalPages));
  return Math.round((clamped / totalPages) * 100);
}

/**
 * Retorna o rótulo amigável do status do livro para exibição discreta na estante.
 */
export function getStatusLabel(book) {
  if (book.status === "completed") {
    return "Concluído";
  }
  if (book.status === "reading") {
    const percent = getReadingProgress(book.currentPage, book.totalPages);
    return `${percent}% lido`;
  }
  return "Não iniciado";
}

/**
 * Filtra livros por termo de busca (título ou autor) e por filtro de status.
 */
export function filterBooks(books, searchQuery, statusFilter = "all") {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return books.filter((book) => {
    const matchesStatus =
      statusFilter === "all" || book.status === statusFilter;

    if (!matchesStatus) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const title = book.title.toLowerCase();
    const author = book.author.toLowerCase();
    return title.includes(normalizedQuery) || author.includes(normalizedQuery);
  });
}
