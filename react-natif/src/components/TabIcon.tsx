import AppIcon from "@/components/AppIcon";
import { TABS, type TabName } from "@/constants/tabs";
import { colors } from "@/theme";

interface TabIconProps {
  name: TabName;
  active?: boolean;
  size?: number;
  color?: string;
}

/** Use the same cross-platform icon renderer as the rest of the app. */
export default function TabIcon({ name, active = false, size = 24, color }: TabIconProps) {
  const tab = TABS.find((item) => item.name === name);
  if (!tab) return null;

  return (
    <AppIcon
      ios={active ? tab.ios.active : tab.ios.default}
      material={tab.material}
      color={color ?? (active ? colors.neutrals.background : colors.neutrals.slate)}
      size={size}
    />
  );
}
