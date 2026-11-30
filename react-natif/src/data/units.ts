import type { LanguageCode, Unit } from "@/types/learning";

export const units: Unit[] = [
  {
    id: "es-unit-1",
    languageCode: "es",
    order: 1,
    title: "Basics & Greetings",
    description: "Say hello, introduce yourself, and handle polite daily exchanges.",
    level: "beginner",
    lessonIds: ["es-u1-l1", "es-u1-l2"],
  },
  {
    id: "es-unit-2",
    languageCode: "es",
    order: 2,
    title: "Daily Life & Café",
    description: "Order coffee, ask politely, and pay the bill in Spanish.",
    level: "beginner",
    lessonIds: ["es-u2-l1"],
  },
  {
    id: "fr-unit-1",
    languageCode: "fr",
    order: 1,
    title: "First Conversations",
    description: "Greet people naturally and order your favorite items at a French café.",
    level: "beginner",
    lessonIds: ["fr-u1-l1", "fr-u1-l2"],
  },
  {
    id: "ja-unit-1",
    languageCode: "ja",
    order: 1,
    title: "Essential Greetings & Dining",
    description: "Use polite Japanese greetings and order food comfortably.",
    level: "beginner",
    lessonIds: ["ja-u1-l1", "ja-u1-l2"],
  },
];

export function getUnitsByLanguage(languageCode: LanguageCode): Unit[] {
  return units
    .filter((unit) => unit.languageCode === languageCode)
    .sort((a, b) => a.order - b.order);
}
