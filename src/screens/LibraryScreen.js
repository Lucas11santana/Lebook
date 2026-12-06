import { useMemo, useState } from "react";
import { Alert, FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddBookButton from "../components/AddBookButton";
import BookGridCard from "../components/BookGridCard";
import ReadingNowCard from "../components/ReadingNowCard";
import SearchBar from "../components/SearchBar";
import { MOCK_BOOKS, STATUS_FILTERS } from "../data/mockBooks";
import { filterBooks } from "../utils/bookHelpers";

/**
 * Agrupa a lista em pares para renderizar a grade de 2 colunas com espaçamento uniforme.
 */
function chunkIntoRows(items, columns = 2) {
  const rows = [];
  for (let i = 0; i < items.length; i += columns) {
    rows.push(items.slice(i, i + columns));
  }
  return rows;
}

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const readingBooks = useMemo(
    () => MOCK_BOOKS.filter((book) => book.status === "reading"),
    []
  );

  const filteredBooks = useMemo(
    () => filterBooks(MOCK_BOOKS, searchQuery, statusFilter),
    [searchQuery, statusFilter]
  );

  const bookRows = useMemo(() => chunkIntoRows(filteredBooks, 2), [filteredBooks]);

  const showReadingSection =
    searchQuery.trim().length === 0 &&
    statusFilter === "all" &&
    readingBooks.length > 0;

  function handleBookPress(book) {
    Alert.alert(
      book.title,
      `${book.author}\n\n${book.description}\n\nEm breve você poderá abrir este PDF e editar os detalhes do livro.`
    );
  }

  function handleAddBookPress() {
    Alert.alert(
      "Adicionar livro",
      "A importação de PDFs do dispositivo e o salvamento local serão conectados na próxima etapa."
    );
  }

  return (
    <View
      style={{ paddingTop: insets.top }}
      className="flex-1 bg-paper"
    >
      {/* Cabeçalho principal e barra de pesquisa */}
      <View className="px-5 pt-4 pb-3 border-b border-border bg-paper">
        <View className="flex-row items-baseline justify-between mb-3.5">
          <Text className="text-[28px] font-bold text-ink tracking-tight">
            Lêbook
          </Text>
          <Text className="text-xs text-secondary">
            {MOCK_BOOKS.length} {MOCK_BOOKS.length === 1 ? "livro" : "livros"}
          </Text>
        </View>

        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery("")}
        />
      </View>

      <FlatList
        data={bookRows}
        keyExtractor={(row) => row.map((item) => item.id).join("-")}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 88,
          paddingTop: 18,
        }}
        ListHeaderComponent={
          <View>
            {showReadingSection ? (
              <View className="mb-7">
                <View className="px-5 flex-row items-baseline justify-between mb-3">
                  <Text className="text-[17px] font-semibold text-ink">
                    Lendo agora
                  </Text>
                  <Text className="text-xs text-secondary">
                    {readingBooks.length} em andamento
                  </Text>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
                >
                  {readingBooks.map((book) => (
                    <ReadingNowCard
                      key={book.id}
                      book={book}
                      onPress={handleBookPress}
                    />
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {/* Cabeçalho da estante e filtros discretos */}
            <View className="px-5 mb-3 flex-row items-baseline justify-between">
              <Text className="text-[17px] font-semibold text-ink">
                {searchQuery.trim().length > 0 ? "Resultados" : "Sua estante"}
              </Text>
              <Text className="text-xs text-secondary">
                {filteredBooks.length}{" "}
                {filteredBooks.length === 1 ? "título" : "títulos"}
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingBottom: 16,
                gap: 8,
              }}
            >
              {STATUS_FILTERS.map((filter) => {
                const isActive = statusFilter === filter.key;
                return (
                  <Pressable
                    key={filter.key}
                    onPress={() => setStatusFilter(filter.key)}
                    className={
                      isActive
                        ? "px-3.5 py-1.5 rounded-full bg-accent border border-accent"
                        : "px-3.5 py-1.5 rounded-full bg-surface border border-border"
                    }
                  >
                    <Text
                      className={
                        isActive
                          ? "text-xs font-semibold text-paper"
                          : "text-xs font-medium text-secondary"
                      }
                    >
                      {filter.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        renderItem={({ item: row }) => (
          <View className="px-5 flex-row gap-4 mb-6">
            <BookGridCard book={row[0]} onPress={handleBookPress} />
            {row[1] ? (
              <BookGridCard book={row[1]} onPress={handleBookPress} />
            ) : (
              <View className="flex-1" />
            )}
          </View>
        )}
        ListEmptyComponent={
          <View className="px-8 py-14 items-center">
            <Text className="text-base font-semibold text-ink text-center">
              Nenhum livro encontrado
            </Text>
            <Text className="text-sm text-secondary text-center mt-1.5 leading-5">
              Tente buscar outro título, autor ou limpar o filtro selecionado.
            </Text>
          </View>
        }
      />

      <AddBookButton
        onPress={handleAddBookPress}
        bottomOffset={Math.max(insets.bottom, 16) + 8}
      />
    </View>
  );
}
