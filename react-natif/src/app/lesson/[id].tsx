import { Redirect, useLocalSearchParams } from "expo-router";

/** Preserve older lesson links while the session lives inside the AI Teacher tab. */
export default function LessonRedirect() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Redirect href={{ pathname: "/ai-teacher/[id]", params: { id } }} />;
}
