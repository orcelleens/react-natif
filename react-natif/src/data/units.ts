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
    title: "Everyday Spanish",
    description: "Order at a café, ask for directions, and shop in Spanish.",
    level: "beginner",
    lessonIds: ["es-u2-l1", "es-u2-l2", "es-u2-l3"],
  },
  {
    id: "fr-unit-1",
    languageCode: "fr",
    order: 1,
    title: "Everyday French",
    description: "Practise greetings, cafés, daily life, directions and shopping.",
    level: "beginner",
    lessonIds: ["fr-u1-l1", "fr-u1-l2", "fr-u1-l3", "fr-u1-l4", "fr-u1-l5"],
  },
  {
    id: "ja-unit-1",
    languageCode: "ja",
    order: 1,
    title: "Everyday Japanese",
    description: "Practise greetings, dining, daily life, directions and shopping.",
    level: "beginner",
    lessonIds: ["ja-u1-l1", "ja-u1-l2", "ja-u1-l3", "ja-u1-l4", "ja-u1-l5"],
  },
  ...(["ko", "de", "zh"] as const).map((code): Unit => ({
    id: `${code}-unit-1`, languageCode: code, order: 1,
    title: "Everyday Essentials",
    description: "Practise introductions, cafés, directions and shopping.",
    level: "beginner",
    lessonIds: Array.from({ length: 5 }, (_, index) => `${code}-u1-l${index + 1}`),
  })),
];

export function getUnitsByLanguage(languageCode: LanguageCode): Unit[] {
  return units
    .filter((unit) => unit.languageCode === languageCode)
    .sort((a, b) => a.order - b.order);
}
