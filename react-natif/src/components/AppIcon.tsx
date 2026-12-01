import { SymbolView, type SFSymbol } from "expo-symbols";
import { Image, Platform } from "react-native";

import { materialIcons, type MaterialIconName } from "@/constants/images";

interface AppIconProps {
  ios: SFSymbol;
  material: MaterialIconName;
  size?: number;
  color?: string;
}

/** Native SF Symbols on iOS; bundled Material icons elsewhere, without font loading. */
export default function AppIcon({ ios, material, size = 24, color = "#0D132B" }: AppIconProps) {
  if (Platform.OS !== "ios") {
    return (
      <Image
        source={materialIcons[material]}
        style={{ width: size, height: size, tintColor: color }}
        resizeMode="contain"
        accessible={false}
      />
    );
  }

  return <SymbolView name={ios} size={size} tintColor={color} weight="medium" resizeMode="scaleAspectFit" />;
}
