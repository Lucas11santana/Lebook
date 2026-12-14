import "./global.css";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import BookDetailModal from "./src/components/BookDetailModal";
import BookFormModal from "./src/components/BookFormModal";
import BottomNavBar from "./src/components/BottomNavBar";
import PdfReaderModal from "./src/components/PdfReaderModal";
import { useBooks } from "./src/hooks/useBooks";
import LibraryScreen from "./src/screens/LibraryScreen";
import OrganizeScreen from "./src/screens/OrganizeScreen";

export default function App() {
  const { books, loading, addBook, editBook, saveProgress, removeBook } =
    useBooks();

  const [activeTab, setActiveTab] = useState("library");
  const [formVisible, setFormVisible] = useState(false);
  const [bookToEdit, setBookToEdit] = useState(null);
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [readingBookId, setReadingBookId] = useState(null);

  const selectedBook = useMemo(
    () => books.find((item) => item.id === selectedBookId) || null,
    [books, selectedBookId]
  );

  const readingBook = useMemo(
    () => books.find((item) => item.id === readingBookId) || null,
    [books, readingBookId]
  );

  function handleOpenAddModal() {
    setBookToEdit(null);
    setFormVisible(true);
  }

  function handleOpenEditModal(book) {
    setSelectedBookId(null);
    setBookToEdit(book);
    setFormVisible(true);
  }

  function handleOpenReader(book) {
    setSelectedBookId(null);
    setReadingBookId(book.id);
  }

  function handleCloseReader() {
    const closedId = readingBookId;
    setReadingBookId(null);
    if (closedId) {
      setSelectedBookId(closedId);
    }
  }

  async function handleFormSubmit(formValues, editingTarget) {
    if (editingTarget) {
      const updated = await editBook(editingTarget, formValues);
      setSelectedBookId(updated.id);
      return;
    }

    await addBook(formValues);
    setActiveTab("library");
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View className="flex-1 bg-paper">
        {activeTab === "library" ? (
          <LibraryScreen
            books={books}
            loading={loading}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            onPressAdd={handleOpenAddModal}
          />
        ) : (
          <OrganizeScreen
            books={books}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            onEditBook={handleOpenEditModal}
            onPressAdd={handleOpenAddModal}
          />
        )}

        <BottomNavBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onPressAdd={handleOpenAddModal}
        />

        {formVisible ? (
          <BookFormModal
            key={bookToEdit?.id || "new-book"}
            visible
            bookToEdit={bookToEdit}
            onClose={() => {
              setFormVisible(false);
              setBookToEdit(null);
            }}
            onSubmit={handleFormSubmit}
          />
        ) : null}

        {selectedBook ? (
          <BookDetailModal
            key={`${selectedBook.id}-${selectedBook.currentPage}-${selectedBook.status}`}
            visible
            book={selectedBook}
            onClose={() => setSelectedBookId(null)}
            onRead={handleOpenReader}
            onEdit={handleOpenEditModal}
            onSaveProgress={saveProgress}
            onDelete={removeBook}
          />
        ) : null}

        {readingBook ? (
          <PdfReaderModal
            key={readingBook.id}
            visible
            book={readingBook}
            onClose={handleCloseReader}
            onSaveProgress={saveProgress}
          />
        ) : null}
      </View>
    </SafeAreaProvider>
  );
}
