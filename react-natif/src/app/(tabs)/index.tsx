import { useAuth, useUser } from "@clerk/expo";
import { Link, router } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppButton from "@/components/AppButton";
import { flagImages, images } from "@/constants/images";
import { getLanguageByCode } from "@/data/languages";
import { getLessonsByLanguage } from "@/data/lessons";
import { getUnitsByLanguage } from "@/data/units";
import { useLearningStore } from "@/store/learningStore";
import { colors, radius, shadows } from "@/theme";

export default function Home() {
  const { signOut } = useAuth();
  const { user, isLoaded } = useUser();
  const selectedLanguageCode = useLearningStore(
    (state) => state.selectedLanguage
  );
  const clearSelectedLanguage = useLearningStore(
    (state) => state.clearSelectedLanguage
  );

  if (!isLoaded || !selectedLanguageCode) {
    return null;
  }

  const language = getLanguageByCode(selectedLanguageCode);
  const units = getUnitsByLanguage(selectedLanguageCode);
  const lessons = getLessonsByLanguage(selectedLanguageCode);
  const firstUnit = units[0];

  const handleResetLanguage = async () => {
    await clearSelectedLanguage();
    router.replace("/language-selection");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View className="flex-1 bg-background">
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* pb-28 keeps the content clear of the floating tab bar */}
          <View className="app-shell px-6 pt-4 pb-28">
            {/* Top Bar */}
            <View className="flex-row items-center justify-between">
              <Link href="/language-selection" asChild>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Active language ${language?.name ?? selectedLanguageCode}. Tap to change`}
                  className="flex-row items-center gap-2.5 rounded-full border border-border bg-surface px-3.5 py-2"
                  style={({ pressed }) => [
                    styles.languagePill,
                    { opacity: pressed ? 0.78 : 1 },
                  ]}
                >
                  <Image
                    source={flagImages[selectedLanguageCode]}
                    style={styles.pillFlag}
                    resizeMode="contain"
                  />
                  <Text className="typo-body-md font-poppins-semibold text-lingua-text">
                    {language?.name}
                  </Text>
                  <View style={styles.pillChevron} />
                </Pressable>
              </Link>

              <AppButton
                title="Sign Out"
                variant="outline"
                size="sm"
                onPress={() => void signOut()}
              />
            </View>

            {/* Brand & Greeting */}
            <View className="mt-7">
              <View className="badge--purple self-start">
                <Text className="typo-caption font-poppins-semibold text-lingua-purple">
                  {language?.greeting} · Learning {language?.name}
                </Text>
              </View>

              <Text className="typo-h1 mt-3">
                Welcome back,{" "}
                <Text className="text-lingua-purple">
                  {user?.firstName || "Learner"}
                </Text>
                {"!"}
              </Text>

              <Text className="typo-body-lg mt-2 text-lingua-muted">
                Continue your {language?.name} journey today
              </Text>
            </View>

            {/* Hero Course Card */}
            <View
              style={styles.heroCard}
              className="mt-6 flex-row items-center justify-between overflow-hidden rounded-2xl bg-lingua-purple p-5"
            >
              <View className="flex-1 pr-3">
                <Text className="typo-caption font-poppins-semibold uppercase text-white/80">
                  Active Course
                </Text>
                <Text className="typo-h2 mt-1 text-white">
                  {language?.name}
                </Text>
                <Text className="typo-body-sm mt-0.5 text-white/85">
                  {language?.nativeName} · Beginner A1
                </Text>

                <View className="mt-4 self-start rounded-full bg-white px-4 py-1.5">
                  <Text className="typo-body-sm font-poppins-semibold text-lingua-purple">
                    {units.length > 0
                      ? `${units.length} units · ${lessons.length} lessons`
                      : "Course ready"}
                  </Text>
                </View>
              </View>

              <Image
                source={images.mascotWelcomeCropped}
                style={styles.heroMascot}
                resizeMode="contain"
              />
            </View>

            {/* Up Next / Curriculum Preview */}
            <View
              style={styles.previewCard}
              className="card--surface mt-5 gap-2"
            >
              <View className="flex-row items-center justify-between">
                <Text className="ds-section__group-label">
                  {firstUnit ? `Unit ${firstUnit.order}` : "Getting Started"}
                </Text>
                <View className="badge--success">
                  <Text className="typo-caption font-poppins-semibold text-success">
                    Ready
                  </Text>
                </View>
              </View>

              <Text className="typo-h3">
                {firstUnit ? firstUnit.title : `${language?.name} Foundations`}
              </Text>

              <Text className="typo-body-md text-lingua-muted">
                {firstUnit
                  ? firstUnit.description
                  : `Interactive ${language?.name} lessons and AI conversation practice will appear here.`}
              </Text>
            </View>

            {/* Actions */}
            <View className="mt-auto gap-3 pt-6">
              <Link href="/language-selection" asChild>
                <AppButton
                  title="Change language"
                  variant="outline"
                  size="md"
                />
              </Link>

              <AppButton
                title="Clear AsyncStorage (Test)"
                variant="ghost"
                size="sm"
                onPress={() => void handleResetLanguage()}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutrals.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  languagePill: {
    boxShadow: shadows.card,
  },
  pillFlag: {
    width: 24,
    height: 24,
  },
  pillChevron: {
    width: 7,
    height: 7,
    marginTop: -2,
    borderRightWidth: 1.8,
    borderBottomWidth: 1.8,
    borderColor: colors.neutrals.textSecondary,
    transform: [{ rotate: "45deg" }],
  },
  heroCard: {
    borderRadius: radius.xl,
    borderCurve: "continuous",
    boxShadow: shadows.primary,
  },
  heroMascot: {
    width: 112,
    height: 130,
  },
  previewCard: {
    borderRadius: radius.lg,
    borderCurve: "continuous",
  },
});
