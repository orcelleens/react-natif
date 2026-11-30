import { useAuth } from "@clerk/expo";
import { Redirect, router } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppButton from "@/components/AppButton";
import { images } from "@/constants/images";
import {
  hasSelectedLanguageForUser,
  useLearningStore,
} from "@/store/learningStore";
import { colors, shadows } from "@/theme";

export default function Onboarding() {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const languageOwnerId = useLearningStore((state) => state.languageOwnerId);
  const hasHydrated = useLearningStore((state) => state.hasHydrated);

  if (isLoaded && hasHydrated && isSignedIn) {
    const hasLanguage = hasSelectedLanguageForUser(
      selectedLanguage,
      languageOwnerId,
      userId
    );
    return <Redirect href={hasLanguage ? "/" : "/language-selection"} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View className="flex-1 bg-background">
        <View className="app-shell px-6 pt-4 pb-6">
          {/* Logo */}
          <View className="flex-row items-center justify-center gap-3">
            <Image
              source={images.mascotLogo}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text className="typo-h1">muolingo</Text>
          </View>

          {/* Heading */}
          <Text className="typo-h1 mt-8">
            Your AI language{" "}
            <Text className="text-lingua-purple">teacher.</Text>
          </Text>

          {/* Subtitle */}
          <Text className="typo-body-lg mt-3 text-lingua-muted">
            Real conversations, personalized lessons, anytime, anywhere.
          </Text>

          {/* Mascot + speech bubbles */}
          <View className="flex-1 items-center justify-center">
            <View className="relative h-[320px] w-[300px] items-center justify-center">
              <Image
                source={images.mascotWelcomeCropped}
                style={styles.mascotImage}
                resizeMode="contain"
              />

              <View
                style={styles.bubbleShadow}
                className="onboarding-bubble left-0 top-2 z-10 -rotate-6 bg-lingua-bubble-blue"
              >
                <Text className="typo-h3 text-lingua-text">Hello!</Text>
                <View className="absolute -bottom-[5px] left-[22px] h-3 w-3 rotate-45 rounded-br-[3px] bg-lingua-bubble-blue" />
              </View>

              <View
                style={styles.bubbleShadow}
                className="onboarding-bubble right-0 top-0 z-10 rotate-3 bg-lingua-bubble-purple"
              >
                <Text className="typo-h3 text-lingua-purple">¡Hola!</Text>
                <View className="absolute -bottom-[5px] left-[22px] h-3 w-3 rotate-45 rounded-br-[3px] bg-lingua-bubble-purple" />
              </View>

              <View
                style={styles.bubbleShadow}
                className="onboarding-bubble -right-1 top-[120px] z-10 rotate-3 bg-lingua-bubble-peach"
              >
                <Text className="typo-h3 text-lingua-error">你好！</Text>
                <View className="absolute -bottom-[5px] left-[22px] h-3 w-3 rotate-45 rounded-br-[3px] bg-lingua-bubble-peach" />
              </View>
            </View>
          </View>

          {/* Get Started */}
          <AppButton
            title="Get Started"
            variant="primary"
            size="lg"
            onPress={() => router.push("/sign-up")}
            rightAdornment={<View style={styles.ctaChevron} />}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutrals.background,
  },
  // React Native Web applies intrinsic image dimensions inline, overriding CSS classes.
  logoImage: { width: 48, height: 48 },
  mascotImage: { width: 240, height: 279 },
  bubbleShadow: {
    boxShadow: shadows.card,
  },
  ctaChevron: {
    position: "absolute",
    right: 24,
    width: 9,
    height: 9,
    borderRightWidth: 2.2,
    borderTopWidth: 2.2,
    borderColor: colors.neutrals.background,
    transform: [{ rotate: "45deg" }],
  },
});
