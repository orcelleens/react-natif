import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { images } from "@/constants/images";

export default function Onboarding() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Logo */}
        <View style={styles.logoRow}>
          <Image
            source={images.mascotLogo}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.logoText}>polygo</Text>
        </View>

        {/* Heading */}
        <Text style={styles.heading}>
          Your AI language{" "}
          <Text style={styles.headingAccent}>teacher.</Text>
        </Text>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Real conversations, personalized lessons, anytime, anywhere.
        </Text>

        {/* Mascot + speech bubbles */}
        <View style={styles.mascotArea}>
          <View style={styles.mascotWrap}>
            <Image
              source={images.mascotWelcomeCropped}
              style={styles.mascotImage}
              resizeMode="contain"
            />

            <View style={[styles.bubble, styles.bubbleHello]}>
              <Text style={[styles.bubbleText, styles.bubbleTextDark]}>
                Hello!
              </Text>
              <View style={[styles.tail, styles.tailBlue]} />
            </View>

            <View style={[styles.bubble, styles.bubbleHola]}>
              <Text style={[styles.bubbleText, styles.bubbleTextPurple]}>
                ¡Hola!
              </Text>
              <View style={[styles.tail, styles.tailPurple]} />
            </View>

            <View style={[styles.bubble, styles.bubbleNihao]}>
              <Text style={[styles.bubbleText, styles.bubbleTextRed]}>
                你好！
              </Text>
              <View style={[styles.tail, styles.tailPeach]} />
            </View>
          </View>
        </View>

        {/* Get Started */}
        <TouchableOpacity style={styles.button} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Get Started</Text>
          <Text style={styles.buttonChevron}>›</Text>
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
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  logoImage: {
    width: 48,
    height: 48,
  },
  logoText: {
    fontFamily: "Poppins-Bold",
    fontSize: 36,
    color: "#0D132B",
  },
  heading: {
    fontFamily: "Poppins-Bold",
    fontSize: 32,
    lineHeight: 38,
    color: "#0D132B",
    marginTop: 32,
  },
  headingAccent: {
    color: "#6C4EF5",
  },
  subtitle: {
    fontFamily: "Poppins",
    fontSize: 16,
    lineHeight: 24,
    color: "#6B7280",
    marginTop: 12,
  },
  mascotArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  mascotWrap: {
    position: "relative",
    width: 300,
    height: 320,
    alignItems: "center",
    justifyContent: "center",
  },
  mascotImage: {
    width: 240,
    height: 279,
  },
  bubble: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    zIndex: 10,
  },
  bubbleHello: {
    left: 0,
    top: 8,
    backgroundColor: "#EAF2FF",
    transform: [{ rotate: "-6deg" }],
  },
  bubbleHola: {
    right: 0,
    top: 0,
    backgroundColor: "#F1EBFF",
    transform: [{ rotate: "3deg" }],
  },
  bubbleNihao: {
    right: -4,
    top: 120,
    backgroundColor: "#FFF1E6",
    transform: [{ rotate: "3deg" }],
  },
  bubbleText: {
    fontFamily: "Poppins-SemiBold",
    fontSize: 18,
  },
  bubbleTextDark: {
    color: "#0D132B",
  },
  bubbleTextPurple: {
    color: "#6C4EF5",
  },
  bubbleTextRed: {
    color: "#FF4D4F",
  },
  tail: {
    position: "absolute",
    bottom: -5,
    left: 22,
    width: 12,
    height: 12,
    transform: [{ rotate: "45deg" }],
    borderBottomRightRadius: 3,
  },
  tailBlue: {
    backgroundColor: "#EAF2FF",
  },
  tailPurple: {
    backgroundColor: "#F1EBFF",
  },
  tailPeach: {
    backgroundColor: "#FFF1E6",
  },
  button: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#6C4EF5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontFamily: "Poppins-SemiBold",
    fontSize: 18,
    color: "#FFFFFF",
  },
  buttonChevron: {
    position: "absolute",
    right: 24,
    fontFamily: "Poppins-SemiBold",
    fontSize: 24,
    color: "#FFFFFF",
  },
});
