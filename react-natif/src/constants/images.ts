/**
 * Centralized image imports for the Lingua app.
 * Always import images through this module rather than requiring assets directly in screens/components.
 */

import type { ImageSourcePropType } from "react-native";

import type { LanguageCode } from "@/types/learning";
import androidIconBackground from "@/assets/images/android-icon-background.png";
import androidIconForeground from "@/assets/images/android-icon-foreground.png";
import androidIconMonochrome from "@/assets/images/android-icon-monochrome.png";
import earth from "@/assets/images/earth.png";
import favicon from "@/assets/images/favicon.png";
import flagDe from "@/assets/images/flag-de.png";
import flagEs from "@/assets/images/flag-es.png";
import flagFr from "@/assets/images/flag-fr.png";
import flagJa from "@/assets/images/flag-ja.png";
import flagKo from "@/assets/images/flag-ko.png";
import flagZh from "@/assets/images/flag-zh.png";
import icon from "@/assets/images/icon.png";
import iconApple from "@/assets/images/icon-apple.png";
import iconEye from "@/assets/images/icon-eye.png";
import iconEyeOff from "@/assets/images/icon-eye-off.png";
import iconFacebook from "@/assets/images/icon-facebook.png";
import iconGoogle from "@/assets/images/icon-google.png";
import iconSearch from "@/assets/images/icon-search.png";
import mascotAuth from "@/assets/images/mascot-auth.png";
import mascotLogo from "@/assets/images/moscot-logo.png";
import mascotWelcome from "@/assets/images/mascot-welcome.png";
import mascotWelcomeCropped from "@/assets/images/mascot-welcome-cropped.png";
import palace from "@/assets/images/palace.png";
import partialReactLogo from "@/assets/images/partial-react-logo.png";
import reactLogo from "@/assets/images/react-logo.png";
import splashIcon from "@/assets/images/splash-icon.png";
import streakFire from "@/assets/images/streak-fire.png";
import teacherPortrait from "@/assets/images/teacher-portrait.png";
import treasure from "@/assets/images/treasure.png";

export const images = {
  mascotLogo,
  mascotWelcome,
  mascotWelcomeCropped,
  mascotAuth,
  earth,
  palace,
  streakFire,
  treasure,
  /** Portrait of the AI teacher shown in the Home "Next up" card */
  teacherPortrait,
  icon,
  iconGoogle,
  iconFacebook,
  iconApple,
  iconEye,
  iconEyeOff,
  iconSearch,
  flagEs,
  flagFr,
  flagJa,
  flagKo,
  flagDe,
  flagZh,
  splashIcon,
  favicon,
  androidIconBackground,
  androidIconForeground,
  androidIconMonochrome,
  reactLogo,
  partialReactLogo,
} as const;

export const flagImages: Record<LanguageCode, ImageSourcePropType> = {
  es: flagEs,
  fr: flagFr,
  ja: flagJa,
  ko: flagKo,
  de: flagDe,
  zh: flagZh,
};

export type ImageKey = keyof typeof images;
