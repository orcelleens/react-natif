import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

import type { LanguageCode } from "@/types/learning";

const LEARNING_STORAGE_KEY = "learning-storage";

/** XP a learner aims for per day (05-home-and-tab-navigation.png shows "15 / 20 XP"). */
export const DAILY_GOAL_XP = 20;

const ssrSafeAsyncStorage: StateStorage = {
  getItem: async (name: string) => {
    if (Platform.OS === "web" && typeof window === "undefined") {
      return null;
    }
    return AsyncStorage.getItem(name);
  },
  setItem: async (name: string, value: string) => {
    if (Platform.OS === "web" && typeof window === "undefined") {
      return;
    }
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string) => {
    if (Platform.OS === "web" && typeof window === "undefined") {
      return;
    }
    await AsyncStorage.removeItem(name);
  },
};

interface LearningState {
  selectedLanguage: LanguageCode | null;
  languageOwnerId: string | null;
  hasHydrated: boolean;
  /** Lessons the user finished, across all languages */
  completedLessonIds: string[];
  /** Most recently opened lesson per language. */
  activeLessonIds: Partial<Record<LanguageCode, string>>;
  setActiveLesson: (language: LanguageCode, lessonId: string) => void;
  /** Ids of today's plan items (see `data/plan.ts`) the user finished */
  completedPlanItemIds: string[];
  /** XP earned today, reset by the app when a new day starts */
  xpToday: number;
  /** Consecutive days with at least one finished plan item */
  streakDays: number;
  setSelectedLanguage: (language: LanguageCode, ownerId?: string | null) => void;
  clearSelectedLanguage: () => Promise<void>;
  setHasHydrated: (hydrated: boolean) => void;
  /** Marks a plan item as done and awards its XP once */
  completePlanItem: (item: { id: string; xpReward: number; lessonId?: string }) => void;
}

/** Initial progress. Seeded so the Home screen demonstrates a learner mid-streak;
 *  lesson completion (a later prompt) will own these values. */
const INITIAL_PROGRESS = {
  completedLessonIds: [] as string[],
  completedPlanItemIds: [] as string[],
  xpToday: 15,
  streakDays: 12,
};

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      selectedLanguage: null,
      languageOwnerId: null,
      hasHydrated: false,
      ...INITIAL_PROGRESS,
      activeLessonIds: {},
      setActiveLesson: (language, lessonId) =>
        set((state) => ({ activeLessonIds: { ...state.activeLessonIds, [language]: lessonId } })),
      setSelectedLanguage: (language: LanguageCode, ownerId = null) =>
        set({
          selectedLanguage: language,
          languageOwnerId: ownerId,
        }),
      clearSelectedLanguage: async () => {
        set({ selectedLanguage: null, languageOwnerId: null });
        if (Platform.OS !== "web" || typeof window !== "undefined") {
          await AsyncStorage.removeItem(LEARNING_STORAGE_KEY);
        }
      },
      setHasHydrated: (hydrated: boolean) => set({ hasHydrated: hydrated }),
      completePlanItem: ({ id, xpReward, lessonId }) =>
        set((state) => {
          if (state.completedPlanItemIds.includes(id)) {
            return state;
          }
          return {
            completedPlanItemIds: [...state.completedPlanItemIds, id],
            xpToday: state.xpToday + xpReward,
            streakDays: Math.max(state.streakDays, 1),
            completedLessonIds: lessonId
              ? [...state.completedLessonIds, lessonId]
              : state.completedLessonIds,
          };
        }),
    }),
    {
      name: LEARNING_STORAGE_KEY,
      storage: createJSONStorage(() => ssrSafeAsyncStorage),
      partialize: (state) => ({
        selectedLanguage: state.selectedLanguage,
        languageOwnerId: state.languageOwnerId,
        completedLessonIds: state.completedLessonIds,
        activeLessonIds: state.activeLessonIds,
        completedPlanItemIds: state.completedPlanItemIds,
        xpToday: state.xpToday,
        streakDays: state.streakDays,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        } else {
          useLearningStore.setState({ hasHydrated: true });
        }
      },
    }
  )
);

export function hasSelectedLanguageForUser(
  selectedLanguage: LanguageCode | null,
  languageOwnerId: string | null,
  userId?: string | null
): selectedLanguage is LanguageCode {
  if (!selectedLanguage) {
    return false;
  }
  if (userId && languageOwnerId && languageOwnerId !== userId) {
    return false;
  }
  return true;
}
