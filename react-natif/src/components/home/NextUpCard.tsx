import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import AppIcon from "@/components/AppIcon";
import { images } from "@/constants/images";

interface NextUpCardProps {
  onPress: () => void;
}

/**
 * "Next up" card: the AI teacher video call with a green call button.
 * Sage surface with the bundled teacher portrait (05-home-and-tab-navigation.png).
 */
export default function NextUpCard({ onPress }: NextUpCardProps) {
  return (
    <View className="next-up-card">
      <View className="next-up-card__body">
        <Text className="next-up-card__eyebrow">Next up</Text>
        <Text className="next-up-card__title">AI Video Call</Text>
        <Text className="next-up-card__subtitle">Practice speaking</Text>
      </View>

      <Image
        source={images.teacherPortrait}
        style={styles.avatar}
        accessibilityLabel="AI teacher"
      />

      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Start AI video call"
        className="next-up-card__call"
        style={({ pressed }) => (pressed ? styles.callPressed : undefined)}
      >
        <AppIcon ios="video.fill" material="videocam" size={18} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  callPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
});
