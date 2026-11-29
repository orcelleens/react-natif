// Image imports - using require for React Native compatibility
// Note: assets live in assets/assets/images (nested folder in this repo)
const mascotLogo = require('../../assets/assets/images/moscot-logo.png');
const mascotWelcome = require('../../assets/assets/images/mascot-welcome.png');
// Trimmed version (transparent padding removed) for onboarding layout
const mascotWelcomeCropped = require('../../assets/assets/images/mascot-welcome-cropped.png');
const mascotAuth = require('../../assets/assets/images/mascot-auth.png');
const reactLogo = require('../../assets/assets/images/react-logo.png');
const partialReactLogo = require('../../assets/assets/images/partial-react-logo.png');
const splashIcon = require('../../assets/assets/images/splash-icon.png');
const icon = require('../../assets/assets/images/icon.png');
const favicon = require('../../assets/assets/images/favicon.png');
const androidIconBackground = require('../../assets/assets/images/android-icon-background.png');
const androidIconForeground = require('../../assets/assets/images/android-icon-foreground.png');
const androidIconMonochrome = require('../../assets/assets/images/android-icon-monochrome.png');
const earth = require('../../assets/assets/images/earth.png');
const palace = require('../../assets/assets/images/palace.png');
const streakFire = require('../../assets/assets/images/streak-fire.png');
const treasure = require('../../assets/assets/images/treasure.png');

export const images = {
  mascotLogo,
  mascotWelcome,
  mascotWelcomeCropped,
  mascotAuth,
  reactLogo,
  partialReactLogo,
  splashIcon,
  icon,
  favicon,
  androidIconBackground,
  androidIconForeground,
  androidIconMonochrome,
  earth,
  palace,
  streakFire,
  treasure,
};

export type ImageKey = keyof typeof images;
