import { Feather } from "@expo/vector-icons";
import { Pressable, TextInput, View } from "react-native";

/**
 * Barra de pesquisa minimalista para filtrar livros por título ou autor.
 */
export default function SearchBar({ value, onChangeText, onClear }) {
  return (
    <View className="flex-row items-center bg-surface border border-border rounded-xl px-3.5 h-11">
      <Feather name="search" size={17} color="#6B655E" />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Buscar por título ou autor"
        placeholderTextColor="#9C958D"
        returnKeyType="search"
        autoCorrect={false}
        className="flex-1 ml-2.5 text-[15px] text-ink"
      />

      {value.length > 0 ? (
        <Pressable
          onPress={onClear}
          hitSlop={8}
          accessibilityLabel="Limpar busca"
          className="p-1"
        >
          <Feather name="x" size={16} color="#6B655E" />
        </Pressable>
      ) : null}
    </View>
  );
}
