import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { type Href, router } from "expo-router";
import { useSSO, useSignUp } from "@clerk/expo";

import AppButton from "@/components/AppButton";
import AuthField from "@/components/AuthField";
import BackButton from "@/components/BackButton";
import VerificationModal from "@/components/VerificationModal";
import { images } from "@/constants/images";
import { getSocialAuthMessage } from "@/lib/socialAuth";
import { useAuthStore } from "@/store/authStore";
import {
  hasSelectedLanguageForUser,
  useLearningStore,
} from "@/store/learningStore";
import { colors } from "@/theme";

type OAuthStrategy = "oauth_google" | "oauth_facebook" | "oauth_apple";

export default function SignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { startSSOFlow } = useSSO();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const setStoredEmail = useAuthStore((state) => state.setEmail);
  const setIsVerified = useAuthStore((state) => state.setIsVerified);

  const navigateAfterAuth = ({
    session,
    decorateUrl,
  }: {
    session: { currentTask?: unknown; user?: { id?: string } | null } | null;
    decorateUrl: (url: string) => string;
  }) => {
    if (session?.currentTask) {
      return;
    }
    const { selectedLanguage, languageOwnerId } = useLearningStore.getState();
    const targetPath = hasSelectedLanguageForUser(
      selectedLanguage,
      languageOwnerId,
      session?.user?.id
    )
      ? "/"
      : "/language-selection";
    const url = decorateUrl(targetPath);
    if (url.startsWith("http") && typeof window !== "undefined") {
      window.location.href = url;
    } else {
      router.replace(url as Href);
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/onboarding");
    }
  };

  const handleSignUp = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter a password.");
      return;
    }

    setErrorMessage("");
    setStoredEmail(trimmedEmail);

    const { error } = await signUp.password({
      emailAddress: trimmedEmail,
      password,
    });
    if (error) {
      setErrorMessage(
        errors.fields.emailAddress?.message ||
          errors.fields.password?.message ||
          error.message ||
          "Failed to start sign up"
      );
      return;
    }

    if (signUp.status === "complete") {
      setIsVerified(true);
      await signUp.finalize({ navigate: navigateAfterAuth });
      return;
    }

    if (
      signUp.status === "missing_requirements" &&
      signUp.unverifiedFields.includes("email_address")
    ) {
      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) {
        setErrorMessage(sendError.message || "Failed to send verification code");
        return;
      }
      setShowVerification(true);
    }
  };

  const handleVerifyCode = async (code: string) => {
    setErrorMessage("");
    const { error } = await signUp.verifications.verifyEmailCode({ code });
    if (error) {
      setErrorMessage(
        errors.fields.code?.message ||
          error.message ||
          "Invalid verification code"
      );
      return;
    }

    if (signUp.status === "complete") {
      setIsVerified(true);
      setShowVerification(false);
      await signUp.finalize({ navigate: navigateAfterAuth });
    }
  };

  const handleResendCode = async () => {
    setErrorMessage("");
    const { error } = await signUp.verifications.sendEmailCode();
    if (error) {
      setErrorMessage(error.message || "Failed to resend code");
    }
  };

  const handleSocialAuth = async (strategy: OAuthStrategy) => {
    setErrorMessage("");
    try {
      const result = await startSSOFlow({ strategy });
      if (result.createdSessionId && result.setActive) {
        await result.setActive({ session: result.createdSessionId });
        setIsVerified(true);
        router.replace("/");
        return;
      }
      setErrorMessage(getSocialAuthMessage(result));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Social sign up failed"
      );
    }
  };

  return (
    <>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.container}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="app-shell">
              {/* Back Button */}
              <BackButton onPress={handleBack} />

              {/* Headline & Subtitle */}
              <Text className="typo-h2 mt-3 font-poppins-bold">
                Create your account
              </Text>
              <Text className="typo-body-md mt-1.5 text-lingua-muted">
                Start your language journey today ✨
              </Text>

              {/* Mascot peeking over Email Card */}
              <View style={styles.mascotWrapper} className="items-center">
                <Image
                  source={images.mascotAuth}
                  style={styles.mascotImage}
                  resizeMode="contain"
                />
              </View>

              {/* Email & Password Fields */}
              <AuthField
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!showVerification}
              />

              <AuthField
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                editable={!showVerification}
                isPassword
                showPassword={showPassword}
                onTogglePassword={() => setShowPassword((prev) => !prev)}
                className="mt-3.5"
              />

              {errorMessage && !showVerification ? (
                <Text selectable className="typo-body-sm mt-2.5 text-lingua-error">
                  {errorMessage}
                </Text>
              ) : null}

              {/* Captcha mount point for Expo web */}
              <View nativeID="clerk-captcha" style={styles.captchaContainer} />

              {/* Sign Up Button */}
              <AppButton
                title={
                  fetchStatus === "fetching" ? "Creating account..." : "Sign Up"
                }
                variant="primary"
                size="lg"
                loading={fetchStatus === "fetching"}
                onPress={() => void handleSignUp()}
                className="mt-5"
              />

              {/* Divider */}
              <View className="mt-6 flex-row items-center gap-4">
                <View className="divider-line" />
                <Text className="typo-body-sm text-lingua-muted">
                  or continue with
                </Text>
                <View className="divider-line" />
              </View>

              {/* Social Auth Buttons */}
              <View className="mt-4 gap-3">
                <AppButton
                  title="Continue with Google"
                  variant="outline"
                  size="md"
                  onPress={() => void handleSocialAuth("oauth_google")}
                  leftAdornment={
                    <Image
                      source={images.iconGoogle}
                      style={styles.socialIcon}
                      resizeMode="contain"
                    />
                  }
                />

                <AppButton
                  title="Continue with Facebook"
                  variant="outline"
                  size="md"
                  onPress={() => void handleSocialAuth("oauth_facebook")}
                  leftAdornment={
                    <Image
                      source={images.iconFacebook}
                      style={styles.socialIcon}
                      resizeMode="contain"
                    />
                  }
                />

                <AppButton
                  title="Continue with Apple"
                  variant="outline"
                  size="md"
                  onPress={() => void handleSocialAuth("oauth_apple")}
                  leftAdornment={
                    <Image
                      source={images.iconApple}
                      style={styles.socialIcon}
                      resizeMode="contain"
                    />
                  }
                />
              </View>

              {/* Log in Footer */}
              <View className="mt-auto flex-row items-center justify-center gap-1.5 pt-6 pb-2">
                <Text className="typo-body-md text-lingua-muted">
                  Already have an account?
                </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Log in"
                  onPress={() => router.push("/sign-in")}
                  style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
                >
                  <Text className="typo-body-md font-poppins-semibold text-lingua-purple">
                    Log in
                  </Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <VerificationModal
        visible={showVerification}
        email={email.trim()}
        errorMessage={errorMessage}
        onClose={() => {
          setShowVerification(false);
          setErrorMessage("");
          signUp.reset();
        }}
        onVerify={handleVerifyCode}
        onResend={handleResendCode}
      />
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutrals.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  mascotWrapper: {
    marginTop: -12,
    marginBottom: -31,
    zIndex: 0,
  },
  mascotImage: {
    width: 176,
    height: 176,
  },
  captchaContainer: {
    height: 0,
    width: "100%",
  },
  socialIcon: {
    width: 22,
    height: 22,
  },
});
