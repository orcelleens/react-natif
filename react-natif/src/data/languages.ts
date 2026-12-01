import type { Language, LanguageCode } from "@/types/learning";

export const languages: Language[] = [
  {
    id: "lang-es",
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    flagEmoji: "🇪🇸",
    learnersCount: "28.4M learners",
    greeting: "¡Hola!",
    isPopular: true,
  },
  {
    id: "lang-fr",
    code: "fr",
    name: "French",
    nativeName: "Français",
    flagEmoji: "🇫🇷",
    learnersCount: "19.4M learners",
    greeting: "Bonjour !",
    isPopular: true,
  },
  {
    id: "lang-ja",
    code: "ja",
    name: "Japanese",
    nativeName: "日本語",
    flagEmoji: "🇯🇵",
    learnersCount: "12.7M learners",
    greeting: "こんにちは！",
    isPopular: true,
  },
  {
    id: "lang-ko",
    code: "ko",
    name: "Korean",
    nativeName: "한국어",
    flagEmoji: "🇰🇷",
    learnersCount: "9.3M learners",
    greeting: "안녕하세요!",
    isPopular: true,
  },
  {
    id: "lang-de",
    code: "de",
    name: "German",
    nativeName: "Deutsch",
    flagEmoji: "🇩🇪",
    learnersCount: "8.1M learners",
    greeting: "Hallo!",
    isPopular: true,
  },
  {
    id: "lang-zh",
    code: "zh",
    name: "Chinese",
    nativeName: "中文",
    flagEmoji: "🇨🇳",
    learnersCount: "7.4M learners",
    greeting: "你好！",
    isPopular: true,
  },
];

export function getLanguageByCode(code: LanguageCode): Language | undefined {
  return languages.find((language) => language.code === code);
}
