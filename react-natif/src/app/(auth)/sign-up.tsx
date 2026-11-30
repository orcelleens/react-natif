import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useState, useEffect } from "react";
import { useSignUp } from "@clerk/expo";
import { isClerkAPIResponseError } from "@clerk/expo";
import { images } from "@/constants/images";
import VerificationModal from "@/components/VerificationModal";

export default function SignUp() {
  const { signUp, setActive, errors, fetchStatus } = useSignUp();
  const [email, setEmail] = useState("");
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSendCode = async () => {
    if (!email) return;
    setErrorMessage("");

    const { error } = await signUp.create({ emailAddress: email });
    if (error) {
      setErrorMessage(errors.fields?.email_address?.[0]?.message || "Failed to start sign up");
      return;
    }

    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) {
      setErrorMessage("Failed to send verification code");
      return;
    }

    setShowVerification(true);
  };

  const handleVerifyCode = async (code: string) => {
    setErrorMessage("");
    const { error } = await signUp.verifications.verifyEmailCode({ code });
    if (error) {
      setErrorMessage(errors.fields?.code?.[0]?.message || "Invalid verification code");
      return;
    }

    if (signUp.status === "complete") {
      await signUp.finalize({
        navigate: (url) => {
          if (url.startsWith("http")) {
            // Expo web
            window.location.href = url;
          } else {
            router.replace(url as any);
          }
        },
      });
    }
  };

  const handleResendCode = async () => {
    setErrorMessage("");
    const { error } = await signUp.verifications.sendEmailCode();
    if (error) {
      setErrorMessage("Failed to resend code");
    }
  };

  return (
    <>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.container}
          keyboardVerticalOffset={0}
        >
          <View className="flex-1 px-6 pt-8 pb-6">
            {/* Mascot */}
            <View className="items-center mb-8">
              <Image
                source={images.mascotAuth}
                style={styles.mascotImage}
                resizeMode="contain"
              />
            </View>

            {/* Headline */}
            <Text className="typo-h2 text-center">
              Create your{" "}
              <Text className="text-lingua-purple">account</Text>
            </Text>

            {/* Subtitle */}
            <Text className="mt-3 typo-body-md text-center text-lingua-muted">
              Enter your email to get started
            </Text>

            {/* Email Input */}
            <View className="mt-8 w-full">
              <Text className="typo-body-sm mb-2 text-lingua-text">Email</Text>
              <TextInput
                className="input-field"
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                editable={!showVerification}
              />
              {errorMessage && !showVerification && (
                <Text className="mt-2 typo-body-sm text-lingua-error">{errorMessage}</Text>
              )}
            </View>

            {/* Captcha mount point for Expo web */}
            <View nativeID="clerk-captcha" style={styles.captchaContainer} />

            {/* Continue with Email Button */}
            {!showVerification && (
              <TouchableOpacity
                className="btn--primary mt-8"
                activeOpacity={0.85}
                onPress={handleSendCode}
                disabled={fetchStatus === "fetching" || !email}
              >
                <Text className="btn__text">
                  {fetchStatus === "fetching" ? "Sending..." : "Continue with email"}
                </Text>
              </TouchableOpacity>
            )}

            {/* Divider */}
            {!showVerification && (
              <View className="mt-8 flex-row items-center gap-4">
                <View className="flex-1 h-px bg-border" />
                <Text className="typo-caption text-lingua-muted">or continue with</Text>
                <View className="flex-1 h-px bg-border" />
              </View>
            )}

            {/* Social Auth Buttons */}
            {!showVerification && (
              <View className="mt-6 gap-3">
                <TouchableOpacity className="btn--outline" activeOpacity={0.85}>
                  <View className="flex-row items-center justify-center gap-3">
                    <View className="w-5 h-5 bg-lingua-error rounded-full" />
                    <Text className="btn__text--dark">Google</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity className="btn--outline" activeOpacity={0.85}>
                  <View className="flex-row items-center justify-center gap-3">
                    <View className="w-5 h-5 bg-lingua-text rounded-full" />
                    <Text className="btn__text--dark">Apple</Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}

            {/* Sign In Link */}
            {!showVerification && (
              <View className="mt-8 flex-row items-center justify-center gap-1">
                <Text className="typo-body-md text-lingua-muted">Already have an account?</Text>
                <TouchableOpacity onPress={() => router.push("/sign-in")}>
                  <Text className="typo-body-md text-lingua-purple font-poppins-semibold">Sign In</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <VerificationModal
        visible={showVerification}
        onClose={() => {
          setShowVerification(false);
          setVerificationCode("");
          signUp.reset();
        }}
        onVerify={handleVerifyCode}
        onResend={handleResendCode}
        errorMessage={errorMessage}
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
  mascotImage: {
    width: 200,
    height: 200,
  },
  textInput: {
    fontFamily: "Poppins-Regular",
    fontSize: 16,
    color: "#0D132B",
  },
  captchaContainer: {
    height: 0,
    width: "100%",
  },
});