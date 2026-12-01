export type LanguageCode = "es" | "fr" | "ja" | "ko" | "de" | "zh";

export type DifficultyLevel = "beginner" | "elementary" | "intermediate";

export type ActivityType =
  | "vocabulary"
  | "listen"
  | "speak"
  | "roleplay"
  | "quiz";

export interface Language {
  id: string;
  code: LanguageCode;
  name: string;
  nativeName: string;
  flagEmoji: string;
  learnersCount: string;
  greeting: string;
  isPopular: boolean;
}

export interface VocabularyItem {
  id: string;
  word: string;
  translation: string;
  pronunciation?: string;
  partOfSpeech?: string;
  exampleSentence: string;
  exampleTranslation: string;
}

export interface PhraseItem {
  id: string;
  text: string;
  translation: string;
  pronunciation?: string;
  context?: string;
}

export interface LessonGoal {
  id: string;
  description: string;
  targetPhrasesCount: number;
}

export interface LessonActivity {
  id: string;
  type: ActivityType;
  title: string;
  instruction: string;
  prompt: string;
  expectedResponse?: string;
  options?: string[];
  xpReward: number;
}

export interface AITeacherPrompt {
  personaName: string;
  role: string;
  scenario: string;
  systemPrompt: string;
  openingLine: string;
  openingTranslation: string;
  coachingTips: string[];
  targetVocabulary: string[];
}

export interface Unit {
  id: string;
  languageCode: LanguageCode;
  order: number;
  title: string;
  description: string;
  level: DifficultyLevel;
  lessonIds: string[];
}

export interface Lesson {
  id: string;
  unitId: string;
  languageCode: LanguageCode;
  order: number;
  title: string;
  subtitle: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  xpReward: number;
  goals: LessonGoal[];
  vocabulary: VocabularyItem[];
  phrases: PhraseItem[];
  activities: LessonActivity[];
  aiTeacher: AITeacherPrompt;
}
