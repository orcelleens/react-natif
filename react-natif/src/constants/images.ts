/**
 * Centralized image imports for the Lingua app.
 * Always import images through this module rather than requiring assets directly in screens/components.
 */

import androidIconBackground from "@/assets/images/android-icon-background.png";
import androidIconForeground from "@/assets/images/android-icon-foreground.png";
import androidIconMonochrome from "@/assets/images/android-icon-monochrome.png";
import earth from "@/assets/images/earth.png";
import favicon from "@/assets/images/favicon.png";
import icon from "@/assets/images/icon.png";
import iconApple from "@/assets/images/icon-apple.png";
import iconEye from "@/assets/images/icon-eye.png";
import iconEyeOff from "@/assets/images/icon-eye-off.png";
import iconFacebook from "@/assets/images/icon-facebook.png";
import iconGoogle from "@/assets/images/icon-google.png";
import mascotAuth from "@/assets/images/mascot-auth.png";
import mascotLogo from "@/assets/images/moscot-logo.png";
import mascotWelcome from "@/assets/images/mascot-welcome.png";
import mascotWelcomeCropped from "@/assets/images/mascot-welcome-cropped.png";
import palace from "@/assets/images/palace.png";
import partialReactLogo from "@/assets/images/partial-react-logo.png";
import reactLogo from "@/assets/images/react-logo.png";
import splashIcon from "@/assets/images/splash-icon.png";
import streakFire from "@/assets/images/streak-fire.png";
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
  icon,
  iconGoogle,
  iconFacebook,
  iconApple,
  iconEye,
  iconEyeOff,
  splashIcon,
  favicon,
  androidIconBackground,
  androidIconForeground,
  androidIconMonochrome,
  reactLogo,
  partialReactLogo,
} as const;

export type ImageKey = keyof typeof images;
