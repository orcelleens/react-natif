import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { images } from "@/constants/images";

export default function Onboarding() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View className="flex-1 bg-white px-6 pt-4 pb-6">
        {/* Logo */}
        <View className="flex-row items-center justify-center gap-3">
          <Image
            source={images.mascotLogo}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text className="font-poppins-bold text-[36px] text-lingua-text">
            muolingo
          </Text>
        </View>

        {/* Heading */}
        <Text className="mt-8 font-poppins-bold text-[32px] leading-[38px] text-lingua-text">
          Your AI language{" "}
          <Text className="text-lingua-purple">teacher.</Text>
        </Text>

        {/* Subtitle */}
        <Text className="mt-3 font-poppins text-[16px] leading-6 text-lingua-muted">
          Real conversations, personalized lessons, anytime, anywhere.
        </Text>

        {/* Mascot + speech bubbles */}
        <View className="flex-1 items-center justify-center">
          <View className="relative h-[320px] w-[300px] items-center justify-center">
            <Image
              source={images.mascotWelcomeCropped}
              style={styles.mascotImage}
              resizeMode="contain"
            />

            <View className="onboarding-bubble left-0 top-2 z-10 -rotate-6 bg-lingua-bubble-blue">
              <Text className="font-poppins-semibold text-[18px] text-lingua-text">
                Hello!
              </Text>
              <View className="absolute -bottom-[5px] left-[22px] h-3 w-3 rotate-45 rounded-br-[3px] bg-lingua-bubble-blue" />
            </View>

            <View className="onboarding-bubble right-0 top-0 z-10 rotate-3 bg-lingua-bubble-purple">
              <Text className="font-poppins-semibold text-[18px] text-lingua-purple">
                ¡Hola!
              </Text>
              <View className="absolute -bottom-[5px] left-[22px] h-3 w-3 rotate-45 rounded-br-[3px] bg-lingua-bubble-purple" />
            </View>

            <View className="onboarding-bubble -right-1 top-[120px] z-10 rotate-3 bg-lingua-bubble-peach">
              <Text className="font-poppins-semibold text-[18px] text-lingua-error">
                你好！
              </Text>
              <View className="absolute -bottom-[5px] left-[22px] h-3 w-3 rotate-45 rounded-br-[3px] bg-lingua-bubble-peach" />
            </View>
          </View>
        </View>

        {/* Get Started */}
        <TouchableOpacity className="onboarding-button h-14" activeOpacity={0.85} onPress={() => router.push("/sign-up")}>
          <Text className="font-poppins-semibold text-[18px] text-white">
            Get Started
          </Text>
          <Text className="absolute right-6 font-poppins-semibold text-[24px] text-white">
            ›
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  // React Native Web applies intrinsic image dimensions inline, overriding CSS classes.
  logoImage: { width: 48, height: 48 },
  mascotImage: { width: 240, height: 279 },
});
