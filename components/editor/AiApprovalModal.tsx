import React from 'react';
import { Modal, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { AiEditProposal } from '@/types/ai';

interface AiApprovalModalProps {
  visible: boolean;
  proposal: AiEditProposal | null;
  onApprove: () => void;
  onReject: () => void;
}

export function AiApprovalModal({
  visible,
  proposal,
  onApprove,
  onReject,
}: AiApprovalModalProps) {
  if (!visible || !proposal) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Approve AI edit</Text>
            <Pressable onPress={onReject}>
              <Text style={styles.close}>Cancel</Text>
            </Pressable>
          </View>

          <Text style={styles.subtitle}>{proposal.title}</Text>
          <Text style={styles.summary}>{proposal.summary}</Text>

          <View style={styles.diffWrap}>
            <Text style={styles.diffLabel}>Before</Text>
            <ScrollView style={styles.codeBox}>
              <Text style={styles.code}>{proposal.before}</Text>
            </ScrollView>
            <Text style={[styles.diffLabel, { marginTop: 10 }]}>After</Text>
            <ScrollView style={styles.codeBox}>
              <Text style={styles.code}>{proposal.after}</Text>
            </ScrollView>
          </View>

          <View style={styles.actions}>
            <Pressable onPress={onReject} style={styles.btn}>
              <Text style={styles.btnText}>Reject</Text>
            </Pressable>
            <Pressable onPress={onApprove} style={[styles.btn, styles.primaryBtn]}>
              <Text style={[styles.btnText, styles.primaryText]}>Apply</Text>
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
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 16,
  },
  panel: {
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: 'hidden',
    maxHeight: '90%',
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
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  subtitle: {
    paddingHorizontal: 12,
    paddingTop: 10,
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  summary: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 8,
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  diffWrap: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  diffLabel: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 11,
    marginBottom: 6,
  },
  codeBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.bg,
    maxHeight: 160,
    padding: 10,
  },
  code: {
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 11,
    lineHeight: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface1,
  },
  btn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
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
