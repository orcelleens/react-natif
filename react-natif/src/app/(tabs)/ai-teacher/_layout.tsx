import { Stack } from "expo-router";

/** Keep the AI Teacher tab selected while a lesson's audio session is open. */
export default function AiTeacherLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
