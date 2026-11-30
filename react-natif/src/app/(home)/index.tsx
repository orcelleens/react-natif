import { useAuth, useUser } from "@clerk/expo";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { images } from "@/constants/images";

export default function Home() {
  const { signOut } = useAuth();
  const { user, isLoaded } = useUser();

  if (!isLoaded) return null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View className="flex-1 bg-white px-6 pt-8 pb-6">
        {/* Welcome header */}
        <View className="mb-8 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Image
              source={images.mascotLogo}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text className="font-poppins-bold text-[28px] text-lingua-text">
              muolingo
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => void signOut()}
            activeOpacity={0.85}
            className="rounded-xl border border-border bg-surface px-4 py-2"
          >
            <Text className="font-poppins-semibold text-[13px] text-lingua-text">
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>

        {/* Greeting */}
        <Text className="font-poppins-bold text-[32px] leading-[40px] text-lingua-text">
          Welcome back,{" "}
          <Text className="text-lingua-purple">
            {user?.firstName || "Learner"}
          </Text>
          {"!"}
        </Text>

        <Text className="mt-3 font-poppins text-[16px] leading-6 text-lingua-muted">
          Continue your language journey today
        </Text>

        {/* Mascot */}
        <View className="flex-1 items-center justify-center">
          <Image
            source={images.mascotWelcomeCropped}
            style={styles.mascotImage}
            resizeMode="contain"
          />
        </View>

        {/* Placeholder for lessons */}
        <View className="mt-8 rounded-2xl bg-lingua-bubble-blue p-4">
          <Text className="text-center font-poppins-semibold text-[16px] text-lingua-text">
            Your lessons will appear here
          </Text>
          <Text className="mt-2 text-center font-poppins text-[14px] text-lingua-muted">
            Start learning a new language!
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  logoImage: { width: 40, height: 40 },
  mascotImage: { width: 240, height: 279 },
});
