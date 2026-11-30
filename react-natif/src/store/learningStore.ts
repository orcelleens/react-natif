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
  setSelectedLanguage: (language: LanguageCode, ownerId?: string | null) => void;
  clearSelectedLanguage: () => Promise<void>;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      selectedLanguage: null,
      languageOwnerId: null,
      hasHydrated: false,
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
    }),
    {
      name: LEARNING_STORAGE_KEY,
      storage: createJSONStorage(() => ssrSafeAsyncStorage),
      partialize: (state) => ({
        selectedLanguage: state.selectedLanguage,
        languageOwnerId: state.languageOwnerId,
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
