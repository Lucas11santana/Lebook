import { Pressable, Text, View } from "react-native";
import { getReadingProgress } from "../utils/bookHelpers";
import BookCover from "./BookCover";

/**
 * Cartão horizontal da seção "Lendo agora" com destaque para o progresso atual.
 */
export default function ReadingNowCard({ book, onPress }) {
  const hasTotalPages = book.totalPages > 0;
  const progress = getReadingProgress(book.currentPage, book.totalPages);

  return (
    <Pressable
      onPress={() => onPress(book)}
      className="w-[272px] bg-card border border-border rounded-xl p-3 flex-row items-center active:opacity-80"
    >
      <View className="w-[68px]">
        <BookCover
          title={book.title}
          author={book.author || "Sem autor"}
          coverUri={book.coverUri}
          coverTheme={book.coverTheme}
          compact
        />
      </View>

      <View className="flex-1 ml-3.5 justify-between self-stretch py-0.5">
        <View>
          <Text
            numberOfLines={1}
            className="text-[11px] font-medium text-accent uppercase tracking-wider mb-1"
          >
            {book.genre || "Geral"}
          </Text>
          <Text
            numberOfLines={2}
            className="text-[15px] font-semibold text-ink leading-5"
          >
            {book.title}
          </Text>
          <Text numberOfLines={1} className="text-xs text-secondary mt-0.5">
            {book.author || "Autor não informado"}
          </Text>
        </View>

        <View className="mt-2.5">
          {hasTotalPages ? (
            <View className="h-1.5 w-full bg-surface rounded-full overflow-hidden mb-1.5">
              <View
                style={{ width: `${progress}%` }}
                className="h-full bg-accent rounded-full"
              />
            </View>
          ) : null}

          <Text className="text-[11px] text-secondary">
            {hasTotalPages
              ? `Pág. ${book.currentPage} de ${book.totalPages} · ${progress}%`
              : `Página atual: ${book.currentPage}`}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
