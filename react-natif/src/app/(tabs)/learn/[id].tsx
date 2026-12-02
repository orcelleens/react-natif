import { useState } from "react";
import { useUser } from "@clerk/expo";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useBottomTabBarHeight } from "expo-router/js-tabs";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AppIcon from "@/components/AppIcon";
import { images } from "@/constants/images";
import { getLanguageByCode } from "@/data/languages";
import { getLessonById } from "@/data/lessons";
import { useAudioLesson } from "@/hooks/useAudioLesson";
import { useTeacherAgent } from "@/hooks/useTeacherAgent";
import { useLearningStore } from "@/store/learningStore";

/** Audio-only Stream session using the selected lesson. */
export default function AudioLesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useUser();
  const selectedLanguage = useLearningStore((state) => state.selectedLanguage);
  const tabBarHeight = useBottomTabBarHeight();
  const { width, height } = useWindowDimensions();
  const [subtitles, setSubtitles] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const lesson = getLessonById(id);
  const audio = useAudioLesson(id ?? "", selectedLanguage ?? "");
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
    joined: audio.muted ? "Joined · Microphone muted" : "Joined · Microphone on",
    reconnecting: "Reconnecting…",
    error: "Audio connection error",
    ended: "Call ended",
  }[audio.status];
  const canStart = audio.available && (audio.status === "idle" || audio.status === "ended" || audio.status === "error");
  const agentText = {
    idle: "AI teacher waiting",
    connecting: "AI teacher joining…",
    connected: "AI teacher connected",
    failed: "AI teacher unavailable",
  }[agent.status];
  const displayName = audio.userName || user?.fullName || user?.username || "Learner";
  const sceneHeight = Math.min((width - 24) * 1.16, height * 0.46, 480);

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <View className="flex-1" style={{ paddingBottom: tabBarHeight }}>
        <View className="audio-header">
          <Pressable accessibilityRole="button" accessibilityLabel="Back to lessons" onPress={closeLesson} className="mr-5 p-1">
            <AppIcon ios="chevron.left" material="arrow_back_ios" size={24} />
          </Pressable>
          <View className="flex-1">
            <Text className="audio-header__title">AI Teacher</Text>
            <Text className="audio-header__lesson" numberOfLines={1}>{language?.name} · {lesson.title}</Text>
            <Text className="audio-header__status" accessibilityLiveRegion="polite">● {statusText}</Text>
            <Text className={`audio-header__status ${agent.status === "failed" ? "audio-header__status--failed" : ""}`} accessibilityLiveRegion="polite">◆ {agentText}</Text>
            <Text className="audio-header__lesson" numberOfLines={1}>{displayName}{audio.status === "joined" ? ` · ${audio.participantCount} in call` : ""}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="View lesson details" onPress={() => setShowDetails(true)} className="audio-header__button">
            <Text className="audio-header__lesson">Lesson</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View className="audio-stage">
            <View className="audio-stage__scene" style={{ height: sceneHeight }}>
              <Image source={images.audioTeacherScene} className="audio-stage__background" style={styles.sceneImage} resizeMode="cover" accessibilityLabel="Illustration of the fox teacher in a classroom" />
              <Image source={images.teacherPortrait} className="audio-stage__portrait" style={styles.portraitImage} resizeMode="cover" accessibilityLabel="Portrait placeholder, not live video" />
              <View className="audio-bubble" accessibilityLiveRegion="polite">
                <Text className="audio-bubble__name">{lesson.aiTeacher.personaName} · {lesson.aiTeacher.role}</Text>
                <Text className="audio-bubble__text">{lesson.aiTeacher.openingLine}</Text>
                {subtitles ? <Text className="audio-bubble__translation">{lesson.aiTeacher.openingTranslation}</Text> : null}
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
                {agent.error ? ` · ${agent.error}` : ""}
              </Text>
              {agent.status === "failed" && audio.status === "joined" ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Retry the AI teacher" onPress={agent.retry} className="audio-session__start">
                  <Text className="audio-session__start-text">Retry AI teacher</Text>
                </Pressable>
              ) : null}
              <View className="audio-controls">
                <View className="audio-controls__item">
                  <Pressable disabled={audio.status !== "joined" || audio.busy} accessibilityRole="button" accessibilityLabel={audio.muted ? "Unmute microphone" : "Mute microphone"} accessibilityState={{ disabled: audio.status !== "joined" || audio.busy }} onPress={audio.toggleMute} className={`audio-controls__circle ${audio.status !== "joined" ? "opacity-60" : ""}`}>
                    <AppIcon ios={audio.muted ? "mic.slash.fill" : "mic.fill"} material={audio.muted ? "mic_off" : "mic"} size={25} color="#0D132B" />
                  </Pressable>
                  <Text className="audio-controls__label">{audio.status !== "joined" ? "Mic unavailable" : audio.muted ? "Muted" : "Mic on"}</Text>
                </View>
                <View className="audio-controls__item">
                  <Pressable accessibilityRole="switch" accessibilityLabel="Show lesson translation" accessibilityState={{ checked: subtitles }} onPress={() => setSubtitles((visible) => !visible)} className="audio-controls__circle">
                    <AppIcon ios="captions.bubble" material="subtitles" size={25} color={subtitles ? "#5B3BF6" : "#0D132B"} />
                  </Pressable>
                  <Text className="audio-controls__label">Translation {subtitles ? "on" : "off"}</Text>
                </View>
                <View className="audio-controls__item">
                  <Pressable accessibilityRole="button" accessibilityLabel="End audio call" disabled={audio.busy} accessibilityState={{ disabled: audio.busy }} onPress={audio.end} className="audio-controls__end">
                    <AppIcon ios="phone.down.fill" material="call_end" size={27} color="#FFFFFF" />
                  </Pressable>
                  <Text className="audio-controls__label">End call</Text>
                </View>
              </View>
              <View className="audio-feedback" accessibilityLabel="Feedback is not yet available">
                {(["Speaking", "Pronunciation", "Grammar"] as const).map((category, index) => (
                  <View key={category} className={`audio-feedback__item ${index < 2 ? "audio-feedback__divider" : ""}`}>
                    <Text className="audio-feedback__label">{category}</Text>
                    <Text className="audio-feedback__value">Not yet rated</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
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
                    <Text className="audio-bubble__text">{phrase.text}</Text>
                    <Text className="audio-bubble__translation">{phrase.translation}</Text>
                    {phrase.pronunciation ? <Text className="audio-bubble__translation">{phrase.pronunciation}</Text> : null}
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
  sceneImage: { width: "100%", height: "100%" },
  portraitImage: { width: 96, height: 148 },
  sheetSafeArea: { flexShrink: 1 },
  content: { paddingBottom: 24 },
  detailsContent: { paddingBottom: 16 },
});
