/**
 * Poppins Font Configuration & Loading
 * Uses local Poppins font assets from assets/fonts/
 */

import * as Font from "expo-font";

import PoppinsBold from "@/assets/fonts/Poppins-Bold.ttf";
import PoppinsMedium from "@/assets/fonts/Poppins-Medium.ttf";
import PoppinsRegular from "@/assets/fonts/Poppins-Regular.ttf";
import PoppinsSemiBold from "@/assets/fonts/Poppins-SemiBold.ttf";

export const fontFamilies = {
  regular: "Poppins-Regular",
  medium: "Poppins-Medium",
  semibold: "Poppins-SemiBold",
  bold: "Poppins-Bold",
  sans: "Poppins-Regular",
} as const;

export const fontWeights = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;

export const fontAssets = {
  Poppins: PoppinsRegular,
  "Poppins-Regular": PoppinsRegular,
  "Poppins-Medium": PoppinsMedium,
  "Poppins-SemiBold": PoppinsSemiBold,
  "Poppins-Bold": PoppinsBold,
} as const;

export type FontFamily = keyof typeof fontFamilies;
export type FontWeight = keyof typeof fontWeights;

/**
 * Load all Poppins font weights asynchronously
 */
export async function loadFonts(): Promise<void> {
  await Font.loadAsync(fontAssets);
}

/**
 * NativeWind / Tailwind font family utility classes defined in global.css
 */
export const fontClasses = {
  regular: "font-poppins",
  medium: "font-poppins-medium",
  semibold: "font-poppins-semibold",
  bold: "font-poppins-bold",
} as const;

/**
 * Reusable NativeWind typography utility classes matching 01-design-system.png
 */
export const textStyles = {
  h1: "typo-h1",
  h2: "typo-h2",
  h3: "typo-h3",
  h4: "typo-h4",
  bodyLarge: "typo-body-lg",
  bodyMedium: "typo-body-md",
  bodySmall: "typo-body-sm",
  caption: "typo-caption",
} as const;
