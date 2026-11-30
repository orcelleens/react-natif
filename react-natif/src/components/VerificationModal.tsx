import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
    if (!hasSubmittedRef.current && nextCode.every((digit) => digit.length === 1)) {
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
                <TouchableOpacity
                  onPress={onClose}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  className="h-8 w-8 items-center justify-center rounded-full bg-surface"
                  accessibilityLabel="Close verification modal"
                >
                  <Text className="font-poppins-semibold text-[14px] text-lingua-muted">
                    ✕
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Title */}
              <Text className="typo-h3 text-center">Verify your email</Text>

              {/* Subtitle */}
              <Text className="mt-2 typo-body-md text-center text-lingua-muted">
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
                      selectionColor="#6C4EF5"
                      accessibilityLabel={`Verification digit ${index + 1}`}
                    />
                  );
                })}
              </View>

              {errorMessage ? (
                <Text className="mb-4 typo-body-sm text-center text-lingua-error">
                  {errorMessage}
                </Text>
              ) : null}

              {/* Resend Code */}
              <TouchableOpacity
                onPress={handleResend}
                activeOpacity={0.7}
                className="items-center py-1"
              >
                <Text className="typo-body-md text-lingua-muted">
                  Didn&apos;t receive the code?{" "}
                  <Text className="font-poppins-semibold text-lingua-purple">
                    Resend
                  </Text>
                </Text>
              </TouchableOpacity>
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
    backgroundColor: "rgba(13, 19, 43, 0.5)",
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
  cardShadow: Platform.select({
    ios: {
      shadowColor: "#0D132B",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.16,
      shadowRadius: 24,
    },
    android: {
      elevation: 10,
    },
    default: {
      boxShadow: "0px 12px 32px rgba(13, 19, 43, 0.18)",
    },
  }),
  codeInput: {
    flex: 1,
    maxWidth: 46,
    height: 54,
    borderWidth: 1.5,
    borderRadius: 14,
    fontSize: 22,
    fontFamily: "Poppins-SemiBold",
    color: "#0D132B",
    backgroundColor: "#FFFFFF",
    textAlign: "center",
  },
  codeInputIdle: {
    borderColor: "#E5E7EB",
  },
  codeInputActive: {
    borderColor: "#6C4EF5",
  },
});
