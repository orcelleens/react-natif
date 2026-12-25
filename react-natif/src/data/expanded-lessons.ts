import { getLanguageByCode } from "@/data/languages";
import type { LanguageCode, Lesson } from "@/types/learning";

/** Additional beginner lessons for the existing Spanish, French and Japanese units. */
type PhraseSeed = {
  text: string;
  translation: string;
  pronunciation: string;
  context: string;
};

type LessonSeed = {
  id: string;
  unitId: string;
  languageCode: LanguageCode;
  order: number;
  title: string;
  subtitle: string;
  goal: string;
  tutor: string;
  role: string;
  scenario: string;
  openingLine: string;
  openingTranslation: string;
  phrases: [PhraseSeed, PhraseSeed];
  coachingTips: [string, string];
};

type TeacherBriefInput = {
  tutor: string;
  languageName: string;
  title: string;
  goal: string;
  scenario: string;
  items: string[];
};

/** The per-lesson brief the Vision Agent reads: warm, lesson-only, and one small step at a time. */
function teacherBrief({ tutor, languageName, title, goal, scenario, items }: TeacherBriefInput) {
  return `You are ${tutor}, a warm, upbeat ${languageName} teacher on a live voice call with a beginner. Scenario: ${scenario}. Lesson: ${title}. Goal: ${goal}. Teach only these, one at a time and in this order: ${items.join(", ")}. For each new ${languageName} word or phrase, say it slowly, give its meaning, use it in one tiny example, then ask the student to repeat it. Listen to the answer: cheer a good try, fix one small thing gently, then ask them to try again, or move on once they've got it. Speak mostly in the language you use to talk to the student, in one or two short, natural sentences with contractions. Stay strictly inside this lesson: no other topics and no other languages.`;
}

const lessonSeeds: LessonSeed[] = [
  {
    id: "es-u2-l2", unitId: "es-unit-2", languageCode: "es", order: 2,
    title: "Travel & Directions", subtitle: "Ask for directions around town",
    goal: "Ask where a place is and follow a simple direction",
    tutor: "Sofia", role: "Friendly Spanish Tutor", scenario: "Finding the station in a Spanish-speaking city",
    openingLine: "¿Buscas la estación?", openingTranslation: "Are you looking for the station?",
    phrases: [
      { text: "¿Dónde está la estación?", translation: "Where is the station?", pronunciation: "DOHN-deh ehs-TAH lah ehs-tah-SYOHN", context: "Asking for the station" },
      { text: "Sigue recto, por favor.", translation: "Go straight, please.", pronunciation: "SEE-geh REHK-toh pohr fah-VOHR", context: "Giving a simple direction" },
    ],
    coachingTips: ["Use ¿Dónde está...? to ask where a place is.", "Listen for recto when someone tells you to go straight."],
  },
  {
    id: "es-u2-l3", unitId: "es-unit-2", languageCode: "es", order: 3,
    title: "Shopping", subtitle: "Ask about prices at a shop",
    goal: "Ask a price and politely request an item",
    tutor: "Sofia", role: "Friendly Spanish Tutor", scenario: "Buying fruit at a neighborhood market",
    openingLine: "¡Hola! ¿Qué necesitas?", openingTranslation: "Hello! What do you need?",
    phrases: [
      { text: "¿Cuánto cuesta?", translation: "How much does it cost?", pronunciation: "KWAHN-toh KWEHS-tah", context: "Asking the price" },
      { text: "Una manzana, por favor.", translation: "An apple, please.", pronunciation: "OO-nah mahn-SAH-nah pohr fah-VOHR", context: "Requesting an apple" },
    ],
    coachingTips: ["Use ¿Cuánto cuesta? to ask the price of one item.", "Add por favor to make a request polite."],
  },
  {
    id: "fr-u1-l3", unitId: "fr-unit-1", languageCode: "fr", order: 3,
    title: "Daily Life", subtitle: "Ask how someone is doing",
    goal: "Ask how someone is and respond politely",
    tutor: "Camille", role: "Friendly French Tutor", scenario: "Checking in with a friend in the morning",
    openingLine: "Bonjour ! Comment ça va ?", openingTranslation: "Hello! How are you?",
    phrases: [
      { text: "Comment ça va ?", translation: "How are you?", pronunciation: "koh-mahn sah vah", context: "Asking how someone is" },
      { text: "Ça va bien, merci.", translation: "I'm well, thank you.", pronunciation: "sah vah byan mehr-see", context: "Replying politely" },
    ],
    coachingTips: ["Ça va works as both a question and an answer.", "Add merci to thank the person for asking."],
  },
  {
    id: "fr-u1-l4", unitId: "fr-unit-1", languageCode: "fr", order: 4,
    title: "Travel & Directions", subtitle: "Find your way to the station",
    goal: "Ask where the station is and understand a simple direction",
    tutor: "Camille", role: "Friendly French Tutor", scenario: "Finding the train station in a French city",
    openingLine: "Vous cherchez la gare ?", openingTranslation: "Are you looking for the station?",
    phrases: [
      { text: "Où est la gare ?", translation: "Where is the station?", pronunciation: "oo eh lah gahr", context: "Asking for the station" },
      { text: "Tout droit, s'il vous plaît.", translation: "Straight ahead, please.", pronunciation: "too drwah seel voo pleh", context: "Giving a direction" },
    ],
    coachingTips: ["Où est...? means 'Where is...?'.", "Tout droit means straight ahead."],
  },
  {
    id: "fr-u1-l5", unitId: "fr-unit-1", languageCode: "fr", order: 5,
    title: "Shopping", subtitle: "Ask a price and make a purchase",
    goal: "Ask how much an item costs and request it politely",
    tutor: "Camille", role: "Friendly French Tutor", scenario: "Buying an apple at a French market",
    openingLine: "Bonjour ! Vous désirez ?", openingTranslation: "Hello! What would you like?",
    phrases: [
      { text: "Combien ça coûte ?", translation: "How much does it cost?", pronunciation: "kohm-byan sah koot", context: "Asking the price" },
      { text: "Une pomme, s'il vous plaît.", translation: "An apple, please.", pronunciation: "oon pom seel voo pleh", context: "Requesting an apple" },
    ],
    coachingTips: ["Combien asks about an amount or price.", "S'il vous plaît makes your request polite."],
  },
  {
    id: "ja-u1-l3", unitId: "ja-unit-1", languageCode: "ja", order: 3,
    title: "Daily Life", subtitle: "Ask how someone is doing",
    goal: "Ask how someone is and say you are well",
    tutor: "Kenji", role: "Patient Japanese Tutor", scenario: "Checking in with a friend in the morning",
    openingLine: "こんにちは！お元気ですか。", openingTranslation: "Hello! How are you?",
    phrases: [
      { text: "お元気ですか。", translation: "How are you?", pronunciation: "o-gen-ki de-su ka", context: "Asking how someone is" },
      { text: "元気です。", translation: "I'm well.", pronunciation: "gen-ki de-su", context: "Saying you are well" },
    ],
    coachingTips: ["The final か turns a sentence into a question.", "元気 describes feeling well or energetic."],
  },
  {
    id: "ja-u1-l4", unitId: "ja-unit-1", languageCode: "ja", order: 4,
    title: "Travel & Directions", subtitle: "Ask where the station is",
    goal: "Ask where the station is and understand a simple direction",
    tutor: "Kenji", role: "Patient Japanese Tutor", scenario: "Finding a train station in Japan",
    openingLine: "駅を探していますか。", openingTranslation: "Are you looking for the station?",
    phrases: [
      { text: "駅はどこですか。", translation: "Where is the station?", pronunciation: "e-ki wa do-ko de-su ka", context: "Asking for the station" },
      { text: "まっすぐです。", translation: "It's straight ahead.", pronunciation: "mas-su-gu de-su", context: "Giving a simple direction" },
    ],
    coachingTips: ["駅 (えき) means station.", "Listen for まっすぐ when someone says to go straight."],
  },
  {
    id: "ja-u1-l5", unitId: "ja-unit-1", languageCode: "ja", order: 5,
    title: "Shopping", subtitle: "Ask a price and request an item",
    goal: "Ask how much something costs and request it politely",
    tutor: "Kenji", role: "Patient Japanese Tutor", scenario: "Buying an item in a Japanese shop",
    openingLine: "いらっしゃいませ！", openingTranslation: "Welcome!",
    phrases: [
      { text: "これはいくらですか。", translation: "How much is this?", pronunciation: "ko-re wa i-ku-ra de-su ka", context: "Asking the price" },
      { text: "これをください。", translation: "This one, please.", pronunciation: "ko-re o ku-da-sa-i", context: "Requesting an item" },
    ],
    coachingTips: ["いくら asks about the price.", "これをください is a polite way to request the item you indicate."],
  },
];

