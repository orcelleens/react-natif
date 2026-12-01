import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, radius, shadows, typography } from "@/theme";

interface VerificationModalProps {
  visible: boolean;
  email?: string;
  errorMessage?: string;
  onClose: () => void;
  onVerify: (code: string) => void | Promise<void>;
  onResend?: () => void | Promise<void>;
}

const CODE_LENGTH = 6;

export default function VerificationModal({
  visible,
  email,
  errorMessage,
  onClose,
  onVerify,
  onResend,
}: VerificationModalProps) {
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRefs = useRef<Array<ComponentRef<typeof TextInput> | null>>([]);
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    if (visible) {
      setCode(Array(CODE_LENGTH).fill(""));
      setFocusedIndex(0);
      hasSubmittedRef.current = false;
      const timer = setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  useEffect(() => {
    if (errorMessage) {
      hasSubmittedRef.current = false;
    }
  }, [errorMessage]);

  const submitIfComplete = (nextCode: string[]) => {
    if (
      !hasSubmittedRef.current &&
      nextCode.every((digit) => digit.length === 1)
    ) {
      hasSubmittedRef.current = true;
      void onVerify(nextCode.join(""));
    }
  };

  const handleChangeText = (index: number, text: string) => {
    hasSubmittedRef.current = false;
    const digitsOnly = text.replace(/\D/g, "");

    if (digitsOnly.length === 0) {
      const nextCode = [...code];
      nextCode[index] = "";
      setCode(nextCode);
      return;
    }

    if (digitsOnly.length > 1) {
      const nextCode = [...code];
      const chars = digitsOnly.slice(0, CODE_LENGTH - index).split("");
      chars.forEach((char, offset) => {
        nextCode[index + offset] = char;
      });
      setCode(nextCode);

      const nextFocus = Math.min(index + chars.length, CODE_LENGTH - 1);
      setFocusedIndex(nextFocus);
      inputRefs.current[nextFocus]?.focus();
      submitIfComplete(nextCode);
      return;
    }

    const nextCode = [...code];
    nextCode[index] = digitsOnly;
    setCode(nextCode);

    if (index < CODE_LENGTH - 1) {
      setFocusedIndex(index + 1);
      inputRefs.current[index + 1]?.focus();
    }

    submitIfComplete(nextCode);
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === "Backspace" && !code[index] && index > 0) {
      hasSubmittedRef.current = false;
      const prevIndex = index - 1;
      const nextCode = [...code];
      nextCode[prevIndex] = "";
      setCode(nextCode);
      setFocusedIndex(prevIndex);
      inputRefs.current[prevIndex]?.focus();
    }
  };

  const handleResend = () => {
    hasSubmittedRef.current = false;
    setCode(Array(CODE_LENGTH).fill(""));
    setFocusedIndex(0);
    inputRefs.current[0]?.focus();
    if (onResend) {
      void onResend();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoiding}
        >
          <Pressable style={styles.backdropPress} onPress={onClose}>
            <Pressable
              style={styles.cardShadow}
              onPress={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] self-center rounded-3xl bg-background p-6"
            >
              {/* Close button */}
              <View className="flex-row justify-end">
                <Pressable
                  onPress={onClose}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Close verification modal"
                  className="h-9 w-9 items-center justify-center rounded-full bg-surface"
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <View style={styles.closeBarOne} />
                  <View style={styles.closeBarTwo} />
                </Pressable>
              </View>

              {/* Title */}
              <Text className="typo-h3 text-center">Verify your email</Text>

              {/* Subtitle */}
              <Text className="typo-body-md mt-2 text-center text-lingua-muted">
                {email
                  ? `You've received an email at ${email}. Enter the 6-digit verification code below.`
                  : "You've received an email with a 6-digit verification code. Enter it below to continue."}
              </Text>

              {/* 6-Digit Code Inputs */}
              <View className="my-6 flex-row justify-between gap-2">
                {code.map((digit, index) => {
                  const isActive = focusedIndex === index || digit !== "";
                  return (
                    <TextInput
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      style={[
                        styles.codeInput,
                        isActive ? styles.codeInputActive : styles.codeInputIdle,
                      ]}
                      value={digit}
                      onChangeText={(text) => handleChangeText(index, text)}
                      onKeyPress={({ nativeEvent }) =>
                        handleKeyPress(index, nativeEvent.key)
                      }
                      onFocus={() => setFocusedIndex(index)}
                      keyboardType="number-pad"
                      textContentType="oneTimeCode"
                      autoComplete="one-time-code"
                      maxLength={index === 0 ? CODE_LENGTH : 1}
                      textAlign="center"
                      selectionColor={colors.primary.purple}
                      accessibilityLabel={`Verification digit ${index + 1}`}
                    />
                  );
                })}
              </View>

              {errorMessage ? (
                <Text
                  selectable
                  className="typo-body-sm mb-4 text-center text-lingua-error"
                >
                  {errorMessage}
                </Text>
              ) : null}

              {/* Resend Code */}
              <Pressable
                onPress={handleResend}
                accessibilityRole="button"
                accessibilityLabel="Resend verification code"
                style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}
                className="items-center py-2"
              >
                <Text className="typo-body-md text-lingua-muted">
                  Didn&apos;t receive the code?{" "}
                  <Text className="font-poppins-semibold text-lingua-purple">
                    Resend
                  </Text>
                </Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.neutrals.overlay,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  backdropPress: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  cardShadow: {
    borderRadius: radius["2xl"],
    borderCurve: "continuous",
    boxShadow: shadows.overlay,
  },
  closeBarOne: {
    position: "absolute",
    width: 14,
    height: 2,
    borderRadius: radius.full,
    backgroundColor: colors.neutrals.textSecondary,
    transform: [{ rotate: "45deg" }],
  },
  closeBarTwo: {
    position: "absolute",
    width: 14,
    height: 2,
    borderRadius: radius.full,
    backgroundColor: colors.neutrals.textSecondary,
    transform: [{ rotate: "-45deg" }],
  },
  codeInput: {
    flex: 1,
    maxWidth: 46,
    height: 54,
    borderWidth: 1.5,
    borderRadius: radius.md,
    borderCurve: "continuous",
    fontSize: typography.h2.fontSize,
    fontFamily: typography.h2.fontFamily,
    color: colors.neutrals.textPrimary,
    backgroundColor: colors.neutrals.background,
    textAlign: "center",
  },
  codeInputIdle: {
    borderColor: colors.neutrals.border,
  },
  codeInputActive: {
    borderColor: colors.primary.purple,
  },
});
