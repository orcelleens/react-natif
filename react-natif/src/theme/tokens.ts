/**
 * Lingua Design System Tokens
 * Matches the Lingua design system specification (01-design-system.png)
 */

export const colors = {
  // Primary Brand Colors
  primary: {
    purple: "#6C4EF5",
    deepPurple: "#5B3BF6",
    blue: "#4D8BFF",
    green: "#21C16B",
    DEFAULT: "#6C4EF5",
  },

  // Home screen palette (05-home-and-tab-navigation.png)
  home: {
    indigo: "#5741EB",
    lavender: "#8C74F1",
    peach: "#FDF7EF",
    peachTrack: "#F5E3D3",
    orange: "#EF8E36",
    coral: "#ED5A54",
    sage: "#F4F9EC",
    grass: "#76C03B",
    ring: "#E1E1E6",
  },

  // Semantic Colors
  semantic: {
    success: "#21C16B",
    warning: "#FFC800",
    streak: "#FF8A00",
    error: "#FF4D4F",
    info: "#4D8BFF",
  },

  // Neutral Colors
  neutrals: {
    textPrimary: "#0D132B",
    textSecondary: "#6B7280",
    slate: "#666B88",
    placeholder: "#9CA3AF",
    border: "#E5E7EB",
    surface: "#F6F7FB",
    surfaceElevated: "#FAFBFE",
    background: "#FFFFFF",
    overlay: "rgba(13, 19, 43, 0.5)",
  },

  // Flat aliases matching Tailwind / global.css color tokens
  "lingua-purple": "#6C4EF5",
  "lingua-deep-purple": "#5B3BF6",
  "lingua-blue": "#4D8BFF",
  "lingua-green": "#21C16B",
  "lingua-slate": "#666B88",
  success: "#21C16B",
  warning: "#FFC800",
  streak: "#FF8A00",
  error: "#FF4D4F",
  info: "#4D8BFF",
  "text-primary": "#0D132B",
  "text-secondary": "#6B7280",
  border: "#E5E7EB",
  surface: "#F6F7FB",
  background: "#FFFFFF",
} as const;

export const typography = {
  h1: {
    label: "H1",
    usage: "Page / Screen Title",
    fontSize: 32,
    fontWeight: "700",
    weightName: "Bold",
    lineHeightMultiplier: 1.2,
    lineHeight: 38.4,
    fontFamily: "Poppins-Bold",
  },
  h2: {
    label: "H2",
    usage: "Section Title",
    fontSize: 24,
    fontWeight: "600",
    weightName: "SemiBold",
    lineHeightMultiplier: 1.3,
    lineHeight: 31.2,
    fontFamily: "Poppins-SemiBold",
  },
  h3: {
    label: "H3",
    usage: "Card / Module Title",
    fontSize: 20,
    fontWeight: "600",
    weightName: "SemiBold",
    lineHeightMultiplier: 1.3,
    lineHeight: 26,
    fontFamily: "Poppins-SemiBold",
  },
  h4: {
    label: "H4",
    usage: "Subheading",
    fontSize: 16,
    fontWeight: "500",
    weightName: "Medium",
    lineHeightMultiplier: 1.4,
    lineHeight: 22.4,
    fontFamily: "Poppins-Medium",
  },
  bodyLarge: {
    label: "Body Large",
    usage: "Important content",
    fontSize: 16,
    fontWeight: "400",
    weightName: "Regular",
    lineHeightMultiplier: 1.6,
    lineHeight: 25.6,
    fontFamily: "Poppins-Regular",
  },
  bodyMedium: {
    label: "Body Medium",
    usage: "Body text",
    fontSize: 14,
    fontWeight: "400",
    weightName: "Regular",
    lineHeightMultiplier: 1.6,
    lineHeight: 22.4,
    fontFamily: "Poppins-Regular",
  },
  bodySmall: {
    label: "Body Small",
    usage: "Supporting text",
    fontSize: 13,
    fontWeight: "400",
    weightName: "Regular",
    lineHeightMultiplier: 1.6,
    lineHeight: 20.8,
    fontFamily: "Poppins-Regular",
  },
  caption: {
    label: "Caption",
    usage: "Labels, meta text",
    fontSize: 11,
    fontWeight: "400",
    weightName: "Regular",
    lineHeightMultiplier: 1.4,
    lineHeight: 15.4,
    fontFamily: "Poppins-Regular",
  },
} as const;

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const borderRadius = {
  none: 0,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  full: 9999,
} as const;

export const radius = borderRadius;

export const shadows = {
  card: "0 2px 8px rgba(13, 19, 43, 0.04)",
  selectedCard: "0 4px 14px rgba(108, 78, 245, 0.14)",
  raised: "0 4px 12px rgba(13, 19, 43, 0.08)",
  /** Floating elements such as the bottom tab bar: a tight edge shadow plus a soft drop */
  floating: "0 1px 2px rgba(13, 19, 43, 0.04), 0 8px 24px rgba(13, 19, 43, 0.08)",
  primary: "0 6px 16px rgba(108, 78, 245, 0.28)",
  overlay: "0 12px 32px rgba(13, 19, 43, 0.18)",
} as const;

export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
} as const;

export type TypographyKey = keyof typeof typography;
export type PrimaryColorKey = keyof typeof colors.primary;
export type SemanticColorKey = keyof typeof colors.semantic;
export type NeutralColorKey = keyof typeof colors.neutrals;
