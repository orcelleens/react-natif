import { Redirect, useLocalSearchParams } from "expo-router";

/** Preserve older lesson links while the session lives inside the Learn tab. */
export default function LessonRedirect() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Redirect href={{ pathname: "/learn/[id]", params: { id } }} />;
}
