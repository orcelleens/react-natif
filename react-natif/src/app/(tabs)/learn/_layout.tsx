import { Stack } from "expo-router";

/** Keep the Learn tab visible while navigating between its list and lessons. */
export default function LearnLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
