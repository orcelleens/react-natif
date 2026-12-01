import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import TabPlaceholder from "@/components/TabPlaceholder";
import { colors } from "@/theme";

/** Placeholder for the Chat tab: conversational practice with the AI tutor will live here. */
export default function ChatScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <TabPlaceholder
        tab="chat"
        description="Conversations with your AI tutor will appear here."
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
