import {
  Image,
  type ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors, radius, shadows } from "@/theme";
import type { Language } from "@/types/learning";

interface LanguageCardProps {
  language: Language;
  flagSource: ImageSourcePropType;
  isSelected: boolean;
  onPress: () => void;
}

export default function LanguageCard({
  language,
  flagSource,
  isSelected,
  onPress,
}: LanguageCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${language.name}, ${language.learnersCount}`}
      accessibilityState={{ selected: isSelected }}
      className={
        isSelected
          ? "card--selected flex-row items-center justify-between"
          : "card flex-row items-center justify-between"
      }
      style={({ pressed }) => [
        styles.cardBase,
        {
          boxShadow: isSelected ? shadows.selectedCard : shadows.card,
          backgroundColor: pressed
            ? colors.neutrals.surface
            : colors.neutrals.background,
        },
      ]}
    >
      <View className="flex-row items-center gap-3.5">
        <Image source={flagSource} style={styles.flagIcon} resizeMode="contain" />
        <View>
          <Text className="typo-h4 font-poppins-semibold text-lingua-text">
            {language.name}
          </Text>
          <Text className="typo-body-sm text-lingua-muted">
            {language.learnersCount}
          </Text>
        </View>
      </View>

      {isSelected ? (
        <View className="h-7 w-7 items-center justify-center rounded-full bg-lingua-purple">
          <View style={styles.checkMark} />
        </View>
      ) : (
        <View style={styles.rightChevron} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardBase: {
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
  flagIcon: {
    width: 38,
    height: 38,
  },
  checkMark: {
    width: 11,
    height: 6,
    marginTop: -2,
    borderLeftWidth: 2.2,
    borderBottomWidth: 2.2,
    borderColor: colors.neutrals.background,
    transform: [{ rotate: "-45deg" }],
  },
  rightChevron: {
    width: 8,
    height: 8,
    marginRight: 4,
    borderRightWidth: 2,
    borderTopWidth: 2,
    borderColor: colors.neutrals.textSecondary,
    transform: [{ rotate: "45deg" }],
  },
});
