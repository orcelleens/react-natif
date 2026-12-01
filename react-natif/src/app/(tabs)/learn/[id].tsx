import { useState } from "react";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useBottomTabBarHeight } from "expo-router/js-tabs";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppIcon from "@/components/AppIcon";
import { images } from "@/constants/images";
import { getLanguageByCode } from "@/data/languages";
import { getLessonById } from "@/data/lessons";
import { useLearningStore } from "@/store/learningStore";

/** Audio lesson UI. A live audio session will be connected in a later feature. */
export default function AudioLesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const tabBarHeight = useBottomTabBarHeight();
  const [subtitles, setSubtitles] = useState(true);
  const lesson = getLessonById(id);

  if (!lesson || lesson.languageCode !== selectedLanguage) {
    return <Redirect href="/learn" />;
  }

  const language = getLanguageByCode(lesson.languageCode);
  const closeLesson = () => router.replace("/learn");

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <View className="flex-1" style={{ paddingBottom: tabBarHeight }}>
        <View className="audio-header">
          <Pressable accessibilityRole="button" accessibilityLabel="Back to lessons" onPress={closeLesson} className="mr-5 p-1">
            <AppIcon ios="chevron.left" material="arrow_back_ios" size={24} />
          </Pressable>
          <View className="flex-1">
            <Text className="audio-header__title">AI Teacher</Text>
            <Text className="audio-header__status">● Preview · Audio session unavailable</Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View className="audio-stage">
            <View className="audio-stage__scene">
              <Image source={images.mascotWelcomeCropped} className="audio-stage__mascot" resizeMode="contain" accessibilityLabel="AI teacher mascot" />
              <Image source={images.teacherPortrait} className="audio-stage__portrait" resizeMode="cover" accessibilityLabel="Teacher portrait placeholder" />
            </View>
            <View className="audio-stage__bottom">
              <View className="audio-bubble" accessibilityLiveRegion="polite">
                <Text className="audio-bubble__name">{lesson.aiTeacher.personaName} · {lesson.aiTeacher.role}</Text>
                <Text className="audio-bubble__text">{lesson.aiTeacher.openingLine}</Text>
                {subtitles ? <Text className="audio-bubble__translation">{lesson.aiTeacher.openingTranslation}</Text> : null}
              </View>
              <View className="audio-controls">
                <View className="audio-controls__item">
                  <Pressable disabled accessibilityRole="button" accessibilityLabel="Microphone unavailable until audio is connected" accessibilityState={{ disabled: true }} className="audio-controls__circle opacity-60">
                    <AppIcon ios="mic.slash.fill" material="mic_off" size={25} color="#0D132B" />
                  </Pressable>
                  <Text className="audio-controls__label">Mic unavailable</Text>
                </View>
                <View className="audio-controls__item">
                  <Pressable accessibilityRole="switch" accessibilityLabel="Show translations" accessibilityState={{ checked: subtitles }} onPress={() => setSubtitles((visible) => !visible)} className="audio-controls__circle">
                    <AppIcon ios="captions.bubble" material="subtitles" size={25} color={subtitles ? "#5B3BF6" : "#0D132B"} />
                  </Pressable>
                  <Text className="audio-controls__label">Subtitles {subtitles ? "on" : "off"}</Text>
                </View>
                <View className="audio-controls__item">
                  <Pressable accessibilityRole="button" accessibilityLabel="End lesson and return to lessons" onPress={closeLesson} className="audio-controls__circle bg-[#FF3B40]">
                    <AppIcon ios="phone.down.fill" material="call_end" size={27} color="#FFFFFF" />
                  </Pressable>
                  <Text className="audio-controls__label">End lesson</Text>
                </View>
              </View>
              <View className="audio-feedback" accessibilityLabel="Feedback is not yet available">
                {(["Speaking", "Pronunciation", "Grammar"] as const).map((category) => (
                  <View key={category} className="audio-feedback__item">
                    <Text className="audio-feedback__label">{category}</Text>
                    <Text className="audio-feedback__value">Not yet rated</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View className="audio-details">
            <Text className="audio-details__heading">{language?.name} · {lesson.title}</Text>
            <Text className="audio-details__body">{lesson.subtitle}</Text>
            <Text className="audio-details__heading mt-4">Lesson goals</Text>
            {lesson.goals.map((goal) => <Text key={goal.id} className="audio-details__body">• {goal.description}</Text>)}
            <Text className="audio-details__heading mt-4">Useful phrases</Text>
            {lesson.phrases.map((phrase) => (
              <View key={phrase.id} className="mt-2">
                <Text className="audio-bubble__text">{phrase.text}</Text>
                <Text className="audio-bubble__translation">{phrase.translation}</Text>
                {phrase.pronunciation ? <Text className="audio-bubble__translation">{phrase.pronunciation}</Text> : null}
              </View>
            ))}
            <Text className="audio-details__heading mt-4">Teacher context</Text>
            <Text className="audio-details__body">{lesson.aiTeacher.scenario}</Text>
            {lesson.aiTeacher.coachingTips.map((tip) => <Text key={tip} className="audio-details__body">• {tip}</Text>)}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { paddingBottom: 24 },
});
