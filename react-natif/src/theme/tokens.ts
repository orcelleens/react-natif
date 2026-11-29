/**
 * Design System Tokens
 * Extracted from the design system reference image
 * These are the raw values used to generate NativeWind theme
 */

export const colors = {
  // Primary brand colors
  primary: {
    50: '#f0f4ff',
    100: '#e0eaff',
    200: '#c7d7fe',
    300: '#a5bdfd',
    400: '#8199fc',
    500: '#6345fc',   // Main primary - purple
    600: '#5338fd',
    700: '#4a30eb',
    800: '#4028c5',
    900: '#38249d',
    950: '#1f1252',
  },

  // Secondary / Accent - Orange/Amber
  accent: {
    50: '#fff8ed',
    100: '#ffefd0',
    200: '#ffdb9f',
    300: '#fdba88',
    400: '#fe7b01',
    500: '#fec103',   // Main accent - amber
    600: '#fec124',
    700: '#fe8502',
    800: '#c95a00',
    900: '#9d4200',
    950: '#522000',
  },

  // Success - Green
  success: {
    50: '#edfdf3',
    100: '#d2fad7',
    200: '#a5f5b1',
    300: '#6aea85',
    400: '#31d76a',
    500: '#1fba65',   // Main success - green
    600: '#1dbb64',
    700: '#1dbc64',
    800: '#1a964f',
    900: '#177740',
    950: '#0b3d1f',
  },

  // Error - Red
  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#fe474a',   // Main error - red
    600: '#fe4a4b',
    700: '#dc2626',
    800: '#b91c1c',
    900: '#991b1b',
    950: '#450a0a',
  },

  // Teal/Cyan accent
  teal: {
    50: '#f0fdfa',
    100: '#ccfbf1',
    200: '#99f6e4',
    300: '#5eead4',
    400: '#2dd4bf',
    500: '#40b6ac',   // Main teal
    600: '#0d9488',
    700: '#0f766e',
    800: '#115e59',
    900: '#134e4a',
    950: '#042f2e',
  },

  // Neutral grays (dark theme base)
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    950: '#0a0a0a',
  },

  // Dark surface colors (for dark mode)
  dark: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },

  // Semantic colors for dark theme
  background: {
    primary: '#0a1230',      // Main dark background
    secondary: '#0b1537',    // Secondary background
    tertiary: '#0c163a',     // Tertiary background
    card: '#0d1739',         // Card background
    elevated: '#11193c',     // Elevated surface
  },

  foreground: {
    primary: '#f8fafc',      // Primary text
    secondary: '#94a3b8',    // Secondary text
    tertiary: '#64748b',     // Tertiary text
    inverse: '#0a1230',      // Inverse text (on light backgrounds)
  },

  border: {
    light: '#1e293b',
    medium: '#334155',
    dark: '#475569',
  },

  // Brand gradient colors
  gradient: {
    from: '#6345fc',
    via: '#5338fd',
    to: '#4086fe',
  },
};

export const spacing = {
  0: '0',
  1: '0.25rem',    // 4px
  2: '0.5rem',     // 8px
  3: '0.75rem',    // 12px
  4: '1rem',       // 16px
  5: '1.25rem',    // 20px
  6: '1.5rem',     // 24px
  7: '1.75rem',    // 28px
  8: '2rem',       // 32px
  9: '2.25rem',    // 36px
  10: '2.5rem',    // 40px
  11: '2.75rem',   // 44px
  12: '3rem',      // 48px
  14: '3.5rem',    // 56px
  16: '4rem',      // 64px
  20: '5rem',      // 80px
  24: '6rem',      // 96px
  28: '7rem',      // 112px
  32: '8rem',      // 128px
};

export const borderRadius = {
  none: '0',
  xs: '0.125rem',   // 2px
  sm: '0.25rem',    // 4px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  '3xl': '1.5rem',  // 24px
  full: '9999px',
};

export const fontSize = {
  xs: ['0.75rem', { lineHeight: '1rem' }],      // 12px
  sm: ['0.875rem', { lineHeight: '1.25rem' }],  // 14px
  base: ['1rem', { lineHeight: '1.5rem' }],     // 16px
  lg: ['1.125rem', { lineHeight: '1.75rem' }],  // 18px
  xl: ['1.25rem', { lineHeight: '1.75rem' }],   // 20px
  '2xl': ['1.5rem', { lineHeight: '2rem' }],    // 24px
  '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
  '4xl': ['2.25rem', { lineHeight: '2.5rem' }], // 36px
  '5xl': ['3rem', { lineHeight: '1' }],         // 48px
  '6xl': ['3.75rem', { lineHeight: '1' }],      // 60px
  '7xl': ['4.5rem', { lineHeight: '1' }],       // 72px
  '8xl': ['6rem', { lineHeight: '1' }],         // 96px
  '9xl': ['8rem', { lineHeight: '1' }],         // 128px
};

export const fontWeight = {
  thin: '100',
  extralight: '200',
  light: '300',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
};

export const fontFamily = {
  sans: ['Inter', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'monospace'],
  display: ['Space Grotesk', 'system-ui', 'sans-serif'],
};

export const shadows = {
  xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  // Dark mode specific shadows (more subtle)
  'dark-sm': '0 1px 2px 0 rgb(0 0 0 / 0.3)',
  'dark-md': '0 4px 6px -1px rgb(0 0 0 / 0.4)',
  'dark-lg': '0 10px 15px -3px rgb(0 0 0 / 0.4)',
  'dark-xl': '0 20px 25px -5px rgb(0 0 0 / 0.5)',
};

export const zIndex = {
  0: '0',
  10: '10',
  20: '20',
  30: '30',
  40: '40',
  50: '50',
  auto: 'auto',
};

export const transitionDuration = {
  75: '75ms',
  100: '100ms',
  150: '150ms',
  200: '200ms',
  300: '300ms',
  500: '500ms',
  700: '700ms',
  1000: '1000ms',
};

export const transitionTiming = {
  linear: 'linear',
  in: 'cubic-bezier(0.4, 0, 1, 1)',
  out: 'cubic-bezier(0, 0, 0.2, 1)',
  'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
};

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

export const opacity = {
  0: '0',
  5: '0.05',
  10: '0.1',
  20: '0.2',
  25: '0.25',
  30: '0.3',
  40: '0.4',
  50: '0.5',
  60: '0.6',
  70: '0.7',
  75: '0.75',
  80: '0.8',
  90: '0.9',
  95: '0.95',
  100: '1',
};