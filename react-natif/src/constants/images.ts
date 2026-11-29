// Image imports - using require for React Native compatibility
const expoLogo = require('@/assets/images/expo-logo.png');
const expoBadge = require('@/assets/images/expo-badge.png');
const expoBadgeWhite = require('@/assets/images/expo-badge-white.png');
const logoGlow = require('@/assets/images/logo-glow.png');
const reactLogo = require('@/assets/images/react-logo.png');
const reactLogo2x = require('@/assets/images/react-logo@2x.png');
const reactLogo3x = require('@/assets/images/react-logo@3x.png');
const tutorialWeb = require('@/assets/images/tutorial-web.png');
const splashIcon = require('@/assets/images/splash-icon.png');
const icon = require('@/assets/images/icon.png');
const favicon = require('@/assets/images/favicon.png');
const androidIconBackground = require('@/assets/images/android-icon-background.png');
const androidIconForeground = require('@/assets/images/android-icon-foreground.png');
const androidIconMonochrome = require('@/assets/images/android-icon-monochrome.png');
const homeIcon = require('@/assets/images/tabIcons/home.png');
const homeIcon2x = require('@/assets/images/tabIcons/home@2x.png');
const homeIcon3x = require('@/assets/images/tabIcons/home@3x.png');
const exploreIcon = require('@/assets/images/tabIcons/explore.png');
const exploreIcon2x = require('@/assets/images/tabIcons/explore@2x.png');
const exploreIcon3x = require('@/assets/images/tabIcons/explore@3x.png');

export const images = {
  expoLogo,
  expoBadge,
  expoBadgeWhite,
  logoGlow,
  reactLogo,
  reactLogo2x,
  reactLogo3x,
  tutorialWeb,
  splashIcon,
  icon,
  favicon,
  androidIconBackground,
  androidIconForeground,
  androidIconMonochrome,
  homeIcon,
  homeIcon2x,
  homeIcon3x,
  exploreIcon,
  exploreIcon2x,
  exploreIcon3x,
};

export type ImageKey = keyof typeof images;