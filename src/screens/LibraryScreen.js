import { Feather } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppHeader from "../components/AppHeader";
import BookGridCard from "../components/BookGridCard";
import ReadingNowCard from "../components/ReadingNowCard";
import SearchBar from "../components/SearchBar";
import { STATUS_FILTERS } from "../constants/themes";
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

export default function LibraryScreen({
  books,
  loading,
  onSelectBook,
  onPressAdd,
}) {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const readingBooks = useMemo(
    () => books.filter((book) => book.status === "reading"),
    [books]
  );

  const filteredBooks = useMemo(
    () => filterBooks(books, searchQuery, statusFilter),
    [books, searchQuery, statusFilter]
  );

  const bookRows = useMemo(() => chunkIntoRows(filteredBooks, 2), [filteredBooks]);

  const showReadingSection =
    searchQuery.trim().length === 0 &&
    statusFilter === "all" &&
    readingBooks.length > 0;

  const bookCountText =
    books.length === 0
      ? "Biblioteca vazia"
      : `${books.length} ${books.length === 1 ? "livro" : "livros"}`;

  return (
    <View style={{ paddingTop: insets.top }} className="flex-1 bg-paper">
      <AppHeader rightText={bookCountText}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery("")}
        />
      </AppHeader>

      {loading ? (
        <View className="flex-1 items-center justify-center pb-20">
          <ActivityIndicator size="small" color="#46644D" />
          <Text className="text-xs text-secondary mt-2.5">
            Carregando sua biblioteca...
          </Text>
        </View>
      ) : books.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8 pb-24">
          <View className="w-14 h-14 rounded-2xl bg-accent-soft border border-accent/25 items-center justify-center mb-4">
            <Feather name="book-open" size={24} color="#46644D" />
          </View>
          <Text className="text-lg font-semibold text-ink text-center">
            Sua biblioteca está vazia
          </Text>
          <Text className="text-sm text-secondary text-center mt-1.5 leading-5">
            Importe seus arquivos PDF do celular para montar sua estante offline
            com capas e progresso de leitura.
          </Text>
          <Pressable
            onPress={onPressAdd}
            className="mt-5 bg-accent rounded-full px-5 h-11 flex-row items-center active:opacity-85"
          >
            <Feather name="plus" size={17} color="#FAF8F5" />
            <Text className="text-sm font-semibold text-paper ml-2">
              Importar primeiro PDF
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={bookRows}
          keyExtractor={(row) => row.map((item) => item.id).join("-")}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: insets.bottom + 104,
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
                        onPress={onSelectBook}
                      />
                    ))}
                  </ScrollView>
                </View>
              ) : null}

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
              <BookGridCard book={row[0]} onPress={onSelectBook} />
              {row[1] ? (
                <BookGridCard book={row[1]} onPress={onSelectBook} />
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
      )}
    </View>
  );
}
