import { Image, Text, View } from "react-native";
import { COVER_THEMES } from "../constants/themes";

/**
 * Capa de livro reutilizável.
 * Exibe a imagem local quando `coverUri` existir; caso contrário, renderiza uma capa
 * editorial offline com lombada discreta e tipografia equilibrada.
 */
export default function BookCover({
  title,
  author,
  coverUri,
  coverTheme = "forest",
  compact = false,
}) {
  const theme = COVER_THEMES[coverTheme] || COVER_THEMES.forest;

  if (coverUri) {
    return (
      <View className="w-full aspect-[2/3] rounded-md overflow-hidden bg-surface border border-border">
        <Image
          source={{ uri: coverUri }}
          className="w-full h-full"
          resizeMode="cover"
        />
      </View>
    );
  }

  return (
    <View
      style={{ backgroundColor: theme.bg }}
      className="w-full aspect-[2/3] rounded-md overflow-hidden border border-black/10 flex-row"
    >
      {/* Filete sutil simulando a dobra da lombada do livro */}
      <View className="w-[5px] h-full bg-black/15" />

      <View
        className={`flex-1 justify-between ${compact ? "p-2.5" : "p-3.5"}`}
      >
        <View>
          <View
            style={{ backgroundColor: theme.accent }}
            className={`${compact ? "w-5 h-[1.5px] mb-2" : "w-7 h-[2px] mb-3"} opacity-85`}
          />
          <Text
            style={{ color: theme.text }}
            numberOfLines={compact ? 3 : 4}
            className={
              compact
                ? "text-xs font-semibold leading-4 tracking-tight"
                : "text-base font-semibold leading-5 tracking-tight"
            }
          >
            {title}
          </Text>
        </View>

        <Text
          style={{ color: theme.subtext }}
          numberOfLines={compact ? 1 : 2}
          className={
            compact
              ? "text-[10px] leading-3 opacity-90"
              : "text-xs leading-4 opacity-90"
          }
        >
          {author}
        </Text>
      </View>
    </View>
  );
}
