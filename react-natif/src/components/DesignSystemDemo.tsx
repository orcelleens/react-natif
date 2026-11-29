/**
 * Lingua Design System Showcase Component
 * Replicates 01-design-system.png pixel-for-pixel using NativeWind utilities and theme tokens
 */

import React from "react";
import { Image, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { images } from "@/constants/images";
import { cn, colors, typography } from "@/theme";

interface ColorSwatchItem {
  name: string;
  hex: string;
  bgClassName: string;
  hasBorder?: boolean;
}

const PRIMARY_SWATCHES: ColorSwatchItem[] = [
  {
    name: "LINGUA PURPLE",
    hex: colors.primary.purple,
    bgClassName: "bg-lingua-purple",
  },
  {
    name: "LINGUA DEEP PURPLE",
    hex: colors.primary.deepPurple,
    bgClassName: "bg-lingua-deep-purple",
  },
  {
    name: "LINGUA BLUE",
    hex: colors.primary.blue,
    bgClassName: "bg-lingua-blue",
  },
  {
    name: "LINGUA GREEN",
    hex: colors.primary.green,
    bgClassName: "bg-lingua-green",
  },
];

const SEMANTIC_SWATCHES: ColorSwatchItem[] = [
  {
    name: "SUCCESS",
    hex: colors.semantic.success,
    bgClassName: "bg-success",
  },
  {
    name: "WARNING",
    hex: colors.semantic.warning,
    bgClassName: "bg-warning",
  },
  {
    name: "STREAK",
    hex: colors.semantic.streak,
    bgClassName: "bg-streak",
  },
  {
    name: "ERROR",
    hex: colors.semantic.error,
    bgClassName: "bg-error",
  },
  {
    name: "INFO",
    hex: colors.semantic.info,
    bgClassName: "bg-info",
  },
];

const NEUTRAL_SWATCHES: ColorSwatchItem[] = [
  {
    name: "TEXT / PRIMARY",
    hex: colors.neutrals.textPrimary,
    bgClassName: "bg-text-primary",
  },
  {
    name: "TEXT / SECONDARY",
    hex: colors.neutrals.textSecondary,
    bgClassName: "bg-text-secondary",
  },
  {
    name: "BORDER",
    hex: colors.neutrals.border,
    bgClassName: "bg-border",
  },
  {
    name: "SURFACE",
    hex: colors.neutrals.surface,
    bgClassName: "bg-surface",
  },
  {
    name: "BACKGROUND",
    hex: colors.neutrals.background,
    bgClassName: "bg-background",
    hasBorder: true,
  },
];

interface TypographySpecRow {
  label: string;
  labelClassName: string;
  usage: string;
  size: string;
  weight: string;
  lineHeight: string;
}

const TYPOGRAPHY_ROWS: TypographySpecRow[] = [
  {
    label: typography.h1.label,
    labelClassName: "typo-h1",
    usage: typography.h1.usage,
    size: `${typography.h1.fontSize}px`,
    weight: typography.h1.weightName,
    lineHeight: String(typography.h1.lineHeightMultiplier),
  },
  {
    label: typography.h2.label,
    labelClassName: "typo-h2",
    usage: typography.h2.usage,
    size: `${typography.h2.fontSize}px`,
    weight: typography.h2.weightName,
    lineHeight: String(typography.h2.lineHeightMultiplier),
  },
  {
    label: typography.h3.label,
    labelClassName: "typo-h3",
    usage: typography.h3.usage,
    size: `${typography.h3.fontSize}px`,
    weight: typography.h3.weightName,
    lineHeight: String(typography.h3.lineHeightMultiplier),
  },
  {
    label: typography.h4.label,
    labelClassName: "typo-h4 font-poppins-semibold",
    usage: typography.h4.usage,
    size: `${typography.h4.fontSize}px`,
    weight: typography.h4.weightName,
    lineHeight: String(typography.h4.lineHeightMultiplier),
  },
  {
    label: typography.bodyLarge.label,
    labelClassName: "typo-body-lg font-poppins-medium",
    usage: typography.bodyLarge.usage,
    size: `${typography.bodyLarge.fontSize}px`,
    weight: typography.bodyLarge.weightName,
    lineHeight: String(typography.bodyLarge.lineHeightMultiplier),
  },
  {
    label: typography.bodyMedium.label,
    labelClassName: "typo-body-md font-poppins-medium",
    usage: typography.bodyMedium.usage,
    size: `${typography.bodyMedium.fontSize}px`,
    weight: typography.bodyMedium.weightName,
    lineHeight: String(typography.bodyMedium.lineHeightMultiplier),
  },
  {
    label: typography.bodySmall.label,
    labelClassName: "typo-body-sm font-poppins-medium",
    usage: typography.bodySmall.usage,
    size: `${typography.bodySmall.fontSize}px`,
    weight: typography.bodySmall.weightName,
    lineHeight: String(typography.bodySmall.lineHeightMultiplier),
  },
  {
    label: typography.caption.label,
    labelClassName: "typo-caption text-[13px]",
    usage: typography.caption.usage,
    size: `${typography.caption.fontSize}px`,
    weight: typography.caption.weightName,
    lineHeight: String(typography.caption.lineHeightMultiplier),
  },
];

function SectionHeader({ title }: { title: string }) {
  return (
    <View className="flex-row items-center gap-4">
      <Text className="ds-section__title">{title}</Text>
      <View className="flex-1 h-[1px] bg-border/60" />
    </View>
  );
}

function SwatchGroup({
  title,
  items,
  large = false,
}: {
  title: string;
  items: ColorSwatchItem[];
  large?: boolean;
}) {
  return (
    <View className="mt-7">
      <Text className="ds-section__group-label mb-3.5">{title}</Text>
      <View className="flex-row flex-wrap gap-y-5 gap-x-4">
        {items.map((item) => (
          <View
            key={item.name}
            className={cn(large ? "w-[116px]" : "w-[92px]")}
          >
            <View
              className={cn(
                large ? "w-[88px] h-[88px] rounded-[14px]" : "w-[68px] h-[68px] rounded-[12px]",
                item.bgClassName,
                item.hasBorder && "border border-border",
              )}
              style={styles.swatchShadow}
            />
            <Text className="font-poppins-medium text-[11px] leading-[15px] text-text-primary mt-2.5 tracking-[0.2px]">
              {item.name}
            </Text>
            <Text className="typo-caption mt-0.5">{item.hex}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function DesignSystemDemo() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        className="flex-1 bg-surface/60"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-[1280px] self-center flex-col lg:flex-row gap-6">
          {/* Left Column: BRAND + COLORS */}
          <View className="flex-1 gap-6">
            {/* BRAND Card */}
            <View className="ds-card" style={styles.cardShadow}>
              <SectionHeader title="BRAND" />
              <View className="flex-row items-center justify-center sm:justify-start py-6 sm:pl-6 gap-4">
                <Image
                  source={images.mascotLogo}
                  className="w-[96px] h-[96px]"
                  resizeMode="contain"
                />
                <Text className="font-poppins-semibold text-[48px] leading-[58px] text-text-primary tracking-[-0.5px]">
                  lingua
                </Text>
              </View>
            </View>

            {/* COLORS Card */}
            <View className="ds-card flex-1" style={styles.cardShadow}>
              <SectionHeader title="COLORS" />

              <SwatchGroup title="PRIMARY" items={PRIMARY_SWATCHES} large />
              <SwatchGroup title="SEMANTIC" items={SEMANTIC_SWATCHES} />
              <SwatchGroup title="NEUTRALS" items={NEUTRAL_SWATCHES} />
            </View>
          </View>

          {/* Right Column: TYPOGRAPHY */}
          <View className="flex-1">
            <View className="ds-card flex-1" style={styles.cardShadow}>
              <SectionHeader title="TYPOGRAPHY" />

              {/* Font Family Header */}
              <View className="mt-7">
                <Text className="ds-section__group-label">FONT FAMILY</Text>
                <Text className="font-poppins-semibold text-[44px] leading-[56px] text-text-primary mt-2">
                  Poppins
                </Text>
                <Text className="typo-body-sm text-text-secondary mt-2 max-w-[420px]">
                  Poppins is a modern, geometric sans-serif typeface that provides
                  excellent readability and a friendly personality.
                </Text>
              </View>

              {/* Type Scale Table */}
              <View className="mt-10 gap-7">
                {TYPOGRAPHY_ROWS.map((row) => (
                  <View
                    key={row.label}
                    className="flex-row items-center justify-between gap-2"
                  >
                    <View className="w-[116px] sm:w-[136px]">
                      <Text className={row.labelClassName}>{row.label}</Text>
                    </View>

                    <View className="flex-1 min-w-[110px]">
                      <Text className="typo-body-sm text-text-secondary">
                        {row.usage}
                      </Text>
                    </View>

                    <View className="w-[46px]">
                      <Text className="typo-body-sm text-text-secondary">
                        {row.size}
                      </Text>
                    </View>

                    <View className="w-[72px]">
                      <Text className="typo-body-sm text-text-secondary">
                        {row.weight}
                      </Text>
                    </View>

                    <View className="w-[28px] items-end">
                      <Text className="typo-body-sm text-text-secondary">
                        {row.lineHeight}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FAFBFE",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    flexGrow: 1,
  },
  cardShadow: Platform.select({
    ios: {
      shadowColor: "#0D132B",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.04,
      shadowRadius: 16,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: "0px 4px 24px rgba(13, 19, 43, 0.04)",
    },
  }),
  swatchShadow: Platform.select({
    ios: {
      shadowColor: "#0D132B",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
    },
    android: {
      elevation: 1,
    },
    default: {
      boxShadow: "0px 2px 6px rgba(13, 19, 43, 0.05)",
    },
  }),
});
