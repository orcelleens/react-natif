import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";

import { colors, radius } from "@/theme";

interface BackButtonProps {
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export default function BackButton({
  onPress,
  accessibilityLabel = "Go back",
  style,
}: BackButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed
            ? colors.neutrals.surface
            : "transparent",
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      <View style={styles.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  chevron: {
    width: 11,
    height: 11,
    marginLeft: 4,
    borderLeftWidth: 2.2,
    borderBottomWidth: 2.2,
    borderColor: colors.neutrals.textPrimary,
    transform: [{ rotate: "45deg" }],
  },
});
