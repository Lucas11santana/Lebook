import { Feather } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Barra de navegação inferior inspirada no esboço do projeto,
 * com o botão de adicionar livro centralizado entre as abas.
 */
export default function BottomNavBar({
  activeTab,
  onSelectTab,
  onPressAdd,
}) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      className="absolute bottom-0 left-0 right-0 px-5 pt-2 bg-transparent"
    >
      <View className="flex-row items-center justify-between bg-card border border-accent/40 rounded-full h-[62px] px-4">
        {/* Aba Biblioteca */}
        <Pressable
          onPress={() => onSelectTab("library")}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === "library" }}
          className="flex-1 items-center justify-center py-1.5 active:opacity-75"
        >
          <Feather
            name="book-open"
            size={20}
            color={activeTab === "library" ? "#46644D" : "#6B655E"}
          />
          <Text
            className={
              activeTab === "library"
                ? "text-[11px] font-semibold text-accent mt-0.5"
                : "text-[11px] font-medium text-secondary mt-0.5"
            }
          >
            Biblioteca
          </Text>
        </Pressable>

        {/* Botão central de adicionar livro */}
        <View className="items-center justify-center mx-3 -mt-5">
          <Pressable
            onPress={onPressAdd}
            accessibilityRole="button"
            accessibilityLabel="Adicionar livro PDF"
            className="w-14 h-14 rounded-full bg-accent-soft border-2 border-accent items-center justify-center active:opacity-80"
          >
            <Feather name="plus" size={26} color="#46644D" />
          </Pressable>
        </View>

        {/* Aba Organizar */}
        <Pressable
          onPress={() => onSelectTab("organize")}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === "organize" }}
          className="flex-1 items-center justify-center py-1.5 active:opacity-75"
        >
          <Feather
            name="layers"
            size={20}
            color={activeTab === "organize" ? "#46644D" : "#6B655E"}
          />
          <Text
            className={
              activeTab === "organize"
                ? "text-[11px] font-semibold text-accent mt-0.5"
                : "text-[11px] font-medium text-secondary mt-0.5"
            }
          >
            Organizar
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
