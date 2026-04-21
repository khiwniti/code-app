import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
} from 'react-native';

import { fonts } from '@/constants/theme';

interface TerminalPanelProps {
  visible: boolean;
  output: string[];
  onClose: () => void;
  onClear: () => void;
  onRunCommand: (command: string) => void;
  promptUser?: string;
  promptPath?: string;
}

const DEFAULT_USER = 'runner@replit';
const DEFAULT_PATH = '~';

export function TerminalPanel({
  visible,
  output,
  onClose,
  onClear,
  onRunCommand,
  promptUser,
  promptPath,
}: TerminalPanelProps) {
  const PROMPT_USER = promptUser ?? DEFAULT_USER;
  const PROMPT_PATH = promptPath ?? DEFAULT_PATH;
  const [command, setCommand] = useState('');
  const scrollRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (visible) {
      requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
    }
  }, [output, visible]);

  if (!visible) return null;

  const runCommand = () => {
    const trimmed = command.trim();
    if (!trimmed) return;
    onRunCommand(trimmed);
    setCommand('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleBar}>
        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: '#ff5f56' }]} />
          <View style={[styles.dot, { backgroundColor: '#ffbd2e' }]} />
          <View style={[styles.dot, { backgroundColor: '#27c93f' }]} />
        </View>
        <Text style={styles.titleText}>Termux — bash</Text>
        <View style={styles.actions}>
          <Pressable onPress={onClear} hitSlop={8}>
            <Text style={styles.actionText}>clear</Text>
          </Pressable>
          <Pressable onPress={onClose} hitSlop={8}>
            <Text style={styles.actionText}>✕</Text>
          </Pressable>
        </View>
      </View>

      <Pressable style={styles.screen} onPress={() => inputRef.current?.focus()}>
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {output.map((line, index) => {
            if (line.startsWith('$ ')) {
              const cmd = line.slice(2);
              return (
                <Text key={index} style={styles.outputLine}>
                  <Text style={styles.promptUser}>{PROMPT_USER}</Text>
                  <Text style={styles.promptColon}>:</Text>
                  <Text style={styles.promptPath}>{PROMPT_PATH}</Text>
                  <Text style={styles.promptDollar}>{' $ '}</Text>
                  <Text style={styles.promptCmd}>{cmd}</Text>
                </Text>
              );
            }
            return (
              <Text key={index} style={styles.outputLine}>
                {line || ' '}
              </Text>
            );
          })}

          <View style={styles.promptLine}>
            <Text style={styles.outputLine}>
              <Text style={styles.promptUser}>{PROMPT_USER}</Text>
              <Text style={styles.promptColon}>:</Text>
              <Text style={styles.promptPath}>{PROMPT_PATH}</Text>
              <Text style={styles.promptDollar}>{' $ '}</Text>
            </Text>
            <TextInput
              ref={inputRef}
              value={command}
              onChangeText={setCommand}
              style={styles.inlineInput}
              onSubmitEditing={runCommand}
              returnKeyType="send"
              blurOnSubmit={false}
              autoCorrect={false}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              selectionColor="#33ff33"
              placeholder=""
            />
          </View>
        </ScrollView>
      </Pressable>
    </View>
  );
}

const GREEN = '#33ff66';
const USER_COLOR = '#7fff7f';
const PATH_COLOR = '#4fc3ff';
const OUT_COLOR = '#d0d0d0';

const styles = StyleSheet.create({
  container: {
    height: 340,
    borderTopWidth: 1,
    borderTopColor: '#111111',
    backgroundColor: '#000000',
  },
  titleBar: {
    height: 30,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#0a0a0a',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    width: 70,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  titleText: {
    color: '#bdbdbd',
    fontFamily: fonts.code,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    width: 70,
    justifyContent: 'flex-end',
  },
  actionText: {
    color: '#9e9e9e',
    fontFamily: fonts.code,
    fontSize: 11,
  },
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    paddingBottom: 12,
  },
  outputLine: {
    color: OUT_COLOR,
    fontFamily: fonts.code,
    fontSize: 12,
    lineHeight: 18,
  },
  promptLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    minHeight: 20,
  },
  promptUser: {
    color: USER_COLOR,
    fontFamily: fonts.code,
    fontSize: 12,
    fontWeight: '700',
  },
  promptColon: {
    color: '#ffffff',
    fontFamily: fonts.code,
    fontSize: 12,
  },
  promptPath: {
    color: PATH_COLOR,
    fontFamily: fonts.code,
    fontSize: 12,
    fontWeight: '700',
  },
  promptDollar: {
    color: GREEN,
    fontFamily: fonts.code,
    fontSize: 12,
    fontWeight: '700',
  },
  promptCmd: {
    color: '#ffffff',
    fontFamily: fonts.code,
    fontSize: 12,
  },
  inlineInput: {
    flex: 1,
    color: '#ffffff',
    fontFamily: fonts.code,
    fontSize: 12,
    padding: 0,
    margin: 0,
    minWidth: 80,
    outlineWidth: 0,
  } as any,
});
