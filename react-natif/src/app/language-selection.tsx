import { useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@clerk/expo";
import { Redirect, router } from "expo-router";

import AppButton from "@/components/AppButton";
import BackButton from "@/components/BackButton";
import LanguageCard from "@/components/LanguageCard";
import { flagImages, images } from "@/constants/images";
import { getLanguageByCode, languages } from "@/data/languages";
import {
  hasSelectedLanguageForUser,
  useLearningStore,
} from "@/store/learningStore";
import { colors, shadows, typography } from "@/theme";
import type { LanguageCode } from "@/types/learning";

export default function LanguageSelection() {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const { width } = useWindowDimensions();
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const languageOwnerId = useLearningStore((state) => state.languageOwnerId);
  const hasHydrated = useLearningStore((state) => state.hasHydrated);
  const setSelectedLanguage = useLearningStore(
    (state) => state.setSelectedLanguage
  );

  const hasExistingSelection = hasSelectedLanguageForUser(
    selectedLanguage,
    languageOwnerId,
    userId
  );

  const [searchQuery, setSearchQuery] = useState("");
  // A null draft follows the persisted selection even if hydration finishes later.
  const [draftCode, setPendingCode] = useState<LanguageCode | null>(null);
  const pendingCode = draftCode ?? (hasExistingSelection ? selectedLanguage : "es");

  const filteredLanguages = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return languages;
    }
    return languages.filter(
      (language) =>
        language.name.toLowerCase().includes(query) ||
        language.nativeName.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  if (!isLoaded || !hasHydrated) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/onboarding" />;
  }

  const activeLanguage = getLanguageByCode(pendingCode) ?? languages[0];
  const earthWidth = Math.min(width, 460);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const handleConfirm = () => {
    setSelectedLanguage(pendingCode, userId ?? null);
    if (hasExistingSelection && router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View className="flex-1 bg-background">
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="app-shell px-6 pt-2">
            {/* Header */}
            <View className="flex-row items-center justify-between">
              {hasExistingSelection ? (
                <BackButton onPress={handleBack} />
              ) : (
                <View className="h-11 w-11" />
              )}

              <Text className="typo-h3 text-center">Choose a language</Text>

              <View className="h-11 w-11" />
            </View>

            {/* Search Input */}
            <View
              style={styles.searchBar}
              className="input-field--surface mt-5 flex-row items-center gap-3"
            >
              <Image
                source={images.iconSearch}
                style={styles.searchIcon}
                resizeMode="contain"
              />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search languages"
                placeholderTextColor={colors.neutrals.textSecondary}
                selectionColor={colors.primary.purple}
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.searchInput}
              />
            </View>

            {/* Section Title */}
            <Text className="typo-h4 mt-6 mb-3 font-poppins-semibold text-lingua-text">
              Popular
            </Text>

            {/* Language Cards */}
            <View className="gap-3">
              {filteredLanguages.length > 0 ? (
                filteredLanguages.map((language) => (
                  <LanguageCard
                    key={language.id}
                    language={language}
                    flagSource={flagImages[language.code]}
                    isSelected={language.code === pendingCode}
                    onPress={() => setPendingCode(language.code)}
                  />
                ))
              ) : (
                <View className="card--surface items-center py-8">
                  <Text className="typo-body-md text-lingua-muted">
                    No languages match &ldquo;{searchQuery}&rdquo;
                  </Text>
                </View>
              )}
            </View>

            {/* Confirmation Button */}
            <AppButton
              title={`Continue with ${activeLanguage.name}`}
              variant="primary"
              size="lg"
              onPress={handleConfirm}
              className="mt-5"
            />
          </View>

          {/* Bottom Earth Illustration */}
          <View className="mt-4 w-full max-w-[460px] self-center items-center overflow-hidden">
            <View style={[styles.earthWrapper, { width: earthWidth }]}>
              <Image
                source={images.earth}
                style={[
                  styles.earthImage,
                  { width: earthWidth, height: earthWidth },
                ]}
                resizeMode="contain"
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
    justifyContent: "space-between",
  },
  searchBar: {
    boxShadow: shadows.card,
  },
  searchIcon: {
    width: 18,
    height: 18,
  },
  searchInput: {
    flex: 1,
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: typography.bodyMedium.fontSize,
    color: colors.neutrals.textPrimary,
    paddingVertical: 0,
  },
  earthWrapper: {
    height: 170,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  earthImage: {
    marginBottom: -62,
  },
});
