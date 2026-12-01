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
import { useSSO, useSignIn } from "@clerk/expo";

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

export default function SignIn() {
  const { signIn, errors, fetchStatus } = useSignIn();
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

  const handleSignIn = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setErrorMessage("");
    setStoredEmail(trimmedEmail);

    const { error } = await signIn.password({
      emailAddress: trimmedEmail,
      password,
    });
    if (error) {
      setErrorMessage(
        errors.fields.identifier?.message ||
          errors.fields.password?.message ||
          error.message ||
          "Failed to sign in"
      );
      return;
    }

    if (signIn.status === "complete") {
      setIsVerified(true);
      await signIn.finalize({ navigate: navigateAfterAuth });
      return;
    }

    if (
      signIn.status === "needs_second_factor" ||
      signIn.status === "needs_client_trust"
    ) {
      const emailFactor = signIn.supportedSecondFactors?.find(
        (f) => f.strategy === "email_code"
      );
      if (emailFactor) {
        const { error: sendError } = await signIn.mfa.sendEmailCode();
        if (sendError) {
          setErrorMessage(
            sendError.message || "Failed to send verification code"
          );
          return;
        }
        setShowVerification(true);
        return;
      }
      setErrorMessage("Additional verification is required to sign in.");
    }
  };

  const handleVerifyCode = async (code: string) => {
    setErrorMessage("");
    const { error } = await signIn.mfa.verifyEmailCode({ code });
    if (error) {
      setErrorMessage(
        errors.fields.code?.message ||
          error.message ||
          "Invalid verification code"
      );
      return;
    }

    if (signIn.status === "complete") {
      setIsVerified(true);
      setShowVerification(false);
      await signIn.finalize({ navigate: navigateAfterAuth });
    }
  };

  const handleResendCode = async () => {
    setErrorMessage("");
    const { error } = await signIn.mfa.sendEmailCode();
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
        err instanceof Error ? err.message : "Social sign in failed"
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
                Welcome back
              </Text>
              <Text className="typo-body-md mt-1.5 text-lingua-muted">
                Sign in to continue your language journey ✨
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
                autoComplete="current-password"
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

              {/* Sign In Button */}
              <AppButton
                title={fetchStatus === "fetching" ? "Signing in..." : "Sign In"}
                variant="primary"
                size="lg"
                loading={fetchStatus === "fetching"}
                onPress={() => void handleSignIn()}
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

              {/* Sign up Footer */}
              <View className="mt-auto flex-row items-center justify-center gap-1.5 pt-6 pb-2">
                <Text className="typo-body-md text-lingua-muted">
                  Don&apos;t have an account?
                </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Sign up"
                  onPress={() => router.push("/sign-up")}
                  style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
                >
                  <Text className="typo-body-md font-poppins-semibold text-lingua-purple">
                    Sign up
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
          signIn.reset();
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
  socialIcon: {
    width: 22,
    height: 22,
  },
});
