import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { images } from "@/constants/images";
import type { CurrentCourse } from "@/data/plan";
import { shadows } from "@/theme";

interface ContinueCardProps {
  course: CurrentCourse;
  /** Display name of the language, e.g. "Spanish" */
  languageName: string;
  onPress: () => void;
}

/**
 * "Continue learning" card: the current course and a button that resumes the lesson.
 * Purple surface with the palace illustration (05-home-and-tab-navigation.png).
 *
 * The palace is positioned absolutely on the right, like the design, so it never
 * dictates the card height — the text block does.
 */
export default function ContinueCard({
  course,
  languageName,
  onPress,
}: ContinueCardProps) {
  return (
    <View style={styles.card} className="continue-card mt-6 bg-lingua-indigo">
      <Image
        source={images.palace}
        style={styles.illustration}
        resizeMode="contain"
      />

      <View className="flex-1" style={styles.content}>
        <Text className="continue-card__eyebrow">Continue learning</Text>
        <Text className="continue-card__title">{languageName}</Text>
        <Text className="continue-card__meta">
          {course.levelLabel} • Unit {course.unit.order}
        </Text>

        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`Continue ${course.lesson.title}`}
          className="continue-card__button"
          style={({ pressed }) => (pressed ? styles.buttonPressed : undefined)}
        >
          <Text className="continue-card__button-text">Continue</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "relative",
    // Keeps the illustration inside the rounded corners.
    overflow: "hidden",
    boxShadow: shadows.primary,
  },
  illustration: {
    position: "absolute",
    right: -8,
    bottom: -20,
    width: 140,
    height: 140,
  },
  content: {
    zIndex: 1,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
