import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useState, useEffect, useRef } from "react";

interface VerificationModalProps {
  visible: boolean;
  onClose: () => void;
  onVerify: (code: string) => void;
}

type TextInputRef = {
  focus: () => void;
  blur: () => void;
  clear: () => void;
  setNativeProps: (props: object) => void;
};

export default function VerificationModal({ visible, onClose, onVerify }: VerificationModalProps) {
  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRefs = useRef<Array<TextInputRef | null>>([]);

  useEffect(() => {
    if (visible) {
      setCode(["", "", "", "", "", ""]);
      setFocusedIndex(0);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [visible]);

  const handleChangeText = (index: number, text: string) => {
    if (text.length > 1) return;
    if (!/^\d*$/.test(text)) return;

    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    if (text && index < 5) {
      setFocusedIndex(index + 1);
      setTimeout(() => {
        inputRefs.current[index + 1]?.focus();
      }, 50);
    } else if (!text && index > 0) {
      setFocusedIndex(index - 1);
      setTimeout(() => {
        inputRefs.current[index - 1]?.focus();
      }, 50);
    }

    if (newCode.every((c) => c !== "")) {
      onVerify(newCode.join(""));
    }
  };

  const handleKeyPress = (index: number, nativeEvent: { key: string }) => {
    if (nativeEvent.key === "Backspace" && !code[index] && index > 0) {
      setFocusedIndex(index - 1);
      setTimeout(() => {
        inputRefs.current[index - 1]?.focus();
      }, 50);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" presentationStyle="overFullScreen">
      <SafeAreaView style={styles.overlay}>
        <View className="bg-background rounded-2xl mx-6 my-auto p-8" style={styles.modalContainer}>
          {/* Title */}
          <Text className="typo-h3 text-center mb-2">Verify your email</Text>

          {/* Subtitle */}
          <Text className="typo-body-md text-center text-lingua-muted mb-8">
            We&apos;ve sent a 6-digit code to your email. Enter it below to continue.
          </Text>

          {/* Code Inputs */}
          <View className="flex-row justify-center gap-3 mb-8">
            {code.map((_, index) => (
              <TextInput
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                style={styles.codeInput}
                maxLength={1}
                value={code[index]}
                onChangeText={(text) => handleChangeText(index, text)}
                onKeyPress={(e) => handleKeyPress(index, e.nativeEvent)}
                keyboardType="number-pad"
                textAlign="center"
                autoFocus={index === 0}
                editable={true}
                caretHidden={false}
                selectionColor="#6C4EF5"
              />
            ))}
          </View>

          {/* Resend Code */}
          <TouchableOpacity onPress={onClose} className="items-center">
            <Text className="typo-body-md text-lingua-purple">Didn&apos;t receive the code? Resend</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalContainer: {
    maxHeight: "80%",
  },
  codeInput: {
    width: 48,
    height: 56,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    fontSize: 24,
    fontFamily: "Poppins-SemiBold",
    color: "#0D132B",
    textAlign: "center",
    backgroundColor: "#FFFFFF",
  },
});