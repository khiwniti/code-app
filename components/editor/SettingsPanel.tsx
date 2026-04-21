import React from 'react';
import { Modal, View, Text, StyleSheet, Pressable, Switch } from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface SettingsPanelProps {
  visible: boolean;
  useLigatures: boolean;
  showMinimap: boolean;
  autosaveEnabled: boolean;
  developerKeyboardEnabled: boolean;
  onClose: () => void;
  onToggleLigatures: () => void;
  onToggleMinimap: () => void;
  onToggleAutosave: () => void;
  onToggleDeveloperKeyboard: () => void;
}

export function SettingsPanel({
  visible,
  useLigatures,
  showMinimap,
  autosaveEnabled,
  developerKeyboardEnabled,
  onClose,
  onToggleLigatures,
  onToggleMinimap,
  onToggleAutosave,
  onToggleDeveloperKeyboard,
}: SettingsPanelProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Editor Settings</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.close}>Done</Text>
            </Pressable>
          </View>

          <View style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>Font Ligatures</Text>
              <Text style={styles.rowHint}>Enable code typography ligatures</Text>
            </View>
            <Switch value={useLigatures} onValueChange={onToggleLigatures} />
          </View>

          <View style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>Minimap</Text>
              <Text style={styles.rowHint}>Show minimap while editing</Text>
            </View>
            <Switch value={showMinimap} onValueChange={onToggleMinimap} />
          </View>

          <View style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>Autosave Drafts</Text>
              <Text style={styles.rowHint}>Persist unsaved changes automatically</Text>
            </View>
            <Switch value={autosaveEnabled} onValueChange={onToggleAutosave} />
          </View>

          <View style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>Developer Keyboard</Text>
              <Text style={styles.rowHint}>Extra coding keys for software keyboard</Text>
            </View>
            <Switch value={developerKeyboardEnabled} onValueChange={onToggleDeveloperKeyboard} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  panel: {
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: colors.surface1,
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
});
