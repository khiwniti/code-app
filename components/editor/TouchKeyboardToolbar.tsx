import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { colors } from '@/constants/theme';

interface TouchKeyboardToolbarProps {
  onKeyPress: (key: string) => void;
}

const KEYS = [
  { label: '⇥', value: 'tab', width: 44 },
  { label: '{', value: '{', width: 32 },
  { label: '}', value: '}', width: 32 },
  { label: '[', value: '[', width: 32 },
  { label: ']', value: ']', width: 32 },
  { label: '(', value: '(', width: 32 },
  { label: ')', value: ')', width: 32 },
  { label: ';', value: ';', width: 32 },
  { label: '/', value: '/', width: 32 },
  { label: "'", value: "'", width: 32 },
  { label: '"', value: '"', width: 32 },
  { label: '=', value: '=', width: 32 },
  { label: '←', value: 'left', width: 36 },
  { label: '→', value: 'right', width: 36 },
  { label: '↑', value: 'up', width: 36 },
  { label: '↓', value: 'down', width: 36 },
  { label: '⌘', value: 'cmd', width: 36 },
];

export function TouchKeyboardToolbar({ onKeyPress }: TouchKeyboardToolbarProps) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="always"
      >
        {KEYS.map((key) => (
          <TouchableOpacity
            key={key.value}
            onPress={() => onKeyPress(key.value)}
            style={[styles.key, { width: key.width }]}
            activeOpacity={0.6}
          >
            <Text style={styles.keyLabel}>{key.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    height: 44,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 4,
  },
  key: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    marginVertical: 6,
  },
  keyLabel: {
    fontSize: 13,
    color: colors.textPrimary,
    fontFamily: 'SpaceMono-Regular',
    lineHeight: 16,
  },
});
