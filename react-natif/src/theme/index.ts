/**
 * Design System - Main Export
 * Import everything from here: import { colors, spacing, cn, ... } from '@/theme'
 */

// Tokens
export * from './tokens';

// Fonts
export * from './fonts';

// Utilities
export { cn, createVariants, responsive, themeColor } from '@/lib/cn';

// Re-export commonly used types
export type { FontFamily, FontWeight } from './fonts';