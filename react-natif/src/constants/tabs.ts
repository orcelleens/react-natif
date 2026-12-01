import type { SFSymbol } from "expo-symbols";

import type { MaterialIconName } from "@/constants/images";

/**
 * Route names of the bottom tabs. They map 1:1 to the files in `src/app/(tabs)/`.
 */
export type TabName = "index" | "learn" | "ai-teacher" | "chat" | "profile";

export interface TabItem {
  /** Route segment inside `src/app/(tabs)/` */
  name: TabName;
  /** Label shown under the icon while the tab is inactive */
  label: string;
  /** SF Symbols rendered on iOS: outline while inactive, filled while selected */
  ios: {
    default: SFSymbol;
    active: SFSymbol;
  };
  /** Material Symbol rendered on Android and web */
  material: MaterialIconName;
}

export const TABS: readonly TabItem[] = [
  {
    name: "index",
    label: "Home",
    ios: { default: "house", active: "house.fill" },
    material: "home",
  },
  {
    name: "learn",
    label: "Learn",
    ios: { default: "book.pages", active: "book.pages.fill" },
    material: "menu_book",
  },
  {
    name: "ai-teacher",
    label: "AI Teacher",
    ios: { default: "sparkles", active: "sparkles" },
    material: "smart_toy",
  },
  {
    name: "chat",
    label: "Chat",
    ios: { default: "bubble.left", active: "bubble.left.fill" },
    material: "chat_bubble_outline",
  },
  {
    name: "profile",
    label: "Profile",
    ios: { default: "person", active: "person.fill" },
    material: "person_outline",
  },
];

/** Gap between the floating tab bar and the bottom safe area */
export const TAB_BAR_BOTTOM_MARGIN = 8;
/** Diameter of the active indicator circle; also the size of every tab's icon slot */
export const TAB_BAR_INDICATOR_SIZE = 44;
