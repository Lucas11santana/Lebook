import { Feather } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";

/**
 * Botão principal para adicionar/importar um novo livro na biblioteca.
 */
export default function AddBookButton({ onPress, bottomOffset = 16 }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ bottom: bottomOffset }}
      accessibilityRole="button"
      accessibilityLabel="Adicionar livro"
      className="absolute right-5 bg-accent rounded-full px-5 h-12 flex-row items-center border border-black/10 active:opacity-85"
    >
      <Feather name="plus" size={18} color="#FAF8F5" />
      <Text className="text-paper text-sm font-semibold ml-2">
        Adicionar livro
      </Text>
    </Pressable>
  );
}
