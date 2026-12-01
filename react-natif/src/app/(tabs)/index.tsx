import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import { useBottomTabBarHeight } from "expo-router/js-tabs";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppIcon from "@/components/AppIcon";
import ContinueCard from "@/components/home/ContinueCard";
import DailyGoalCard from "@/components/home/DailyGoalCard";
import NextUpCard from "@/components/home/NextUpCard";
import PlanList from "@/components/home/PlanList";
import { flagImages } from "@/constants/images";
import { getLanguageByCode } from "@/data/languages";
import { getCurrentCourse, getTodayPlan } from "@/data/plan";
import { DAILY_GOAL_XP, useLearningStore } from "@/store/learningStore";
import { colors } from "@/theme";

const TODAYS_PLAN_TITLE = "Today\u2019s plan";

/**
 * Home tab (05-home-and-tab-navigation.png): greeting with the signed-in user and the
 * selected language, daily goal, the course to continue, today's plan and what's next.
 *
 * The content fills the available screen above the floating tab bar. On smaller
 * screens or with larger text it can scroll rather than hiding content.
 */
export default function Home() {
  const { user, isLoaded } = useUser();
  const tabBarHeight = useBottomTabBarHeight();
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const completedLessonIds = useLearningStore(
    (state) => state.completedLessonIds
  );
  const completedPlanItemIds = useLearningStore(
    (state) => state.completedPlanItemIds
  );
  const xpToday = useLearningStore((state) => state.xpToday);
  const streakDays = useLearningStore((state) => state.streakDays);
  const completePlanItem = useLearningStore((state) => state.completePlanItem);

  // The (tabs) layout guarantees both before this screen renders; this only guards
  // the first frame after hydration.
  if (!isLoaded || !selectedLanguage) {
    return null;
  }

  const language = getLanguageByCode(selectedLanguage);
  const course = getCurrentCourse(selectedLanguage, completedLessonIds);

  if (!language || !course) {
    return null;
  }

  const plan = getTodayPlan(course.lesson, completedPlanItemIds);
  const firstName = user?.firstName || user?.username || "there";
  // "¡Hola!" → "Hola", "Bonjour !" → "Bonjour": the greeting is followed by ", Name!"
  const greeting = language.greeting.replace(/[¡!！\s]+/g, "");

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <ScrollView
        style={{ marginBottom: tabBarHeight }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View className="home">
          {/* Top bar: flag + greeting, streak + bell */}
          <View className="home-header">
            <View className="flex-1 flex-row items-center mr-3">
              <Pressable
                onPress={() => router.push("/language-selection")}
                accessibilityRole="button"
                accessibilityLabel={`Change language, current language ${language.name}`}
                accessibilityHint="Choose a different language to learn"
                hitSlop={8}
                style={({ pressed }) => (pressed ? styles.pressed : undefined)}
              >
                <Image
                  source={flagImages[selectedLanguage]}
                  style={styles.flag}
                  accessible={false}
                />
              </Pressable>
              <Text className="home-header__greeting flex-shrink" numberOfLines={1}>
                {greeting}, {firstName}! 👋
              </Text>
            </View>

            <View className="flex-row items-center gap-5">
              <View className="home-header__streak">
                <AppIcon
                  ios="flame.fill"
                  material="local_fire_department"
                  size={28}
                  color={colors.semantic.streak}
                />
                <Text className="home-header__streak-count">{streakDays}</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Notifications"
                style={({ pressed }) => (pressed ? styles.pressed : undefined)}
              >
                <AppIcon
                  ios="bell.fill"
                  material="notifications"
                  size={26}
                  color={colors.neutrals.textPrimary}
                />
              </Pressable>
            </View>
          </View>

          {/* Daily goal */}
          <DailyGoalCard xpToday={xpToday} dailyGoalXp={DAILY_GOAL_XP} />

          {/* Continue learning — the lesson player lives in the Learn tab for now */}
          <ContinueCard
            course={course}
            languageName={language.name}
            onPress={() => router.push("/learn")}
          />

          {/* Today's plan */}
          <View className="home-section">
            <Text className="home-section__title">{TODAYS_PLAN_TITLE}</Text>
            <Pressable
              onPress={() => router.push("/learn")}
              accessibilityRole="button"
              accessibilityLabel="View all plan items"
              style={({ pressed }) => (pressed ? styles.pressed : undefined)}
            >
              <Text className="home-section__action">View all</Text>
            </Pressable>
          </View>

          <PlanList
            items={plan.items}
            onComplete={(item) =>
              completePlanItem({
                id: item.id,
                xpReward: item.xpReward,
                lessonId: item.kind === "lesson" ? item.id : undefined,
              })
            }
          />

          {/* Next up: AI video call */}
          <NextUpCard onPress={() => router.push("/ai-teacher")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.neutrals.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  flag: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  pressed: {
    opacity: 0.6,
  },
});
