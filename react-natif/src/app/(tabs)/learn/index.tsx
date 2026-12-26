import { useState } from "react";
import { router } from "expo-router";
import { useBottomTabBarHeight } from "expo-router/js-tabs";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppIcon from "@/components/AppIcon";
import LessonImage from "@/components/lessons/LessonImage";
import { getLessonsByUnit } from "@/data/lessons";
import { getCurrentLesson } from "@/data/plan";
import { getUnitsByLanguage } from "@/data/units";
import { useLearningStore } from "@/store/learningStore";
import { colors } from "@/theme";

export default function LearnScreen() {
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const completedIds = useLearningStore((state) => state.completedLessonIds);
  const activeIds = useLearningStore((state) => state.activeLessonIds);
  const setActiveLesson = useLearningStore((state) => state.setActiveLesson);
  const [section, setSection] = useState<"lessons" | "practice">("lessons");
  const tabBarHeight = useBottomTabBarHeight();

  if (!selectedLanguage) return null;
  const units = getUnitsByLanguage(selectedLanguage);
  const allLessons = units.flatMap((unit) => getLessonsByUnit(unit.id));
  const selected = allLessons.find((lesson) => lesson.id === activeIds[selectedLanguage]) ??
    getCurrentLesson(selectedLanguage, completedIds);
  const selectedUnit = units.find((unit) => unit.id === selected?.unitId);

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <View className="flex-1" style={{ paddingBottom: tabBarHeight }}>
        <View className="lessons-header">
          <Pressable accessibilityRole="button" accessibilityLabel="Back to home" onPress={() => router.replace("/")} className="mr-5 p-1">
            <AppIcon ios="chevron.left" material="arrow_back_ios" size={24} />
          </Pressable>
          <View className="flex-1">
            <Text className="lessons-header__title" numberOfLines={1}>{selected?.title ?? "Lessons"}</Text>
            <Text className="lessons-header__subtitle">
              {selectedUnit && selected ? `Unit ${selectedUnit.order} • ${selected.order} / ${getLessonsByUnit(selectedUnit.id).length} lessons` : "Choose a lesson"}
            </Text>
          </View>
          <AppIcon ios="bookmark" material="bookmark_border" size={25} color={colors.neutrals.textPrimary} />
        </View>
        {selected ? <LessonImage key={selected.id} title={selected.title} /> : null}
        <View className="lessons-tabs">
          {(["lessons", "practice"] as const).map((item) => (
            <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: section === item }} onPress={() => setSection(item)} className={`lessons-tabs__item ${section === item ? "lessons-tabs__selected" : ""}`}>
              <Text className={`lessons-tabs__label ${section === item ? "text-lingua-deep-purple" : ""}`}>{item === "lessons" ? "Lessons" : "Practice"}</Text>
            </Pressable>
          ))}
        </View>
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {section === "lessons" ? units.map((unit) => (
            <View key={unit.id}>
              <Text className="lessons-unit">Unit {unit.order} · {unit.title}</Text>
              {getLessonsByUnit(unit.id).map((lesson) => {
                const complete = completedIds.includes(lesson.id);
                const active = selected?.id === lesson.id && !complete;
                const number = allLessons.findIndex((item) => item.id === lesson.id) + 1;
                const status = complete ? "Completed" : active ? "In progress" : "Not started";
                return (
                  <Pressable key={lesson.id} accessibilityRole="button" accessibilityLabel={`Lesson ${number}, ${lesson.title}, ${status}`} onPress={() => {
                    setActiveLesson(selectedLanguage, lesson.id);
                    router.push({ pathname: "/ai-teacher/[id]", params: { id: lesson.id } });
                  }} className={`lessons-card ${active ? "lessons-card--active" : ""}`}>
                    <View className="flex-1 pr-3">
                      <Text className={`lessons-card__number ${active ? "text-lingua-deep-purple" : ""}`}>Lesson {number}</Text>
                      <Text className="lessons-card__title">{lesson.title}</Text>
                      {!complete && <Text className={`lessons-card__status ${active ? "text-lingua-deep-purple" : ""}`}>{status}</Text>}
                    </View>
                    {complete ? (
                      <View className="h-7 w-7 items-center justify-center rounded-full bg-[#22BF00]">
                        <AppIcon ios="checkmark" material="check" size={18} color="#FFFFFF" />
                      </View>
                    ) : active ? (
                      <AppIcon ios="sparkles" material="auto_awesome" size={28} color="#6C4EF5" />
                    ) : (
                      <AppIcon ios="chevron.right" material="chevron_right" size={25} color="#8990AA" />
                    )}
                  </Pressable>
                );
              })}
            </View>
          )) : selected?.phrases.map((phrase) => (
            <View key={phrase.id} className="lessons-card mt-3">
              <View className="flex-1">
                <Text className="lessons-card__title">{phrase.text}</Text>
                <Text className="lessons-card__status">{phrase.translation}</Text>
                {phrase.pronunciation ? <Text className="lessons-card__status">{phrase.pronunciation}</Text> : null}
              </View>
            </View>
          ))}
          {!selected && <Text className="lessons-card__status">No lessons are available for this language yet.</Text>}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24 },
});
