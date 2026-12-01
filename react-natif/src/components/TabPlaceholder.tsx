import type { ReactNode } from "react";
import { Text, View } from "react-native";

import TabIcon from "@/components/TabIcon";
import { TABS, type TabName } from "@/constants/tabs";
import { colors } from "@/theme";

interface TabPlaceholderProps {
  /** Route name of the tab, see `constants/tabs.ts`; also provides the title and icon */
  tab: TabName;
  description: string;
  children?: ReactNode;
}

/**
 * Friendly empty state shown by a tab screen until its real UI exists:
 * the tab icon in a soft circle, the tab title and a short description.
 */
export default function TabPlaceholder({ tab, description, children }: TabPlaceholderProps) {
  const label = TABS.find((item) => item.name === tab)?.label ?? tab;

  return (
    <View className="app-shell items-center justify-center px-6 pb-28">
      <View className="h-16 w-16 items-center justify-center rounded-full bg-lingua-purple/10">
        <TabIcon name={tab} size={28} color={colors.primary.purple} />
      </View>
      <Text className="typo-h2 mt-5">{label}</Text>
      <Text className="typo-body-md mt-2 text-center text-lingua-muted">
        {description}
      </Text>
      {children}
    </View>
  );
}
