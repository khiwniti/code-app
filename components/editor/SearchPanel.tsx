import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface SearchPanelProps {
  visible: boolean;
  onClose: () => void;
  onSearch: (query: string, replaceWith: string) => void;
}

export function SearchPanel({ visible, onClose, onSearch }: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const [replaceWith, setReplaceWith] = useState('');

  const handleRun = () => {
    onSearch(query, replaceWith);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardWrap}
        >
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.title}>Find and Replace</Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Find"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TextInput
              value={replaceWith}
              onChangeText={setReplaceWith}
              placeholder="Replace with"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.actions}>
              <Pressable onPress={onClose} style={styles.btn}>
                <Text style={styles.btnText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleRun} style={[styles.btn, styles.primaryBtn]}>
                <Text style={[styles.btnText, styles.primaryText]}>Run</Text>
              </Pressable>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  keyboardWrap: {
    width: '100%',
  },
  sheet: {
    backgroundColor: colors.surface2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: 14,
    gap: 10,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
    backgroundColor: colors.surface1,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  btn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  primaryBtn: {
    borderColor: colors.accent,
  },
  btnText: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  primaryText: {
    color: colors.accent,
  },
});
