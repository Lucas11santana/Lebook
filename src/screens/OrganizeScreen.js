import { Feather } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppHeader from "../components/AppHeader";
import BookCover from "../components/BookCover";
import { getGenreSummary, getStatusLabel } from "../utils/bookHelpers";

/**
 * Tela de organização da biblioteca por categorias e estado de leitura.
 */
export default function OrganizeScreen({
  books,
  onSelectBook,
  onEditBook,
  onPressAdd,
}) {
  const insets = useSafeAreaInsets();
  const [selectedGenre, setSelectedGenre] = useState("all");

  const genreSummary = useMemo(() => getGenreSummary(books), [books]);

  const counts = useMemo(() => {
    let reading = 0;
    let completed = 0;
    let unread = 0;

    for (const book of books) {
      if (book.status === "reading") reading += 1;
      else if (book.status === "completed") completed += 1;
      else unread += 1;
    }

    return { reading, completed, unread };
  }, [books]);

  const visibleBooks = useMemo(() => {
    if (selectedGenre === "all") {
      return books;
    }
    return books.filter(
      (book) => (book.genre || "Geral").trim() === selectedGenre
    );
  }, [books, selectedGenre]);

  return (
    <View style={{ paddingTop: insets.top }} className="flex-1 bg-paper">
      <AppHeader rightText="Organizar" />

      {books.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8 pb-24">
          <View className="w-14 h-14 rounded-2xl bg-accent-soft border border-accent/25 items-center justify-center mb-4">
            <Feather name="layers" size={24} color="#46644D" />
          </View>
          <Text className="text-lg font-semibold text-ink text-center">
            Nenhuma categoria ainda
          </Text>
          <Text className="text-sm text-secondary text-center mt-1.5 leading-5">
            Adicione seus livros em PDF para organizá-los por gênero e
            acompanhar o progresso de leitura.
          </Text>
          <Pressable
            onPress={onPressAdd}
            className="mt-5 bg-accent rounded-full px-5 h-11 flex-row items-center active:opacity-85"
          >
            <Feather name="plus" size={17} color="#FAF8F5" />
            <Text className="text-sm font-semibold text-paper ml-2">
              Adicionar livro
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={visibleBooks}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: insets.bottom + 104,
            paddingTop: 18,
          }}
          ListHeaderComponent={
            <View className="mb-4">
              {/* Resumo discreto de status */}
              <View className="px-5 flex-row gap-2.5 mb-6">
                <View className="flex-1 bg-surface border border-border rounded-xl p-3">
                  <Text className="text-lg font-bold text-ink">
                    {counts.reading}
                  </Text>
                  <Text className="text-xs text-secondary mt-0.5">Lendo</Text>
                </View>

                <View className="flex-1 bg-surface border border-border rounded-xl p-3">
                  <Text className="text-lg font-bold text-accent">
                    {counts.completed}
                  </Text>
                  <Text className="text-xs text-secondary mt-0.5">
                    Concluídos
                  </Text>
                </View>

                <View className="flex-1 bg-surface border border-border rounded-xl p-3">
                  <Text className="text-lg font-bold text-ink">
                    {counts.unread}
                  </Text>
                  <Text className="text-xs text-secondary mt-0.5">
                    Não iniciados
                  </Text>
                </View>
              </View>

              {/* Categorias */}
              <View className="px-5 mb-2.5 flex-row items-baseline justify-between">
                <Text className="text-[17px] font-semibold text-ink">
                  Categorias
                </Text>
                <Text className="text-xs text-secondary">
                  {genreSummary.length}{" "}
                  {genreSummary.length === 1 ? "gênero" : "gêneros"}
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingHorizontal: 20,
                  paddingBottom: 12,
                  gap: 8,
                }}
              >
                <Pressable
                  onPress={() => setSelectedGenre("all")}
                  className={
                    selectedGenre === "all"
                      ? "px-3.5 py-1.5 rounded-full bg-accent border border-accent"
                      : "px-3.5 py-1.5 rounded-full bg-surface border border-border"
                  }
                >
                  <Text
                    className={
                      selectedGenre === "all"
                        ? "text-xs font-semibold text-paper"
                        : "text-xs font-medium text-secondary"
                    }
                  >
                    Todas ({books.length})
                  </Text>
                </Pressable>

                {genreSummary.map(({ genre, count }) => {
                  const active = selectedGenre === genre;
                  return (
                    <Pressable
                      key={genre}
                      onPress={() => setSelectedGenre(genre)}
                      className={
                        active
                          ? "px-3.5 py-1.5 rounded-full bg-accent border border-accent"
                          : "px-3.5 py-1.5 rounded-full bg-surface border border-border"
                      }
                    >
                      <Text
                        className={
                          active
                            ? "text-xs font-semibold text-paper"
                            : "text-xs font-medium text-secondary"
                        }
                      >
                        {genre} ({count})
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          }
          renderItem={({ item: book }) => (
            <View className="px-5 mb-3">
              <Pressable
                onPress={() => onSelectBook(book)}
                className="bg-card border border-border rounded-xl p-3 flex-row items-center active:opacity-80"
              >
                <View className="w-[52px]">
                  <BookCover
                    title={book.title}
                    author={book.author || "Sem autor"}
                    coverUri={book.coverUri}
                    coverTheme={book.coverTheme}
                    compact
                  />
                </View>

                <View className="flex-1 ml-3.5 mr-2">
                  <Text
                    numberOfLines={1}
                    className="text-[15px] font-semibold text-ink"
                  >
                    {book.title}
                  </Text>
                  <Text numberOfLines={1} className="text-xs text-secondary mt-0.5">
                    {book.author || "Autor não informado"}
                  </Text>
                  <Text className="text-[11px] text-muted mt-1.5">
                    {book.genre || "Geral"} · {getStatusLabel(book)}
                  </Text>
                </View>

                <Pressable
                  onPress={() => onEditBook(book)}
                  hitSlop={8}
                  accessibilityLabel={`Editar ${book.title}`}
                  className="w-9 h-9 rounded-lg bg-surface border border-border items-center justify-center"
                >
                  <Feather name="edit-2" size={15} color="#46644D" />
                </Pressable>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}
