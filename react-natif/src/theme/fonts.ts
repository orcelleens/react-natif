/**
 * Font Configuration
 * Defines the fonts used in the app and their loading configuration
 */

import * as Font from 'expo-font';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';

export const fontFamilies = {
  sans: 'Inter',
  display: 'SpaceGrotesk',
  mono: 'JetBrainsMono',
} as const;

export const fontWeights = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

export const fontConfigs = {
  Inter: {
    400: Inter_400Regular,
    500: Inter_500Medium,
    600: Inter_600SemiBold,
    700: Inter_700Bold,
  },
  SpaceGrotesk: {
    400: SpaceGrotesk_400Regular,
    500: SpaceGrotesk_500Medium,
    600: SpaceGrotesk_600SemiBold,
    700: SpaceGrotesk_700Bold,
  },
  JetBrainsMono: {
    400: JetBrainsMono_400Regular,
    500: JetBrainsMono_500Medium,
  },
} as const;

export type FontFamily = keyof typeof fontFamilies;
export type FontWeight = keyof typeof fontWeights;

/**
 * Load all fonts asynchronously
 * Call this in your app's root layout or _layout.tsx
 */
export async function loadFonts(): Promise<void> {
  await Font.loadAsync({
    // Inter - Primary sans font
    'Inter': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,

    // Space Grotesk - Display/heading font
    'SpaceGrotesk': SpaceGrotesk_400Regular,
    'SpaceGrotesk-Medium': SpaceGrotesk_500Medium,
    'SpaceGrotesk-SemiBold': SpaceGrotesk_600SemiBold,
    'SpaceGrotesk-Bold': SpaceGrotesk_700Bold,

    // JetBrains Mono - Monospace font
    'JetBrainsMono': JetBrainsMono_400Regular,
    'JetBrainsMono-Medium': JetBrainsMono_500Medium,
  });
}

/**
 * Font class names for NativeWind
 * These map to the CSS font-family values defined in global.css
 */
export const fontClasses = {
  sans: 'font-sans',
  display: 'font-display',
  mono: 'font-mono',

  // Weight classes
  thin: 'font-thin',
  extralight: 'font-extralight',
  light: 'font-light',
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
  black: 'font-black',
} as const;

/**
 * Text style combinations for common use cases
 */
export const textStyles = {
  // Headings
  h1: 'font-display text-5xl font-bold tracking-tight',
  h2: 'font-display text-4xl font-bold tracking-tight',
  h3: 'font-display text-3xl font-semibold tracking-tight',
  h4: 'font-display text-2xl font-semibold tracking-tight',
  h5: 'font-display text-xl font-semibold',
  h6: 'font-display text-lg font-semibold',

  // Body text
  'body-lg': 'font-sans text-lg leading-relaxed',
  body: 'font-sans text-base leading-relaxed',
  'body-sm': 'font-sans text-sm leading-normal',
  'body-xs': 'font-sans text-xs leading-normal',

  // UI text
  label: 'font-sans text-sm font-medium',
  caption: 'font-sans text-xs text-foreground-tertiary',
  overline: 'font-sans text-xs font-semibold uppercase tracking-wider',

  // Button text
  'btn-lg': 'font-sans text-lg font-semibold',
  btn: 'font-sans text-base font-semibold',
  'btn-sm': 'font-sans text-sm font-semibold',

  // Code
  code: 'font-mono text-sm',
  'code-lg': 'font-mono text-base',
} as const;