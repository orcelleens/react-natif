import { SymbolView } from "expo-symbols";

import { TABS, type TabName } from "@/constants/tabs";
import { colors } from "@/theme";

interface TabIconProps {
  /** Route name of the tab, see `constants/tabs.ts` */
  name: TabName;
  /** Selected look: filled SF Symbol on iOS, white tint */
  active?: boolean;
  size?: number;
  /** Overrides the default tint (slate when inactive, white when active) */
  color?: string;
}

/**
 * Tab bar icon: SF Symbol on iOS, Material Symbol on Android and web.
 */
export default function TabIcon({
  name,
  active = false,
  size = 24,
  color,
}: TabIconProps) {
  const tab = TABS.find((item) => item.name === name);

  if (!tab) {
    return null;
  }

  return (
    <SymbolView
      name={{
        ios: active ? tab.ios.active : tab.ios.default,
        android: tab.material,
        web: tab.material,
      }}
      tintColor={color ?? (active ? colors.neutrals.background : colors.neutrals.slate)}
      size={size}
      weight="medium"
      resizeMode="scaleAspectFit"
    />
  );
}
