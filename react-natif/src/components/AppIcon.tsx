import { SymbolView, type AndroidSymbol, type SFSymbol } from "expo-symbols";

interface AppIconProps {
  /** SF Symbol name for iOS (e.g. "bell.fill") */
  ios: SFSymbol;
  /** Material Symbol name for Android and web (e.g. "notifications") */
  material: AndroidSymbol;
  size?: number;
  color?: string;
}

/**
 * Small icon helper around expo-symbols so screens can render a single icon with
 * platform-appropriate names without repeating the SymbolView prop shape.
 * Icons are outline-style by default on Android/web; pass a filled SF Symbol for iOS.
 */
export default function AppIcon({ ios, material, size = 24, color = "#0D132B" }: AppIconProps) {
  return (
    <SymbolView
      name={{ ios, android: material, web: material }}
      size={size}
      tintColor={color}
      weight="medium"
      resizeMode="scaleAspectFit"
    />
  );
}
