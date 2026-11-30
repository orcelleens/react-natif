import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { type Href, router } from "expo-router";
import { useSSO, useSignIn } from "@clerk/expo";

import VerificationModal from "@/components/VerificationModal";
import { images } from "@/constants/images";
import { useAuthStore } from "@/store/authStore";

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
    session: { currentTask?: unknown } | null;
    decorateUrl: (url: string) => string;
  }) => {
    if (session?.currentTask) {
      return;
    }
    const url = decorateUrl("/");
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
      const { createdSessionId, setActive } = await startSSOFlow({ strategy });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        setIsVerified(true);
        router.replace("/");
      }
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
            {/* Back Button */}
            <TouchableOpacity
              onPress={handleBack}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              className="h-10 w-10 items-start justify-center"
              accessibilityLabel="Go back"
            >
              <View style={styles.backChevron} />
            </TouchableOpacity>

            {/* Headline & Subtitle */}
            <Text className="mt-3 font-poppins-bold text-[26px] leading-[34px] text-lingua-text">
              Welcome back
            </Text>
            <Text className="mt-1.5 font-poppins text-[15px] leading-[22px] text-lingua-muted">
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

            {/* Email Input Card */}
            <View
              style={styles.inputCard}
              className="w-full rounded-2xl border border-border bg-background px-4 pt-2.5 pb-3"
            >
              <Text className="font-poppins text-[12px] leading-[16px] text-lingua-muted">
                Email
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!showVerification}
                style={styles.textInput}
              />
            </View>

            {/* Password Input Card */}
            <View
              style={styles.inputCard}
              className="mt-3.5 w-full flex-row items-center rounded-2xl border border-border bg-background px-4 pt-2.5 pb-3"
            >
              <View className="flex-1">
                <Text className="font-poppins text-[12px] leading-[16px] text-lingua-muted">
                  Password
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="current-password"
                  autoCorrect={false}
                  editable={!showVerification}
                  style={styles.textInput}
                />
              </View>
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                <Image
                  source={showPassword ? images.iconEyeOff : images.iconEye}
                  style={styles.eyeIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>

            {errorMessage && !showVerification ? (
              <Text className="mt-2.5 typo-body-sm text-lingua-error">
                {errorMessage}
              </Text>
            ) : null}

            {/* Sign In Button */}
            <TouchableOpacity
              onPress={handleSignIn}
              activeOpacity={0.85}
              disabled={fetchStatus === "fetching"}
              style={styles.primaryButtonShadow}
              className="mt-5 h-[54px] w-full items-center justify-center rounded-2xl bg-lingua-purple"
            >
              <Text className="font-poppins-semibold text-[16px] text-white">
                {fetchStatus === "fetching" ? "Signing in..." : "Sign In"}
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View className="mt-6 flex-row items-center gap-4">
              <View className="h-[1px] flex-1 bg-border" />
              <Text className="font-poppins text-[13px] text-lingua-muted">
                or continue with
              </Text>
              <View className="h-[1px] flex-1 bg-border" />
            </View>

            {/* Social Auth Buttons */}
            <View className="mt-4 gap-3">
              <TouchableOpacity
                onPress={() => void handleSocialAuth("oauth_google")}
                activeOpacity={0.85}
                style={styles.socialButtonShadow}
                className="h-[52px] w-full items-center justify-center rounded-2xl border border-border bg-background px-5"
              >
                <View className="w-[224px] flex-row items-center gap-3.5">
                  <Image
                    source={images.iconGoogle}
                    style={styles.socialIcon}
                    resizeMode="contain"
                  />
                  <Text className="font-poppins-medium text-[15px] text-lingua-text">
                    Continue with Google
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => void handleSocialAuth("oauth_facebook")}
                activeOpacity={0.85}
                style={styles.socialButtonShadow}
                className="h-[52px] w-full items-center justify-center rounded-2xl border border-border bg-background px-5"
              >
                <View className="w-[224px] flex-row items-center gap-3.5">
                  <Image
                    source={images.iconFacebook}
                    style={styles.socialIcon}
                    resizeMode="contain"
                  />
                  <Text className="font-poppins-medium text-[15px] text-lingua-text">
                    Continue with Facebook
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => void handleSocialAuth("oauth_apple")}
                activeOpacity={0.85}
                style={styles.socialButtonShadow}
                className="h-[52px] w-full items-center justify-center rounded-2xl border border-border bg-background px-5"
              >
                <View className="w-[224px] flex-row items-center gap-3.5">
                  <Image
                    source={images.iconApple}
                    style={styles.socialIcon}
                    resizeMode="contain"
                  />
                  <Text className="font-poppins-medium text-[15px] text-lingua-text">
                    Continue with Apple
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Sign up Footer */}
            <View className="mt-auto flex-row items-center justify-center gap-1.5 pt-6 pb-2">
              <Text className="typo-body-md text-lingua-muted">
                Don&apos;t have an account?
              </Text>
              <TouchableOpacity onPress={() => router.push("/sign-up")}>
                <Text className="font-poppins-semibold text-[14px] text-lingua-purple">
                  Sign up
                </Text>
              </TouchableOpacity>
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
    backgroundColor: "#FFFFFF",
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
  backChevron: {
    width: 11,
    height: 11,
    marginLeft: 4,
    borderLeftWidth: 2.2,
    borderBottomWidth: 2.2,
    borderColor: "#0D132B",
    transform: [{ rotate: "45deg" }],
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
  inputCard: {
    zIndex: 1,
    ...Platform.select({
      ios: {
        shadowColor: "#0D132B",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: {
        elevation: 1,
      },
      default: {
        boxShadow: "0px 2px 8px rgba(13, 19, 43, 0.04)",
      },
    }),
  },
  textInput: {
    fontFamily: "Poppins-Regular",
    fontSize: 16,
    color: "#0D132B",
    paddingVertical: 2,
    marginTop: 2,
  },
  eyeIcon: {
    width: 22,
    height: 22,
  },
  primaryButtonShadow: Platform.select({
    ios: {
      shadowColor: "#6C4EF5",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 12,
    },
    android: {
      elevation: 4,
    },
    default: {
      boxShadow: "0px 6px 16px rgba(108, 78, 245, 0.28)",
    },
  }),
  socialButtonShadow: Platform.select({
    ios: {
      shadowColor: "#0D132B",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.03,
      shadowRadius: 6,
    },
    android: {
      elevation: 1,
    },
    default: {
      boxShadow: "0px 2px 6px rgba(13, 19, 43, 0.03)",
    },
  }),
  socialIcon: {
    width: 22,
    height: 22,
  },
});
