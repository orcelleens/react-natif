import "../../global.css";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import * as SplashScreen from "expo-splash-screen";

// Import font files from @expo-google-fonts packages
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";

import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";

import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from "@expo-google-fonts/jetbrains-mono";

// Poppins - brand font (local TTFs from assets)
const PoppinsRegular = require("../../assets/assets/fonts/Poppins-Regular.ttf");
const PoppinsMedium = require("../../assets/assets/fonts/Poppins-Medium.ttf");
const PoppinsSemiBold = require("../../assets/assets/fonts/Poppins-SemiBold.ttf");
const PoppinsBold = require("../../assets/assets/fonts/Poppins-Bold.ttf");

SplashScreen.preventAutoHideAsync();

const fontMap = {
  // Inter - Primary sans font
  'Inter': Inter_400Regular,
  'Inter-Medium': Inter_500Medium,
  'Inter-SemiBold': Inter_600SemiBold,
  'Inter-Bold': Inter_700Bold,

  // Space Grotesk - Display/heading font
  'SpaceGrotesk': SpaceGrotesk_400Regular,
  'SpaceGrotesk-Medium': SpaceGrotesk_500Medium,
  'SpaceGrotesk-SemiBold': SpaceGrotesk_600SemiBold,
  'SpaceGrotesk-Bold': SpaceGrotesk_700Bold,

  // JetBrains Mono - Monospace font
  'JetBrainsMono': JetBrainsMono_400Regular,
  'JetBrainsMono-Medium': JetBrainsMono_500Medium,

  // Poppins - Polygo brand font
  'Poppins': PoppinsRegular,
  'Poppins-Medium': PoppinsMedium,
  'Poppins-SemiBold': PoppinsSemiBold,
  'Poppins-Bold': PoppinsBold,
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fontMap);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6345fc" />
        <Text style={styles.loadingText}>Loading fonts...</Text>
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a1230',
  },
  loadingText: {
    marginTop: 16,
    color: '#94a3b8',
    fontSize: 14,
  },
});
