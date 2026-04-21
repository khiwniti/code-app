import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { AiInlineAction } from '@/types/ai';

const ACTIONS: { id: AiInlineAction; label: string; hint: string }[] = [
  { id: 'explain', label: 'Explain', hint: 'Explain the current file/selection' },
  { id: 'refactor', label: 'Refactor', hint: 'Suggest a small refactor' },
  { id: 'fix', label: 'Fix error', hint: 'Try a quick fix' },
  { id: 'addComments', label: 'Add comments', hint: 'Add helpful comments' },
  { id: 'generateTests', label: 'Generate tests', hint: 'Create a test stub' },
];

interface AiInlineActionsSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (action: AiInlineAction) => void;
}

export function AiInlineActionsSheet({
  visible,
  onClose,
  onSelect,
}: AiInlineActionsSheetProps) {
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>AI actions</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.close}>Close</Text>
            </Pressable>
          </View>

          {ACTIONS.map((a) => (
            <Pressable
              key={a.id}
              style={styles.row}
              onPress={() => {
                onSelect(a.id);
                onClose();
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{a.label}</Text>
                <Text style={styles.rowHint}>{a.hint}</Text>
              </View>
              <Text style={styles.chev}>›</Text>
            </Pressable>
          ))}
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
  sheet: {
    backgroundColor: colors.surface2,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: colors.surface1,
    gap: 10,
  },
  rowTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 12,
    marginBottom: 2,
  },
  rowHint: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 10,
  },
  chev: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 18,
    lineHeight: 18,
  },
});
