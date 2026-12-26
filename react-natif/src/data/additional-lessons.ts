import type { LanguageCode, Lesson } from "@/types/learning";

/** Beginner content for languages that previously had no curriculum. */
type LessonSeed = {
  title: string;
  subtitle: string;
  phrase: string;
  translation: string;
  pronunciation: string;
  scenario: string;
};

const content: Record<"ko" | "de" | "zh", { name: string; tutor: string; lessons: LessonSeed[] }> = {
  ko: {
    name: "Korean", tutor: "Jiyun",
    lessons: [
      { title: "Greetings", subtitle: "Greet someone politely", phrase: "안녕하세요", translation: "Hello", pronunciation: "an-nyeong-ha-se-yo", scenario: "Greeting a new friend" },
      { title: "Introductions", subtitle: "Introduce yourself", phrase: "저는 알렉스예요.", translation: "I am Alex.", pronunciation: "jeo-neun a-lek-seu-ye-yo", scenario: "Introducing yourself at a language exchange" },
      { title: "At the Café", subtitle: "Order a coffee politely", phrase: "커피 주세요.", translation: "Coffee, please.", pronunciation: "keo-pi ju-se-yo", scenario: "Ordering a coffee at a café" },
      { title: "Travel & Directions", subtitle: "Ask where the station is", phrase: "역이 어디예요?", translation: "Where is the station?", pronunciation: "yeo-gi eo-di-ye-yo", scenario: "Asking for directions to the station" },
      { title: "Shopping", subtitle: "Ask the price of an item", phrase: "얼마예요?", translation: "How much is it?", pronunciation: "eol-ma-ye-yo", scenario: "Asking a shopkeeper the price" },
    ],
  },
  de: {
    name: "German", tutor: "Anna",
    lessons: [
      { title: "Greetings", subtitle: "Greet someone in German", phrase: "Guten Tag!", translation: "Hello!", pronunciation: "GOO-ten tahk", scenario: "Greeting a new friend" },
      { title: "Introductions", subtitle: "Introduce yourself", phrase: "Ich heiße Alex.", translation: "My name is Alex.", pronunciation: "ikh HY-seh Alex", scenario: "Introducing yourself at a language exchange" },
      { title: "At the Café", subtitle: "Order a coffee politely", phrase: "Einen Kaffee, bitte.", translation: "A coffee, please.", pronunciation: "EYE-nen kah-FAY BIT-teh", scenario: "Ordering a coffee at a café" },
      { title: "Travel & Directions", subtitle: "Ask where the station is", phrase: "Wo ist der Bahnhof?", translation: "Where is the station?", pronunciation: "voh ist dair BAHN-hof", scenario: "Asking for directions to the station" },
      { title: "Shopping", subtitle: "Ask the price of an item", phrase: "Wie viel kostet das?", translation: "How much does that cost?", pronunciation: "vee feel KOS-tet dahs", scenario: "Asking a shopkeeper the price" },
    ],
  },
  zh: {
    name: "Chinese", tutor: "Mei",
    lessons: [
      { title: "Greetings", subtitle: "Greet someone in Mandarin", phrase: "你好！", translation: "Hello!", pronunciation: "nǐ hǎo", scenario: "Greeting a new friend" },
      { title: "Introductions", subtitle: "Introduce yourself", phrase: "我叫艾力克斯。", translation: "My name is Alex.", pronunciation: "wǒ jiào Àilìkèsī", scenario: "Introducing yourself at a language exchange" },
      { title: "At the Café", subtitle: "Order a coffee politely", phrase: "请给我一杯咖啡。", translation: "A coffee, please.", pronunciation: "qǐng gěi wǒ yì bēi kāfēi", scenario: "Ordering a coffee at a café" },
      { title: "Travel & Directions", subtitle: "Ask where the station is", phrase: "车站在哪里？", translation: "Where is the station?", pronunciation: "chēzhàn zài nǎlǐ", scenario: "Asking for directions to the station" },
      { title: "Shopping", subtitle: "Ask the price of an item", phrase: "这个多少钱？", translation: "How much is this?", pronunciation: "zhège duōshao qián", scenario: "Asking a shopkeeper the price" },
    ],
  },
};

export const additionalLessons: Lesson[] = (Object.keys(content) as (keyof typeof content)[]).flatMap((code: LanguageCode) => {
  const course = content[code as keyof typeof content];
  return course.lessons.map((seed, index): Lesson => {
    const id = `${code}-u1-l${index + 1}`;
    return {
      id, unitId: `${code}-unit-1`, languageCode: code, order: index + 1,
      title: seed.title, subtitle: seed.subtitle, level: "beginner", estimatedMinutes: 5, xpReward: 25,
      goals: [{ id: `${id}-g1`, description: seed.subtitle, targetPhrasesCount: 1 }],
      vocabulary: [{ id: `${id}-v1`, word: seed.phrase, translation: seed.translation, pronunciation: seed.pronunciation, exampleSentence: seed.phrase, exampleTranslation: seed.translation }],
      phrases: [{ id: `${id}-p1`, text: seed.phrase, translation: seed.translation, pronunciation: seed.pronunciation, context: seed.scenario }],
      activities: [{ id: `${id}-a1`, type: "roleplay", title: "Practice the phrase", instruction: `Say the phrase in ${course.name}.`, prompt: seed.translation, expectedResponse: seed.phrase, xpReward: 25 }],
      aiTeacher: {
        personaName: course.tutor, role: `Friendly ${course.name} Tutor`, scenario: seed.scenario,
        systemPrompt: `You are ${course.tutor}, a warm, upbeat ${course.name} teacher on a live voice call with a beginner. Scenario: ${seed.scenario}. Lesson: ${seed.title}. Goal: ${seed.subtitle}. Teach only this phrase: ${seed.phrase} (${seed.translation}), said like "${seed.pronunciation}". Say it slowly, give its meaning, break it into small pieces if it's tricky, then ask the student to repeat it. Listen to the answer: cheer a good try, fix one small thing gently, then ask them to try again, or use the phrase in a tiny exchange once they've got it. Speak mostly in the language you use to talk to the student, in one or two short, natural sentences with contractions. Stay strictly inside this lesson: no other topics and no other languages.`,
        openingLine: seed.phrase, openingTranslation: seed.translation,
        coachingTips: [`Practise saying “${seed.phrase}” aloud.`, "Repeat slowly, then use the phrase in context."],
        targetVocabulary: [seed.phrase],
      },
    };
  });
});
