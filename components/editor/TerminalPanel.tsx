import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
} from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface TerminalPanelProps {
  visible: boolean;
  output: string[];
  onClose: () => void;
  onClear: () => void;
  onRunCommand: (command: string) => void;
}

export function TerminalPanel({
  visible,
  output,
  onClose,
  onClear,
  onRunCommand,
}: TerminalPanelProps) {
  const [command, setCommand] = useState('');

  if (!visible) return null;

  const runCommand = () => {
    const trimmed = command.trim();
    if (!trimmed) return;
    onRunCommand(trimmed);
    setCommand('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.tabRow}>
          <View style={styles.activeTab}>
            <Text style={styles.tabText}>bash</Text>
          </View>
          <Text style={styles.title}>TERMINAL</Text>
        </View>
        <View style={styles.actions}>
          <Pressable onPress={onClear} style={styles.actionBtn}>
            <Text style={styles.actionText}>Clear</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.actionBtn}>
            <Text style={styles.actionText}>✕</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.output} contentContainerStyle={{ paddingBottom: 8 }}>
        {output.map((line, index) => {
          const isCmd = line.startsWith('$ ') || line.startsWith('> ');
          return (
            <Text
              key={`${index}`}
              style={[styles.outputLine, isCmd && styles.cmdLine]}
            >
              {line}
            </Text>
          );
        })}
      </ScrollView>

      <View style={styles.inputRow}>
        <Text style={styles.prompt}>$</Text>
        <TextInput
          value={command}
          onChangeText={setCommand}
          placeholder="Type a command..."
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="none"
          onSubmitEditing={runCommand}
          returnKeyType="done"
        />
        <Pressable onPress={runCommand} style={styles.runBtn}>
          <Text style={styles.runText}>Run</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 320,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: '#000000',
  },
  header: {
    height: 32,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface2,
  },
  title: {
    color: colors.accent,
    fontFamily: fonts.code,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
  },
  actionText: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  output: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#000000',
  },
  outputLine: {
    color: '#d4d4d4',
    fontFamily: fonts.code,
    fontSize: 12,
    lineHeight: 18,
  },
  cmdLine: {
    color: '#4ec9b0',
  },
  tabRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  activeTab: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
  },
  tabText: {
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 11,
  },
  inputRow: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  prompt: {
    color: '#4ec9b0',
    fontFamily: fonts.code,
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    flex: 1,
    color: '#d4d4d4',
    fontFamily: fonts.code,
    fontSize: 12,
    paddingVertical: 0,
    outlineWidth: 0,
  } as any,
  runBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  runText: {
    color: colors.accent,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
});