export const expandedLessons: Lesson[] = lessonSeeds.map((seed): Lesson => ({
  id: seed.id,
  unitId: seed.unitId,
  languageCode: seed.languageCode,
  order: seed.order,
  title: seed.title,
  subtitle: seed.subtitle,
  level: "beginner",
  estimatedMinutes: 5,
  xpReward: 25,
  goals: [{ id: `${seed.id}-g1`, description: seed.goal, targetPhrasesCount: seed.phrases.length }],
  vocabulary: seed.phrases.map((phrase, index) => ({
    id: `${seed.id}-v${index + 1}`,
    word: phrase.text,
    translation: phrase.translation,
    pronunciation: phrase.pronunciation,
    partOfSpeech: "phrase",
    exampleSentence: phrase.text,
    exampleTranslation: phrase.translation,
  })),
  phrases: seed.phrases.map((phrase, index) => ({ id: `${seed.id}-p${index + 1}`, ...phrase })),
  activities: [
    {
      id: `${seed.id}-a1`, type: "listen", title: "Listen and repeat",
      instruction: "Practise the first phrase aloud.", prompt: seed.phrases[0].text,
      expectedResponse: seed.phrases[0].text, xpReward: 10,
    },
    {
      id: `${seed.id}-a2`, type: "roleplay", title: "Practise with your tutor",
      instruction: seed.goal, prompt: seed.scenario,
      expectedResponse: seed.phrases[1].text, xpReward: 15,
    },
  ],
  aiTeacher: {
    personaName: seed.tutor,
    role: seed.role,
    scenario: seed.scenario,
    systemPrompt: teacherBrief({
      tutor: seed.tutor,
      languageName: getLanguageByCode(seed.languageCode)?.name ?? "the target language",
      title: seed.title,
      goal: seed.goal,
      scenario: seed.scenario,
      items: seed.phrases.map((phrase) => `${phrase.text} (${phrase.translation})`),
    }),
    openingLine: seed.openingLine,
    openingTranslation: seed.openingTranslation,
    coachingTips: seed.coachingTips,
    targetVocabulary: seed.phrases.map((phrase) => phrase.text),
  },
}));
