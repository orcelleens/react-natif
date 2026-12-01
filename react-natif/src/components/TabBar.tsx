import { use, useEffect, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  type LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  BottomTabBarHeightCallbackContext,
  type BottomTabBarProps,
} from "expo-router/js-tabs";
import { PlatformPressable, useLinkBuilder } from "expo-router/react-navigation";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import TabIcon from "@/components/TabIcon";
import {
  TAB_BAR_BOTTOM_MARGIN,
  TAB_BAR_INDICATOR_SIZE,
  TABS,
  type TabItem,
} from "@/constants/tabs";
import { colors, shadows } from "@/theme";

/** The circle moves across the screen, so it eases in and out (never a bounce). */
const INDICATOR_TRANSITION = {
  duration: 320,
  easing: Easing.bezier(0.77, 0, 0.175, 1),
};

/**
 * Distance (px) between the circle's centre and a tab's centre over which that tab
 * transitions between its inactive and active look.
 */
const COVERAGE_RANGE = [0, 26];

/** The white icon starts slightly small and grows into place as the circle arrives. */
const ACTIVE_ICON_MIN_SCALE = 0.8;

interface TabLayout {
  x: number;
  width: number;
}

/**
 * Custom floating bottom tab bar (05-home-and-tab-navigation.png).
 *
 * - The selected tab sits inside a purple circle that shows the icon only.
 * - Every other tab shows its icon and label.
 * - The circle is a single absolutely positioned view whose `translateX` is a shared
 *   value, so switching tabs animates it between tabs on the UI thread.
 */
export default function TabBar({
  state,
  insets,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const reduceMotion = useReducedMotion();
  const { buildHref } = useLinkBuilder();

  // Lets screens read the real height of this bar through `useBottomTabBarHeight()`.
  const onHeightChange = use(BottomTabBarHeightCallbackContext);

  // Left edge of the circle inside the bar surface, driven on the UI thread.
  const indicatorX = useSharedValue(0);
  // Stays 0 until the first layout is measured so nothing is highlighted at the wrong spot.
  const isPositioned = useSharedValue(0);

  // Tab positions are measured once with onLayout, never per frame.
  const [layouts, setLayouts] = useState<Record<string, TabLayout>>({});
  const hasPlacedIndicator = useRef(false);

  const focusedRouteKey = state.routes[state.index]?.key;

  useEffect(() => {
    const layout = focusedRouteKey ? layouts[focusedRouteKey] : undefined;
    if (!layout) {
      return;
    }

    const target = layout.x + layout.width / 2 - TAB_BAR_INDICATOR_SIZE / 2;

    if (!hasPlacedIndicator.current || reduceMotion) {
      // First placement (or reduced motion): jump, don't animate.
      indicatorX.set(target);
      hasPlacedIndicator.current = true;
    } else {
      indicatorX.set(withTiming(target, INDICATOR_TRANSITION));
    }

    isPositioned.set(1);
  }, [focusedRouteKey, indicatorX, isPositioned, layouts, reduceMotion]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.get() }],
    opacity: isPositioned.get(),
  }));

  const handleTabLayout = (routeKey: string) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setLayouts((current) => {
      const previous = current[routeKey];
      if (previous && previous.x === x && previous.width === width) {
        return current;
      }
      return { ...current, [routeKey]: { x, width } };
    });
  };

  const handleTabPress = (routeKey: string) => {
    const event = emitter.emit({
      type: "tabPress",
      target: routeKey,
      canPreventDefault: true,
    });

    if (routeKey !== focusedRouteKey && !event.defaultPrevented) {
      navigateToTab(routeKey);
    }
  };

  return (
    <View
      className="tab-bar"
      accessibilityRole={Platform.OS === "web" ? "navigation" : undefined}
      accessibilityLabel={Platform.OS === "web" ? "Main navigation" : undefined}
      style={{ paddingBottom: insets.bottom }}
      onLayout={(event) => onHeightChange?.(event.nativeEvent.layout.height)}
    >
      <View className="tab-bar__surface" style={styles.surface}>
        <Animated.View style={[styles.indicator, indicatorStyle]} />

        {state.routes.map((route, index) => {
          const tab = TABS.find((item) => item.name === route.name);
          if (!tab) {
            return null;
          }

          const layout = layouts[route.key];

          return (
            <TabBarButton
              key={route.key}
              tab={tab}
              isFocused={index === state.index}
              href={Platform.OS === "web" ? buildHref(route.name, route.params) : undefined}
              centerX={layout ? layout.x + layout.width / 2 : null}
              indicatorX={indicatorX}
              isPositioned={isPositioned}
              onLayout={handleTabLayout(route.key)}
              onPress={() => handleTabPress(route.key)}
            />
          );
        })}
      </View>
    </View>
  );
}

