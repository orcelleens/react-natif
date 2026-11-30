import { Pressable, StyleSheet, Text, View } from "react-native";

import AppIcon from "@/components/AppIcon";
import type { PlanItem, PlanItemKind } from "@/data/plan";
import { colors } from "@/theme";

interface PlanListProps {
  items: readonly PlanItem[];
  /** Marks the item as done for today; tapping a finished item does nothing. */
  onComplete: (item: PlanItem) => void;
}

/** Icon tile look per plan item kind: purple book, purple headphones, coral word card. */
const KIND_STYLES: Record<
  PlanItemKind,
  { background: string; ios: "book.fill" | "headphones" | "text.book.closed.fill"; material: "menu_book" | "headphones" | "translate" }
> = {
  lesson: { background: colors.primary.purple, ios: "book.fill", material: "menu_book" },
  conversation: { background: colors.primary.purple, ios: "headphones", material: "headphones" },
  words: { background: colors.home.coral, ios: "text.book.closed.fill", material: "translate" },
};

/**
 * "Today's plan" list: icon tile, title, subtitle and a check/ring on the right.
 * Rows are tappable so learners can tick items off (awards XP through the store).
 */
export default function PlanList({ items, onComplete }: PlanListProps) {
  return (
    <View className="mt-2">
      {items.map((item) => (
        <PlanRow key={item.id} item={item} onComplete={onComplete} />
      ))}
    </View>
  );
}

function PlanRow({ item, onComplete }: { item: PlanItem; onComplete: (item: PlanItem) => void }) {
  const kind = KIND_STYLES[item.kind];

  return (
    <Pressable
      onPress={() => !item.done && onComplete(item)}
      disabled={item.done}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}: ${item.subtitle}${item.done ? ", done" : ""}`}
      accessibilityState={{ disabled: item.done, selected: item.done }}
      className="plan-item"
      style={({ pressed }) => (pressed ? styles.rowPressed : undefined)}
    >
      <View className="plan-item__icon" style={{ backgroundColor: kind.background }}>
        <AppIcon ios={kind.ios} material={kind.material} size={20} color="#FFFFFF" />
      </View>

      <View className="plan-item__body">
        <Text className="plan-item__title">{item.title}</Text>
        <Text className="plan-item__subtitle" numberOfLines={1}>
          {item.subtitle}
        </Text>
      </View>

      {item.done ? (
        <View className="plan-item__check">
          <AppIcon ios="checkmark" material="check" size={13} color="#FFFFFF" />
        </View>
      ) : (
        <View className="plan-item__ring" />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rowPressed: {
    opacity: 0.7,
  },
});
