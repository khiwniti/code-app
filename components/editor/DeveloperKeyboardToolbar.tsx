import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';

type DevKey =
  | 'tab'
  | '{'
  | '}'
  | '['
  | ']'
  | '('
  | ')'
  | ';'
  | ':'
  | ','
  | '.'
  | '/'
  | '\\'
  | "'"
  | '"'
  | '='
  | '+'
  | '-'
  | '*'
  | '<'
  | '>'
  | '_'
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'save'
  | 'palette'
  | 'find'
  | 'terminal'
  | 'undo'
  | 'redo';

interface DeveloperKeyboardToolbarProps {
  visible: boolean;
  onKeyPress: (key: DevKey) => void;
}

const ROW1: { label: string; value: DevKey; width?: number }[] = [
  { label: 'Save', value: 'save', width: 56 },
  { label: '⌘P', value: 'palette', width: 56 },
  { label: 'Find', value: 'find', width: 56 },
  { label: 'Term', value: 'terminal', width: 56 },
  { label: 'Undo', value: 'undo', width: 56 },
  { label: 'Redo', value: 'redo', width: 56 },
  { label: '⇥', value: 'tab', width: 44 },
  { label: '←', value: 'left', width: 40 },
  { label: '→', value: 'right', width: 40 },
  { label: '↑', value: 'up', width: 40 },
  { label: '↓', value: 'down', width: 40 },
];

const ROW2: { label: string; value: DevKey; width?: number }[] = [
  { label: '{', value: '{' },
  { label: '}', value: '}' },
  { label: '[', value: '[' },
  { label: ']', value: ']' },
  { label: '(', value: '(' },
  { label: ')', value: ')' },
  { label: ';', value: ';' },
  { label: ':', value: ':' },
  { label: ',', value: ',' },
  { label: '.', value: '.' },
  { label: '=', value: '=' },
  { label: '+', value: '+' },
  { label: '-', value: '-' },
  { label: '*', value: '*' },
  { label: '/', value: '/' },
  { label: '\\', value: '\\' },
  { label: '<', value: '<' },
  { label: '>', value: '>' },
  { label: '_', value: '_' },
  { label: "'", value: "'" },
  { label: '"', value: '"' },
];

export function DeveloperKeyboardToolbar({ visible, onKeyPress }: DeveloperKeyboardToolbarProps) {
  if (!visible) return null;

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        keyboardShouldPersistTaps="always"
      >
        {ROW1.map((k) => (
          <Pressable
            key={k.value}
            onPress={() => onKeyPress(k.value)}
            style={[styles.key, k.width ? { width: k.width } : null]}
          >
            <Text style={styles.keyText}>{k.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        keyboardShouldPersistTaps="always"
      >
        {ROW2.map((k) => (
          <Pressable key={k.value} onPress={() => onKeyPress(k.value)} style={styles.key}>
            <Text style={styles.keyText}>{k.label}</Text>
          </Pressable>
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
    paddingVertical: 6,
    gap: 6,
  },
  row: {
    paddingHorizontal: 8,
    gap: 6,
    alignItems: 'center',
  },
  key: {
    height: 30,
    minWidth: 36,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.textPrimary,
  },
});

