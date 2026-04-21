import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface ConflictResolutionPanelProps {
  visible: boolean;
  onKeepLocal: () => void;
  onDiscardLocal: () => void;
}

export function ConflictResolutionPanel({
  visible,
  onKeepLocal,
  onDiscardLocal,
}: ConflictResolutionPanelProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <Text style={styles.title}>Unsynced local changes detected</Text>
          <Text style={styles.body}>
            You are connecting to a remote workspace while local drafts are pending. Choose how to
            resolve this state.
          </Text>
          <View style={styles.actions}>
            <Pressable onPress={onDiscardLocal} style={styles.btn}>
              <Text style={styles.btnText}>Discard Local</Text>
            </Pressable>
            <Pressable onPress={onKeepLocal} style={[styles.btn, styles.primaryBtn]}>
              <Text style={[styles.btnText, styles.primaryText]}>Keep Local Drafts</Text>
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
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  panel: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    backgroundColor: colors.surface2,
    gap: 10,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
  },
  body: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 12,
    lineHeight: 18,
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
