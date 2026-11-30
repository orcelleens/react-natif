import { getLessonsByLanguage } from "@/data/lessons";
import { units } from "@/data/units";
import type { LanguageCode, Lesson, Unit } from "@/types/learning";

/**
 * Derives what the Home screen shows from the hardcoded learning content:
 * the lesson the user should continue with, and the plan for today built from it.
 */

export interface CurrentCourse {
  unit: Unit;
  lesson: Lesson;
  /** CEFR-style label of the unit, e.g. "A1" */
  levelLabel: string;
}

export type PlanItemKind = "lesson" | "conversation" | "words";

export interface PlanItem {
  id: string;
  kind: PlanItemKind;
  title: string;
  subtitle: string;
  xpReward: number;
  /** Whether the user already finished this item today */
  done: boolean;
}

export interface TodayPlan {
  items: PlanItem[];
  /** Total XP the plan awards, used for the daily goal */
  xpAvailable: number;
}

const LEVEL_LABELS: Record<Unit["level"], string> = {
  beginner: "A1",
  elementary: "A2",
  intermediate: "B1",
};

/** First lesson of the language (in curriculum order) that the user has not completed yet. */
export function getCurrentLesson(
  languageCode: LanguageCode,
  completedLessonIds: readonly string[]
): Lesson | undefined {
  // Curriculum order: unit order first, then lesson order inside the unit.
  const unitOrder = new Map(units.map((unit) => [unit.id, unit.order]));
  const languageLessons = getLessonsByLanguage(languageCode).sort((a, b) => {
    const byUnit = (unitOrder.get(a.unitId) ?? 0) - (unitOrder.get(b.unitId) ?? 0);
    return byUnit !== 0 ? byUnit : a.order - b.order;
  });
  return (
    languageLessons.find((lesson) => !completedLessonIds.includes(lesson.id)) ??
    languageLessons[languageLessons.length - 1]
  );
}

export function getCurrentCourse(
  languageCode: LanguageCode,
  completedLessonIds: readonly string[]
): CurrentCourse | undefined {
  const lesson = getCurrentLesson(languageCode, completedLessonIds);
  const unit = lesson && units.find((candidate) => candidate.id === lesson.unitId);
  if (!lesson || !unit) {
    return undefined;
  }

  return { unit, lesson, levelLabel: LEVEL_LABELS[unit.level] };
}

/**
 * Today's plan is derived from the current lesson: the lesson itself, a short AI
 * conversation about its scenario, and its new vocabulary. Items the user finished
 * today (ids tracked in the store) render as done.
 */
export function getTodayPlan(
  lesson: Lesson,
  completedPlanItemIds: readonly string[]
): TodayPlan {
  const items: PlanItem[] = [
    {
      id: lesson.id,
      kind: "lesson",
      title: "Lesson",
      subtitle: lesson.title,
      xpReward: lesson.xpReward,
      done: completedPlanItemIds.includes(lesson.id),
    },
    {
      id: `${lesson.id}-conversation`,
      kind: "conversation",
      title: "AI Conversation",
      subtitle: lesson.aiTeacher.scenario,
      xpReward: 20,
      done: completedPlanItemIds.includes(`${lesson.id}-conversation`),
    },
    {
      id: `${lesson.id}-words`,
      kind: "words",
      title: "New words",
      subtitle: `${lesson.vocabulary.length} words`,
      xpReward: 10,
      done: completedPlanItemIds.includes(`${lesson.id}-words`),
    },
  ];

  return {
    items,
    xpAvailable: items.reduce((total, item) => total + item.xpReward, 0),
  };
}