interface TabBarButtonProps {
  tab: TabItem;
  isFocused: boolean;
  href?: string;
  /** Horizontal centre of this tab inside the bar surface; null until measured. */
  centerX: number | null;
  indicatorX: SharedValue<number>;
  isPositioned: SharedValue<number>;
  onLayout: (event: LayoutChangeEvent) => void;
  onPress: () => void;
}

function TabBarButton({
  tab,
  isFocused,
  href,
  centerX,
  indicatorX,
  isPositioned,
  onLayout,
  onPress,
}: TabBarButtonProps) {
  // How much the circle covers this tab: 1 while it sits on the tab, 0 when away.
  // Derived from the same shared value the circle animates with, so both looks below
  // stay in sync with the circle while it travels instead of switching abruptly.
  const coverage = useDerivedValue(() => {
    if (centerX === null || isPositioned.get() === 0) {
      return 0;
    }
    const distance = Math.abs(
      indicatorX.get() + TAB_BAR_INDICATOR_SIZE / 2 - centerX
    );
    return interpolate(distance, COVERAGE_RANGE, [1, 0], Extrapolation.CLAMP);
  });

  // Inactive look: slate icon + label. Fades out as the circle arrives.
  const inactiveStyle = useAnimatedStyle(() => ({ opacity: 1 - coverage.get() }));

  // Active look: white icon without a label, growing into place with the circle.
  const activeStyle = useAnimatedStyle(() => {
    const covered = coverage.get();
    return {
      opacity: covered,
      transform: [
        { scale: ACTIVE_ICON_MIN_SCALE + (1 - ACTIVE_ICON_MIN_SCALE) * covered },
      ],
    };
  });

  const content = (
    <>
      <Animated.View style={[styles.stack, inactiveStyle]}>
        <View className="tab-bar__icon">
          <TabIcon name={tab.name} />
        </View>
        <Text className="tab-bar__label" numberOfLines={1}>
          {tab.label}
        </Text>
      </Animated.View>

      <Animated.View style={[styles.activeIcon, activeStyle]}>
        <TabIcon name={tab.name} active />
      </Animated.View>
    </>
  );

  if (Platform.OS === "web") {
    return (
      <PlatformPressable
        href={href}
        onLayout={onLayout}
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={tab.label}
        aria-current={isFocused ? "page" : undefined}
        className="tab-bar__item"
        pressOpacity={0.85}
      >
        {content}
      </PlatformPressable>
    );
  }

  return (
    <Pressable
      onLayout={onLayout}
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={tab.label}
      accessibilityState={{ selected: isFocused }}
      className="tab-bar__item"
      style={({ pressed }) => (pressed ? styles.pressed : undefined)}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  surface: {
    marginBottom: TAB_BAR_BOTTOM_MARGIN,
    boxShadow: shadows.floating,
  },
  indicator: {
    position: "absolute",
    // Same as the `pt-1.5` top padding of `tab-bar__surface`, so the circle is
    // centred on the icon slot of whichever tab it sits on.
    top: 6,
    left: 0,
    width: TAB_BAR_INDICATOR_SIZE,
    height: TAB_BAR_INDICATOR_SIZE,
    borderRadius: TAB_BAR_INDICATOR_SIZE / 2,
    backgroundColor: colors.primary.purple,
    boxShadow: shadows.primary,
  },
  stack: {
    alignItems: "center",
  },
  activeIcon: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: TAB_BAR_INDICATOR_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
});
