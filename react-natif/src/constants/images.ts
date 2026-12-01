/**
 * Centralized image imports for the Lingua app.
 * Always import images through this module rather than requiring assets directly in screens/components.
 */

import type { ImageSourcePropType } from "react-native";

import type { LanguageCode } from "@/types/learning";
import androidIconBackground from "@/assets/images/android-icon-background.png";
import androidIconForeground from "@/assets/images/android-icon-foreground.png";
import androidIconMonochrome from "@/assets/images/android-icon-monochrome.png";
import audioTeacherScene from "@/assets/images/audio-teacher-scene.jpg";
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
  audioTeacherScene,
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

/** Topic-specific Unsplash placeholders until lesson illustrations are supplied. */
export function getLessonImage(title: string): ImageSourcePropType {
  const topic = title.toLowerCase();
  let photo = "photo-1529156069898-49953e39b3ac"; // conversations and introductions
  if (topic.includes("café") || topic.includes("food") || topic.includes("drink")) {
    photo = "photo-1501339847302-ac426a4a7cbb";
  } else if (topic.includes("travel") || topic.includes("direction")) {
    photo = "photo-1488646953014-85cb44e25828";
  } else if (topic.includes("shopping")) {
    photo = "photo-1441986300917-64674bd600d8";
  } else if (topic.includes("daily")) {
    photo = "photo-1490730141103-6cac27aaab94";
  }
  return { uri: `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1100&q=80` };
}

/** Bundled Material Symbols used on Android and web, independent of font loading. */
export const materialIcons = {
  home: require("../../assets/icons/home.png"),
  menu_book: require("../../assets/icons/menu_book.png"),
  smart_toy: require("../../assets/icons/smart_toy.png"),
  chat_bubble_outline: require("../../assets/icons/chat_bubble_outline.png"),
  person_outline: require("../../assets/icons/person_outline.png"),
  local_fire_department: require("../../assets/icons/local_fire_department.png"),
  notifications: require("../../assets/icons/notifications.png"),
  videocam: require("../../assets/icons/videocam.png"),
  headphones: require("../../assets/icons/headphones.png"),
  translate: require("../../assets/icons/translate.png"),
  check: require("../../assets/icons/check.png"),
  arrow_back_ios: require("../../assets/icons/arrow_back_ios.png"),
  mic: require("../../assets/icons/mic.png"),
  mic_off: require("../../assets/icons/mic_off.png"),
  subtitles: require("../../assets/icons/subtitles.png"),
  call_end: require("../../assets/icons/call_end.png"),
  close: require("../../assets/icons/close.png"),
  bookmark_border: require("../../assets/icons/bookmark_border.png"),
  auto_awesome: require("../../assets/icons/auto_awesome.png"),
  chevron_right: require("../../assets/icons/chevron_right.png"),
} as const satisfies Record<string, ImageSourcePropType>;

export type MaterialIconName = keyof typeof materialIcons;
