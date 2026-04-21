import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { GitChange } from '@/components/editor/SourceControlPanel';

interface ScmViewProps {
  changes: GitChange[];
  onCommit: (message: string) => void;
  onPush: () => void;
  onPull: () => void;
}

export function ScmView({ changes, onCommit, onPush, onPull }: ScmViewProps) {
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
    <View style={styles.container}>
      <FlatList
        data={changes}
        keyExtractor={(item) => item.id}
        style={styles.list}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={[styles.dot, { color: colorByType(item.type) }]}>●</Text>
            <Text style={styles.path} numberOfLines={1}>
              {item.path}
            </Text>
            <Text style={[styles.type, { color: colorByType(item.type) }]}>{item.type}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No changes.</Text>}
      />

      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Message"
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    gap: 10,
    backgroundColor: colors.surface1,
  },
  list: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.bg,
    maxHeight: 260,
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
    fontSize: 11,
  },
  type: {
    fontFamily: fonts.ui,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  empty: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 11,
    padding: 12,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: colors.bg,
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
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
    fontSize: 11,
  },
  primaryText: {
    color: colors.accent,
  },
});
