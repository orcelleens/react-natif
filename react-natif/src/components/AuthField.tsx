import { useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";

import { images } from "@/constants/images";
import { cn, colors, radius, shadows, typography } from "@/theme";

interface AuthFieldProps
  extends Pick<
    TextInputProps,
    | "value"
    | "onChangeText"
    | "placeholder"
    | "keyboardType"
    | "autoCapitalize"
    | "autoComplete"
    | "autoCorrect"
    | "editable"
  > {
  label: string;
  isPassword?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  className?: string;
}

export default function AuthField({
  label,
  isPassword = false,
  showPassword = false,
  onTogglePassword,
  className,
  ...inputProps
}: AuthFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.card,
        {
          borderColor: isFocused
            ? colors.primary.purple
            : colors.neutrals.border,
          boxShadow: isFocused ? shadows.selectedCard : shadows.card,
        },
      ]}
      className={cn(
        "w-full flex-row items-center rounded-2xl border bg-background px-4 pt-2.5 pb-3",
        className
      )}
    >
      <View className="flex-1">
        <Text className="typo-caption">{label}</Text>
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          placeholderTextColor={colors.neutrals.placeholder}
          selectionColor={colors.primary.purple}
          secureTextEntry={isPassword ? !showPassword : false}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={styles.textInput}
        />
      </View>

      {isPassword && onTogglePassword ? (
        <Pressable
          onPress={onTogglePassword}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? "Hide password" : "Show password"}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          className="ml-2 h-9 w-9 items-center justify-center rounded-full"
        >
          <Image
            source={showPassword ? images.iconEyeOff : images.iconEye}
            style={styles.eyeIcon}
            resizeMode="contain"
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderCurve: "continuous",
    zIndex: 1,
  },
  textInput: {
    fontFamily: typography.bodyLarge.fontFamily,
    fontSize: typography.bodyLarge.fontSize,
    color: colors.neutrals.textPrimary,
    paddingVertical: 2,
    marginTop: 2,
  },
  eyeIcon: {
    width: 22,
    height: 22,
  },
});
