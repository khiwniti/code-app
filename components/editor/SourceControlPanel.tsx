import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  TextInput,
} from 'react-native';

import { colors, fonts } from '@/constants/theme';

export interface GitChange {
  id: string;
  path: string;
  type: 'modified' | 'added' | 'deleted';
}

interface SourceControlPanelProps {
  visible: boolean;
  changes: GitChange[];
  onClose: () => void;
  onCommit: (message: string) => void;
  onPush: () => void;
  onPull: () => void;
}

export function SourceControlPanel({
  visible,
  changes,
  onClose,
  onCommit,
  onPush,
  onPull,
}: SourceControlPanelProps) {
  const [message, setMessage] = useState('');

  const colorByType = (type: GitChange['type']) => {
    if (type === 'added') return colors.added;
    if (type === 'deleted') return colors.number;
    return colors.modified;
  };

  const doCommit = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    onCommit(trimmed);
    setMessage('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Source Control</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.close}>Close</Text>
            </Pressable>
          </View>

          <FlatList
            data={changes}
            keyExtractor={(item) => item.id}
            style={styles.list}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <Text style={[styles.dot, { color: colorByType(item.type) }]}>●</Text>
                <Text style={styles.path}>{item.path}</Text>
                <Text style={[styles.type, { color: colorByType(item.type) }]}>
                  {item.type}
                </Text>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.empty}>No changes in working tree.</Text>
            }
          />

          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Commit message"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          <View style={styles.actions}>
            <Pressable onPress={onPull} style={styles.btn}>
              <Text style={styles.btnText}>Pull</Text>
            </Pressable>
            <Pressable onPress={onPush} style={styles.btn}>
              <Text style={styles.btnText}>Push</Text>
            </Pressable>
            <Pressable onPress={doCommit} style={[styles.btn, styles.primaryBtn]}>
              <Text style={[styles.btnText, styles.primaryText]}>Commit</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  panel: {
    backgroundColor: colors.surface2,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: 12,
    maxHeight: '72%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
  },
  close: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  list: {
    maxHeight: 220,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface1,
    marginBottom: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dot: {
    fontSize: 10,
  },
  path: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
  },
  type: {
    fontFamily: fonts.ui,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  empty: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 12,
    padding: 12,
    textAlign: 'center',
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
    marginBottom: 10,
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
    paddingHorizontal: 10,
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
