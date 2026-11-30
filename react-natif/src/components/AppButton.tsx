import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type ViewStyle,
} from "react-native";

import { cn, colors, radius, shadows } from "@/theme";

type ButtonVariant = "primary" | "deepPurple" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface AppButtonProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  accessibilityLabel?: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-lingua-purple",
  deepPurple: "bg-lingua-deep-purple",
  secondary: "bg-surface border border-border",
  outline: "bg-background border border-border",
  ghost: "bg-transparent",
};

const TEXT_CLASSES: Record<ButtonVariant, string> = {
  primary: "btn__text",
  deepPurple: "btn__text",
  secondary: "btn__text--dark",
  outline: "btn__text--dark",
  ghost: "font-poppins-semibold text-[14px] text-lingua-purple",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-11 px-4 py-2.5 rounded-xl",
  md: "min-h-[52px] px-5 py-3.5 rounded-2xl",
  lg: "min-h-[56px] px-6 py-4 rounded-2xl",
};

const VARIANT_SHADOWS: Partial<Record<ButtonVariant, string>> = {
  primary: shadows.primary,
  deepPurple: shadows.primary,
  outline: shadows.card,
};

export default function AppButton({
  title,
  variant = "primary",
  size = "lg",
  loading = false,
  disabled = false,
  leftAdornment,
  rightAdornment,
  accessibilityLabel,
  className,
  style,
  onPress,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const shadowValue = VARIANT_SHADOWS[variant];
  const spinnerColor =
    variant === "primary" || variant === "deepPurple"
      ? colors.neutrals.background
      : colors.primary.purple;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      className={cn(
        "flex-row items-center justify-center gap-2.5",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      style={({ pressed }) => [
        styles.base,
        { borderRadius: size === "sm" ? radius.md : radius.lg },
        shadowValue ? { boxShadow: shadowValue } : undefined,
        {
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <>
          {leftAdornment}
          <Text className={TEXT_CLASSES[variant]}>{title}</Text>
          {rightAdornment}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderCurve: "continuous",
  },
});
