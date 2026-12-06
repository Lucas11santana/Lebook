import { Image, Text, View } from "react-native";

const LOGO_IMAGE = require("../../assets/logo-square.png");

/**
 * Cabeçalho padrão do Lêbook com o logotipo oficial da identidade visual.
 */
export default function AppHeader({ rightText, children }) {
  return (
    <View className="px-5 pt-3.5 pb-3 border-b border-border bg-paper">
      <View className="flex-row items-center justify-between">
        <Image
          source={LOGO_IMAGE}
          accessibilityLabel="Lêbook"
          resizeMode="contain"
          className="w-10 h-10"
        />

        {rightText ? (
          <Text className="text-xs font-medium text-secondary">{rightText}</Text>
        ) : null}
      </View>

      {children ? <View className="mt-3.5">{children}</View> : null}
    </View>
  );
}
