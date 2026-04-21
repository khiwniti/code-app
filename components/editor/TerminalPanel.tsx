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
        <Text style={styles.title}>TERMINAL</Text>
        <View style={styles.actions}>
          <Pressable onPress={onClear} style={styles.actionBtn}>
            <Text style={styles.actionText}>Clear</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.actionBtn}>
            <Text style={styles.actionText}>Close</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.output}>
        {output.map((line, index) => (
          <Text key={`${line}-${index}`} style={styles.outputLine}>
            {line}
          </Text>
        ))}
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
    height: 220,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface1,
  },
  header: {
    height: 38,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface2,
  },
  title: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
    letterSpacing: 1.1,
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
  },
  outputLine: {
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
    marginBottom: 4,
  },
  inputRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  prompt: {
    color: colors.accent,
    fontFamily: fonts.code,
    fontSize: 12,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
    paddingVertical: 0,
  },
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
