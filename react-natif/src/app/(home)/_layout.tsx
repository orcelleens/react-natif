import { useAuth } from "@clerk/expo";
import { Redirect, Stack } from "expo-router";

import {
  hasSelectedLanguageForUser,
  useLearningStore,
} from "@/store/learningStore";

export default function HomeLayout() {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const languageOwnerId = useLearningStore((state) => state.languageOwnerId);
  const hasHydrated = useLearningStore((state) => state.hasHydrated);

  if (!isLoaded || !hasHydrated) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/onboarding" />;
  }

  if (!hasSelectedLanguageForUser(selectedLanguage, languageOwnerId, userId)) {
    return <Redirect href="/language-selection" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
