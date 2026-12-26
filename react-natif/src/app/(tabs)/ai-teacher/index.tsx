import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import TabPlaceholder from "@/components/TabPlaceholder";
import { colors } from "@/theme";

/** Placeholder for the AI Teacher tab: video lessons with the AI teacher will live here. */
export default function AiTeacherScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <TabPlaceholder
        tab="ai-teacher"
        description="Pick a lesson in Learn to start an audio lesson with your AI teacher."
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutrals.background,
  },
});
