/**
 * Design System Demo Component
 * Shows all the design tokens in action
 * Use this to verify the design system is working correctly
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { cn } from '@/lib/cn';

export default function DesignSystemDemo() {
  return (
    <ScrollView className="flex-1 bg-background-primary" contentContainerStyle={styles.container}>
      {/* Color Palette */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Color Palette</Text>

        <View style={styles.colorRow}>
          {['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'].map((shade) => (
            <View key={shade} style={styles.colorSwatch}>
              <View style={[styles.swatch, { backgroundColor: `var(--color-primary-${shade})` }]} />
              <Text className="textStyles.caption mt-1 text-center">{shade}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Semantic Colors */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Semantic Colors</Text>
        <View style={styles.colorGrid}>
          {[
            { name: 'Background Primary', color: 'var(--color-background-primary)' },
            { name: 'Background Secondary', color: 'var(--color-background-secondary)' },
            { name: 'Background Card', color: 'var(--color-background-card)' },
            { name: 'Foreground Primary', color: 'var(--color-foreground-primary)' },
            { name: 'Foreground Secondary', color: 'var(--color-foreground-secondary)' },
            { name: 'Border Light', color: 'var(--color-border-light)' },
            { name: 'Border Medium', color: 'var(--color-border-medium)' },
          ].map(({ name, color }) => (
            <View key={name} style={styles.semanticSwatch}>
              <View style={[styles.swatch, { backgroundColor: color }]} />
              <Text className="textStyles.caption mt-1 text-center">{name}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Typography */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Typography</Text>
        <View style={styles.typoGrid}>
          {[
            { style: 'textStyles.h1', label: 'H1 - Display' },
            { style: 'textStyles.h2', label: 'H2 - Display' },
            { style: 'textStyles.h3', label: 'H3 - Display' },
            { style: 'textStyles.h4', label: 'H4 - Display' },
            { style: 'textStyles.h5', label: 'H5 - Display' },
            { style: 'textStyles.h6', label: 'H6 - Display' },
            { style: 'textStyles.body-lg', label: 'Body Large' },
            { style: 'textStyles.body', label: 'Body' },
            { style: 'textStyles.body-sm', label: 'Body Small' },
            { style: 'textStyles.label', label: 'Label' },
            { style: 'textStyles.caption', label: 'Caption' },
            { style: 'textStyles.overline', label: 'Overline' },
          ].map(({ style, label }) => (
            <View key={label} style={styles.typoItem}>
              <Text className={cn(style, 'textStyles.body')}>{label}</Text>
              <Text className={cn(style, 'mt-1')}>The quick brown fox jumps</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Buttons</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity className={cn('btn-primary btn', 'px-6 py-3')}>
            <Text className="btn">Primary</Text>
          </TouchableOpacity>
          <TouchableOpacity className={cn('btn-secondary btn', 'px-6 py-3')}>
            <Text className="btn">Secondary</Text>
          </TouchableOpacity>
          <TouchableOpacity className={cn('btn-accent btn', 'px-6 py-3')}>
            <Text className="btn">Accent</Text>
          </TouchableOpacity>
          <TouchableOpacity className={cn('btn-success btn', 'px-6 py-3')}>
            <Text className="btn">Success</Text>
          </TouchableOpacity>
          <TouchableOpacity className={cn('btn-ghost btn', 'px-6 py-3')}>
            <Text className="btn">Ghost</Text>
          </TouchableOpacity>
          <TouchableOpacity className={cn('btn-outline btn', 'px-6 py-3')}>
            <Text className="btn">Outline</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Badges */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Badges</Text>
        <View style={styles.badgeRow}>
          <Text className="badge-primary">Primary</Text>
          <Text className="badge-accent">Accent</Text>
          <Text className="badge-success">Success</Text>
          <Text className="badge-error">Error</Text>
        </View>
      </View>

      {/* Cards */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Cards</Text>
        <View className="card-base p-4" style={styles.card}>
          <Text className="textStyles.h5 mb-2">Card Base</Text>
          <Text className="textStyles.body text-foreground-secondary">
            This is a base card with dark theme styling.
          </Text>
        </View>
        <View className="card-elevated p-4 mt-3" style={styles.card}>
          <Text className="textStyles.h5 mb-2">Card Elevated</Text>
          <Text className="textStyles.body text-foreground-secondary">
            This is an elevated card with stronger shadow.
          </Text>
        </View>
      </View>

      {/* Inputs */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Input</Text>
        <TextInput className="input-base" placeholder="Enter text..." style={[styles.input, { height: 48 }]} />
        <TextInput className="input-base mt-3" placeholder="Disabled input" style={[styles.input, { height: 48 }]} editable={false} />
      </View>

      {/* Shadows */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Shadows</Text>
        <View style={styles.shadowRow}>
          {['sm', 'md', 'lg', 'xl', '2xl', 'dark-sm', 'dark-md', 'dark-lg', 'dark-xl'].map((shadow) => (
            <View key={shadow} style={styles.shadowBox}>
              <View style={[styles.shadowInner, styles[`shadow${shadow.charAt(0).toUpperCase() + shadow.slice(1)}` as keyof typeof styles]]} />
              <Text className="textStyles.caption mt-1 text-center">{shadow}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Spacing */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Spacing Scale</Text>
        <View style={styles.spacingRow}>
          {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((space) => (
            <View key={space} style={styles.spacingBox}>
              <View style={[styles.spacingBar, { backgroundColor: 'var(--color-primary-500)' }, { height: space * 4 }]} />
              <Text className="textStyles.caption mt-1 text-center">{space}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Border Radius */}
      <View style={styles.section}>
        <Text className="textStyles.h3 mb-4">Border Radius</Text>
        <View style={styles.radiusRow}>
          {['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'full'].map((radius) => (
            <View key={radius} style={styles.radiusBox}>
              <View style={[styles.radiusInner, styles[`radius${radius.charAt(0).toUpperCase() + radius.slice(1)}` as keyof typeof styles], { backgroundColor: 'var(--color-primary-500)' }]} />
              <Text className="textStyles.caption mt-1 text-center">{radius}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 32,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorSwatch: {
    width: 36,
    alignItems: 'center',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  semanticSwatch: {
    width: 100,
    alignItems: 'center',
  },
  swatch: {
    width: '100%',
    height: 48,
    borderRadius: 8,
  },
  typoGrid: {
    gap: 16,
  },
  typoItem: {
    gap: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    // card styles applied via className
  },
  shadowRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  shadowBox: {
    width: 80,
    alignItems: 'center',
  },
  shadowInner: {
    width: 60,
    height: 60,
    backgroundColor: '#0d1739',
    borderRadius: 12,
  },
  shadowSm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1,
  },
  shadowMd: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  shadowLg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
  shadowXl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    elevation: 12,
  },
  shadow2xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 0.25,
    shadowRadius: 50,
    elevation: 16,
  },
  shadowDarkSm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  shadowDarkMd: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  shadowDarkLg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 12,
  },
  shadowDarkXl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 25,
    elevation: 16,
  },
  spacingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: 8,
  },
  spacingBox: {
    alignItems: 'center',
  },
  spacingBar: {
    width: 24,
    borderRadius: 4,
  },
  radiusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  radiusBox: {
    width: 60,
    alignItems: 'center',
  },
  radiusInner: {
    width: 60,
    height: 60,
  },
  radiusNone: { borderRadius: 0 },
  radiusXs: { borderRadius: 2 },
  radiusSm: { borderRadius: 4 },
  radiusMd: { borderRadius: 6 },
  radiusLg: { borderRadius: 8 },
  radiusXl: { borderRadius: 12 },
  radius2xl: { borderRadius: 16 },
  radius3xl: { borderRadius: 24 },
  radiusFull: { borderRadius: 9999 },
  input: {
    // input styles applied via className
  },
});