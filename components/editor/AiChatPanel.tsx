import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  ScrollView,
  Switch,
} from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { AiChatMessage, AiContextControls, AiContextScope } from '@/types/ai';

const DEFAULT_CONTEXT: AiContextControls = {
  privacyMode: false,
  scopes: {
    selectedText: false,
    currentFile: true,
    openTabs: false,
    workspace: false,
    gitDiff: false,
    terminal: false,
  },
};

function scopeLabel(scope: AiContextScope): string {
  const map: Record<AiContextScope, string> = {
    selectedText: 'Selected text',
    currentFile: 'Current file',
    openTabs: 'Open tabs',
    workspace: 'Workspace',
    gitDiff: 'Git diff',
    terminal: 'Terminal output',
  };
  return map[scope];
}

interface AiChatPanelProps {
  visible: boolean;
  messages: AiChatMessage[];
  context: AiContextControls;
  onClose: () => void;
  onSend: (text: string, ctx: AiContextControls) => void;
  onChangeContext: (ctx: AiContextControls) => void;
  initialPrompt?: string | null;
}

export function AiChatPanel({
  visible,
  messages,
  context,
  onClose,
  onSend,
  onChangeContext,
  initialPrompt,
}: AiChatPanelProps) {
  const [text, setText] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (visible) {
      setText(initialPrompt ?? '');
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 0);
    }
  }, [visible, initialPrompt]);

  const scopes = useMemo(() => Object.keys(context.scopes) as AiContextScope[], [context]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>AI Chat</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.close}>Done</Text>
            </Pressable>
          </View>

          <View style={styles.contextBar}>
            <View style={styles.contextRow}>
              <Text style={styles.contextTitle}>Context</Text>
              <View style={styles.privacyRow}>
                <Text style={styles.contextSmall}>Privacy mode</Text>
                <Switch
                  value={context.privacyMode}
                  onValueChange={(v) => onChangeContext({ ...context, privacyMode: v })}
                />
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scopeScroll}>
              {scopes.map((s) => (
                <Pressable
                  key={s}
                  onPress={() =>
                    onChangeContext({
                      ...context,
                      scopes: { ...context.scopes, [s]: !context.scopes[s] },
                    })
                  }
                  style={[
                    styles.scopeChip,
                    context.scopes[s] ? styles.scopeChipOn : styles.scopeChipOff,
                  ]}
                >
                  <Text
                    style={[
                      styles.scopeChipText,
                      context.scopes[s] ? styles.scopeChipTextOn : styles.scopeChipTextOff,
                    ]}
                  >
                    {scopeLabel(s)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <ScrollView ref={scrollRef} style={styles.messages} showsVerticalScrollIndicator={false}>
            {messages.length === 0 ? (
              <Text style={styles.empty}>Ask about the current file, errors, or repo structure.</Text>
            ) : (
              messages.map((m) => (
                <View
                  key={m.id}
                  style={[
                    styles.msg,
                    m.role === 'user' ? styles.msgUser : styles.msgAssistant,
                  ]}
                >
                  <Text style={styles.msgRole}>{m.role.toUpperCase()}</Text>
                  <Text style={styles.msgText}>{m.text}</Text>
                </View>
              ))
            )}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Ask AI…"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
              multiline
            />
            <Pressable
              style={styles.sendBtn}
              onPress={() => {
                const trimmed = text.trim();
                if (!trimmed) return;
                onSend(trimmed, context);
                setText('');
              }}
            >
              <Text style={styles.sendText}>Send</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export const DEFAULT_AI_CONTEXT = DEFAULT_CONTEXT;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  panel: {
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: 'hidden',
    maxHeight: '92%',
  },
  header: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface1,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
  },
  close: {
    color: colors.accent,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  contextBar: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface1,
    gap: 8,
  },
  contextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contextTitle: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  contextSmall: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scopeScroll: {
    flexGrow: 0,
  },
  scopeChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
  },
  scopeChipOn: {
    borderColor: colors.accent,
    backgroundColor: 'rgba(0,212,255,0.08)',
  },
  scopeChipOff: {
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  scopeChipText: {
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  scopeChipTextOn: {
    color: colors.accent,
  },
  scopeChipTextOff: {
    color: colors.textSecondary,
  },
  messages: {
    padding: 12,
    maxHeight: 420,
  },
  empty: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 40,
  },
  msg: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  msgUser: {
    backgroundColor: colors.surface1,
  },
  msgAssistant: {
    backgroundColor: colors.bg,
  },
  msgRole: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 10,
    marginBottom: 4,
  },
  msgText: {
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 11,
    lineHeight: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface1,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
    backgroundColor: colors.surface2,
    maxHeight: 120,
  },
  sendBtn: {
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sendText: {
    color: colors.accent,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
});
