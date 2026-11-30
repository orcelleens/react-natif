import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import { useBottomTabBarHeight } from "expo-router/js-tabs";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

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
 * Everything fits on one screen: the content is a flex column (no scrolling) that
 * ends above the floating tab bar, whose real height comes from the navigator.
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
    <View className="flex-1 bg-background" style={{ paddingBottom: tabBarHeight }}>
      <View className="home">
        {/* Top bar: flag + greeting, streak + bell */}
        <View className="home-header">
          <View className="flex-row items-center">
            <Image
              source={flagImages[selectedLanguage]}
              style={styles.flag}
              accessibilityLabel={language.name}
            />
            <Text className="home-header__greeting" numberOfLines={1}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  flag: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  pressed: {
    opacity: 0.6,
  },
});
