import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";

import TabBar from "@/components/TabBar";
import { TABS } from "@/constants/tabs";
import {
  hasSelectedLanguageForUser,
  useLearningStore,
} from "@/store/learningStore";

/**
 * Authenticated area of the app. Every tab is a direct child route of this layout:
 * `index` (Home), `learn`, `ai-teacher`, `chat` and `profile`.
 */
export default function TabsLayout() {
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

  return (
    <Tabs
      // Custom floating bar with the animated active circle (see components/TabBar).
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.label }} />
      ))}
    </Tabs>
  );
}
