import { useAuth } from "@clerk/expo";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppIcon from "@/components/AppIcon";
import LessonImage from "@/components/lessons/LessonImage";
import { getLanguageByCode } from "@/data/languages";
import { getLessonById } from "@/data/lessons";
import { hasSelectedLanguageForUser, useLearningStore } from "@/store/learningStore";

/** A lesson preview; the interactive audio experience is implemented separately. */
export default function LessonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isLoaded, isSignedIn, userId } = useAuth();
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const languageOwnerId = useLearningStore((state) => state.languageOwnerId);
  const hasHydrated = useLearningStore((state) => state.hasHydrated);
  const lesson = getLessonById(id);

  if (!isLoaded || !hasHydrated) return null;
  if (!isSignedIn) return <Redirect href="/onboarding" />;
  if (!hasSelectedLanguageForUser(selectedLanguage, languageOwnerId, userId)) return <Redirect href="/language-selection" />;
  if (!lesson || lesson.languageCode !== selectedLanguage) return <Redirect href="/learn" />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to lessons" onPress={() => router.canGoBack() ? router.back() : router.replace("/learn")} className="mb-4 self-start p-1">
          <AppIcon ios="chevron.left" material="arrow_back_ios" size={24} />
        </Pressable>
        <Text className="lessons-header__subtitle">{getLanguageByCode(lesson.languageCode)?.name} · {lesson.estimatedMinutes} min · {lesson.xpReward} XP</Text>
        <Text className="lessons-header__title mt-1">{lesson.title}</Text>
        <Text className="lessons-header__subtitle mb-4">{lesson.subtitle}</Text>
        <LessonImage title={lesson.title} />
        <Text className="lessons-unit mt-6">Lesson goals</Text>
        {lesson.goals.map((goal) => <Text key={goal.id} className="lessons-card__title">• {goal.description}</Text>)}
        <Text className="lessons-unit mt-6">Useful phrases</Text>
        {lesson.phrases.map((phrase) => (
          <View className="lessons-card" key={phrase.id}>
            <View className="flex-1">
              <Text className="lessons-card__title">{phrase.text}</Text>
              <Text className="lessons-card__status">{phrase.translation}</Text>
              {phrase.pronunciation ? <Text className="lessons-card__status">{phrase.pronunciation}</Text> : null}
            </View>
          </View>
        ))}
        <Text className="lessons-unit mt-5">Your AI teacher</Text>
        <Text className="lessons-card__title">{lesson.aiTeacher.personaName} · {lesson.aiTeacher.role}</Text>
        <Text className="lessons-card__status">{lesson.aiTeacher.scenario}</Text>
        <Text className="lessons-card__status mt-4">Interactive lessons are coming soon.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 24, paddingBottom: 40 },
});
