import { useState } from "react";
import { useUser } from "@clerk/expo";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useBottomTabBarHeight } from "expo-router/js-tabs";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppIcon from "@/components/AppIcon";
import { images } from "@/constants/images";
import { getLanguageByCode } from "@/data/languages";
import { captionTail } from "@/lib/captions";
import { getLessonById } from "@/data/lessons";
import { useAudioLesson } from "@/hooks/useAudioLesson";
import { useTeacherAgent } from "@/hooks/useTeacherAgent";
import { useLearningStore } from "@/store/learningStore";

const FADE_STEPS = [0.1, 0.25, 0.4, 0.55, 0.7, 0.82, 0.92, 1];

/** Audio-only Stream session using the selected lesson. */
export default function AudioLesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const { user } = useUser();
  const streakDays = useLearningStore((state) => state.streakDays);
  const tabBarHeight = useBottomTabBarHeight();
  const { height } = useWindowDimensions();
  const [showDetails, setShowDetails] = useState(false);
  const lesson = getLessonById(id);
  const audio = useAudioLesson(id ?? "", selectedLanguage ?? "");
  const { captions } = audio;
  // The teacher joins the same call once the learner is in it, and leaves when
  // the call ends or this screen unmounts.
  const agent = useTeacherAgent({
    callId: audio.callId,
    callType: audio.callType,
    agentUserId: process.env.EXPO_PUBLIC_AGENT_USER_ID || "ai-teacher",
    joined: audio.status === "joined",
    participantIds: audio.participantIds,
    getClerkToken: audio.getClerkToken ?? (async () => ""),
  });

  if (!lesson || lesson.languageCode !== selectedLanguage) {
    return <Redirect href="/learn" />;
  }

  const language = getLanguageByCode(lesson.languageCode);
  const closeLesson = () => router.replace("/learn");
  // Keep the image, controls and feedback visible above the tab bar on phones.
  const statusText = {
    idle: "Ready to start",
    loading: "Preparing audio…",
    connecting: "Connecting…",
    joined: audio.muted ? "Joined · Hold to talk" : "Joined · Listening to you…",
    reconnecting: "Reconnecting…",
    error: "Audio connection error",
    ended: "Call ended",
  }[audio.status];
  const callActive = audio.status === "loading" || audio.status === "connecting" || audio.status === "joined" || audio.status === "reconnecting";
  const canTalk = audio.status === "joined" && !audio.busy;
  const canStart = audio.available && (audio.status === "idle" || audio.status === "ended" || audio.status === "error");
  const agentText = {
    idle: "AI teacher waiting",
    connecting: "AI teacher joining…",
    connected: "AI teacher connected",
    failed: "AI teacher unavailable",
  }[agent.status];
  const displayName = audio.userName || user?.fullName || user?.username || "Learner";
  // Small phones drop the (placeholder) feedback card so the talk button never leaves the screen.
  const showFeedback = height >= 780;
  const statusDot = audio.status === "joined" ? "audio-header__dot--live" : audio.status === "error" ? "audio-header__dot--failed" : "";

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <View className="flex-1" style={{ paddingBottom: tabBarHeight }}>
        <View className="audio-header">
          <Pressable accessibilityRole="button" accessibilityLabel="Back to lessons" onPress={closeLesson} className="mr-4 p-1">
            <AppIcon ios="chevron.left" material="arrow_back_ios" size={24} />
          </Pressable>
          <View className="flex-1">
            <Text className="audio-header__title">AI Teacher</Text>
            <View className="audio-header__status" accessibilityLiveRegion="polite">
              <View className={`audio-header__dot ${statusDot}`} />
              <Text className="audio-header__status-text">{statusText}</Text>
            </View>
          </View>
          <View className="audio-header__actions">
            <Pressable accessibilityRole="button" accessibilityLabel="View lesson details" onPress={() => setShowDetails(true)} className="audio-header__pill">
              <AppIcon ios="book.fill" material="menu_book" size={20} />
            </Pressable>
            <View className="audio-header__pill" accessibilityLabel={`${streakDays} day streak`}>
              <Text className="audio-header__count">{streakDays}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="End audio call" disabled={!callActive || audio.busy} accessibilityState={{ disabled: !callActive || audio.busy }} onPress={audio.end} className={`audio-header__pill audio-header__pill--end ${!callActive ? "opacity-40" : ""}`}>
              <AppIcon ios="phone.down.fill" material="call_end" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
        <View className="audio-stage flex-1">
          <Image source={images.audioTeacherScene} className="audio-stage__background" style={styles.background} resizeMode="cover" accessibilityLabel="Illustration of the fox teacher in a classroom" />
          <View className="audio-stage__fade" style={styles.fade}>
            {FADE_STEPS.map((opacity) => (
              <View key={opacity} className="flex-1" style={{ backgroundColor: `rgba(255,255,255,${opacity})` }} />
            ))}
          </View>
          <View className="flex-1">
            <View className="audio-stage__scene flex-1">
              <View className="audio-stage__portrait" accessibilityLabel={`${displayName}, ${audio.muted ? "microphone muted" : "microphone on"}`}>
                <Image source={images.teacherPortrait} style={styles.portraitImage} resizeMode="cover" accessibilityLabel="Portrait placeholder, not live video" />
                <View className="audio-stage__name">
                  <Text className="audio-stage__name-text" numberOfLines={1}>{displayName}</Text>
                  <AppIcon ios={audio.muted ? "mic.slash.fill" : "mic.fill"} material={audio.muted ? "mic_off" : "mic"} size={12} color="#FFFFFF" />
                </View>
              </View>
              <View className="audio-stage__lesson">
                <Text className="audio-stage__lesson-title" numberOfLines={2}>{language?.name} · {lesson.title}</Text>
                <Text className="audio-stage__lesson-teacher" numberOfLines={1}>{lesson.aiTeacher.personaName} · {lesson.aiTeacher.role}</Text>
              </View>
              <View className="audio-captions">
                {captions.learner ? (
                  <View className="audio-caption" accessibilityLabel={`You said: ${captions.learner.text}`}>
                    <Text className="audio-caption__label">{displayName}</Text>
                    <Text className="audio-caption__text">{captionTail(captions.learner.text, 100)}</Text>
                  </View>
                ) : null}
                <View className="audio-bubble">
                  <View className="audio-bubble__body">
                    {captions.teacher ? (
                      <Text className="audio-bubble__text audio-bubble__text--live">{captionTail(captions.teacher.text, 150)}</Text>
                    ) : (
                      <>
                        <Text className="audio-bubble__text">{lesson.aiTeacher.openingLine}</Text>
                        <Text className="audio-bubble__translation">{lesson.aiTeacher.openingTranslation}</Text>
                      </>
                    )}
                  </View>
                  <AppIcon ios="speaker.wave.2.fill" material="volume_up" size={30} color="#5B3BF6" />
                  <View className="audio-bubble__tail" style={styles.bubbleTail} />
                </View>
              </View>
            </View>
            <View className="audio-stage__bottom">
              {canStart ? (
                <Pressable accessibilityRole="button" accessibilityLabel={audio.status === "idle" ? "Start audio call" : "Start a new audio call"} onPress={audio.start} className="audio-session__start">
                  <Text className="audio-session__start-text">{audio.status === "idle" ? "Start audio call" : "Try a new call"}</Text>
                </Pressable>
              ) : null}
              {audio.error ? <Text className="audio-session__error" accessibilityLiveRegion="polite">{audio.error}</Text> : null}
              <Text className="audio-session__note">
                Audio call only · {agentText}
                {audio.status === "joined" ? ` · ${audio.participantCount} in call` : ""}
                {agent.error ? ` · ${agent.error}` : ""}
              </Text>
              {agent.status === "failed" && audio.status === "joined" ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Retry the AI teacher" onPress={agent.retry} className="audio-session__start">
                  <Text className="audio-session__start-text">Retry AI teacher</Text>
                </Pressable>
              ) : null}
              <View className="audio-talk">
                <Pressable
                  disabled={!canTalk}
                  accessibilityRole="button"
                  accessibilityLabel="Hold to talk"
                  accessibilityHint="Press and hold to speak to your teacher. Release when you finish."
                  accessibilityState={{ disabled: !canTalk, selected: !audio.muted }}
                  onPressIn={() => audio.setTalking(true)}
                  onPressOut={() => audio.setTalking(false)}
                  className={`audio-talk__button ${!audio.muted ? "audio-talk__button--active" : ""} ${!canTalk ? "opacity-60" : ""}`}
                >
                  <AppIcon ios="mic.fill" material="mic" size={38} color="#FFFFFF" />
                </Pressable>
                <Text className="audio-talk__label">{!canTalk ? "Start the call to talk" : audio.muted ? "Hold to talk" : "Listening… release to send"}</Text>
              </View>
              {showFeedback ? <View className="audio-feedback" accessibilityLabel="Feedback is not yet available">
                {(["Speaking", "Pronunciation", "Grammar"] as const).map((category, index) => (
                  <View key={category} className={`audio-feedback__item ${index < 2 ? "audio-feedback__divider" : ""}`}>
                    <Text className="audio-feedback__label">{category}</Text>
                    <Text className="audio-feedback__value">Not yet rated</Text>
                  </View>
                ))}
              </View> : null}
            </View>
          </View>
        </View>
      </View>

      <Modal visible={showDetails} transparent animationType="slide" onRequestClose={() => setShowDetails(false)}>
        <View className="audio-details__overlay">
          <View className="audio-details__sheet" accessibilityViewIsModal>
            <SafeAreaView edges={["bottom"]} style={styles.sheetSafeArea}>
              <View className="audio-details__header">
                <Text className="audio-details__heading">Lesson details</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Close lesson details" onPress={() => setShowDetails(false)} className="p-2">
                  <AppIcon ios="xmark" material="close" size={22} />
                </Pressable>
              </View>
              <ScrollView contentContainerStyle={styles.detailsContent}>
                <Text className="audio-details__heading">{language?.name} · {lesson.title}</Text>
                <Text className="audio-details__body">{lesson.subtitle}</Text>
                <Text className="audio-details__heading mt-4">Lesson goals</Text>
                {lesson.goals.map((goal) => <Text key={goal.id} className="audio-details__body">• {goal.description}</Text>)}
                <Text className="audio-details__heading mt-4">Useful phrases</Text>
                {lesson.phrases.map((phrase) => (
                  <View key={phrase.id} className="mt-2">
                    <Text className="audio-details__heading">{phrase.text}</Text>
                    <Text className="audio-details__body mt-0">{phrase.translation}</Text>
                    {phrase.pronunciation ? <Text className="audio-details__body mt-0">{phrase.pronunciation}</Text> : null}
                  </View>
                ))}
                <Text className="audio-details__heading mt-4">Teacher context</Text>
                <Text className="audio-details__body">{lesson.aiTeacher.scenario}</Text>
                {lesson.aiTeacher.coachingTips.map((tip) => <Text key={tip} className="audio-details__body">• {tip}</Text>)}
              </ScrollView>
            </SafeAreaView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  // React Native Web otherwise overrides sizing classes with intrinsic asset dimensions.
  bubbleTail: { transform: [{ rotate: "45deg" }] },
  portraitImage: { width: "100%", height: "100%" },
  sheetSafeArea: { flexShrink: 1 },
  background: { height: "100%", width: "100%" },
  fade: { bottom: 0, height: 330, pointerEvents: "none" },
  detailsContent: { paddingBottom: 16 },
});
