import { Image, Text, View } from "react-native";

import { images } from "@/constants/images";

interface DailyGoalCardProps {
  xpToday: number;
  dailyGoalXp: number;
}

/**
 * "Daily goal" card: XP earned today against the daily goal, with a progress bar.
 * Warm peach surface with the treasure chest illustration (05-home-and-tab-navigation.png).
 */
export default function DailyGoalCard({ xpToday, dailyGoalXp }: DailyGoalCardProps) {
  const progress = Math.min(1, Math.max(0, xpToday / dailyGoalXp));

  return (
    <View className="goal-card">
      <View className="flex-1">
        <Text className="goal-card__title">Daily goal</Text>

        <View className="goal-card__value">
          <Text className="goal-card__current">{xpToday}</Text>
          <Text className="goal-card__target">/ {dailyGoalXp} XP</Text>
        </View>

        <View className="goal-card__track">
          <View className="goal-card__fill" style={{ width: `${progress * 100}%` }} />
        </View>
      </View>

      <Image
        source={images.treasure}
        style={{ width: 72, height: 72 }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}
