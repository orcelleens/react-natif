import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import TabPlaceholder from "@/components/TabPlaceholder";
import { colors } from "@/theme";

/** Placeholder for the Learn tab: units, lessons and vocabulary will live here. */
export default function LearnScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <TabPlaceholder
        tab="learn"
        description="Your lessons and units will appear here."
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
