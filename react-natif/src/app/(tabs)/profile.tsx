import { router } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppButton from "@/components/AppButton";
import TabPlaceholder from "@/components/TabPlaceholder";
import { colors } from "@/theme";

/** Placeholder for the Profile tab: account, streaks and settings will live here. */
export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <TabPlaceholder
        tab="profile"
        description="Your account and progress will appear here."
      >
        <AppButton
          title="Change language"
          variant="outline"
          size="md"
          className="mt-6"
          onPress={() => router.push("/language-selection")}
        />
      </TabPlaceholder>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutrals.background,
  },
});
