import { Pressable, Text, View } from "react-native";
import { getReadingProgress, getStatusLabel } from "../utils/bookHelpers";
import BookCover from "./BookCover";

/**
 * Cartão vertical da grade principal da biblioteca, com a capa como protagonista.
 */
export default function BookGridCard({ book, onPress }) {
  const statusLabel = getStatusLabel(book);
  const progress = getReadingProgress(book.currentPage, book.totalPages);

  return (
    <Pressable
      onPress={() => onPress(book)}
      className="flex-1 active:opacity-80"
    >
      <BookCover
        title={book.title}
        author={book.author || "Sem autor"}
        coverUri={book.coverUri}
        coverTheme={book.coverTheme}
      />

      {book.status === "reading" && book.totalPages > 0 ? (
        <View className="h-[3px] w-full bg-surface rounded-full overflow-hidden mt-2">
          <View
            style={{ width: `${progress}%` }}
            className="h-full bg-accent rounded-full"
          />
        </View>
      ) : null}

      <View className="mt-2">
        <Text
          numberOfLines={2}
          className="text-[14px] font-semibold text-ink leading-[18px]"
        >
          {book.title}
        </Text>

        <Text numberOfLines={1} className="text-xs text-secondary mt-0.5">
          {book.author || "Autor não informado"}
        </Text>

        <View className="flex-row items-center justify-between mt-1.5">
          <Text numberOfLines={1} className="text-[11px] text-muted flex-1 mr-2">
            {book.genre || "Geral"}
          </Text>
          <Text
            className={
              book.status === "completed"
                ? "text-[11px] font-medium text-accent"
                : "text-[11px] text-secondary"
            }
          >
            {statusLabel}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
