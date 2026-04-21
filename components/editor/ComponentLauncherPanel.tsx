import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';

import { colors, fonts } from '@/constants/theme';

type LaunchTarget =
  | 'commandPalette'
  | 'explorer'
  | 'terminal'
  | 'searchReplace'
  | 'projectSearch'
  | 'sourceControl'
  | 'settings'
  | 'quickNav'
  | 'remote'
  | 'configCenter'
  | 'aiChat'
  | 'aiActions'
  | 'helpConnect';

interface ComponentLauncherPanelProps {
  visible: boolean;
  onClose: () => void;
  onLaunch: (target: LaunchTarget) => void;
}

const ITEMS: { id: LaunchTarget; title: string; hint: string }[] = [
  { id: 'commandPalette', title: 'Command Palette', hint: 'Global launcher' },
  { id: 'explorer', title: 'File Explorer', hint: 'Drawer project tree' },
  { id: 'terminal', title: 'Terminal', hint: 'In-app terminal panel' },
  { id: 'searchReplace', title: 'Find & Replace', hint: 'In-file editing tool' },
  { id: 'projectSearch', title: 'Find in Files', hint: 'Search across open files' },
  { id: 'sourceControl', title: 'Source Control', hint: 'Changes + commit/push/pull' },
  { id: 'settings', title: 'Settings', hint: 'Minimap / ligatures / autosave' },
  { id: 'quickNav', title: 'Quick Navigation', hint: 'Go to line / symbol' },
  { id: 'remote', title: 'Remote Workspace', hint: 'Connect/disconnect remote' },
  { id: 'configCenter', title: 'Config Center', hint: 'MCP / skills / plugins / config JSON' },
  { id: 'aiChat', title: 'AI Chat', hint: 'Ask about code with context controls' },
  { id: 'aiActions', title: 'AI Inline Actions', hint: 'Explain / fix / refactor (approval flow)' },
  { id: 'helpConnect', title: 'Local Device Connect Help', hint: 'Expo Go connection steps' },
];

export function ComponentLauncherPanel({
  visible,
  onClose,
  onLaunch,
}: ComponentLauncherPanelProps) {
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Component Launcher</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.close}>Done</Text>
            </Pressable>
          </View>
          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {ITEMS.map((i) => (
              <Pressable
                key={i.id}
                style={styles.row}
                onPress={() => {
                  onLaunch(i.id);
                  onClose();
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{i.title}</Text>
                  <Text style={styles.rowHint}>{i.hint}</Text>
                </View>
                <Text style={styles.chev}>›</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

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
    color: colors.accent,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  list: {
    padding: 12,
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
    marginBottom: 10,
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
