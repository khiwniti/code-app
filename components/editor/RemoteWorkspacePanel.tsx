import React, { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface RemoteWorkspacePanelProps {
  visible: boolean;
  connectedHost: string | null;
  onClose: () => void;
  onConnect: (host: string) => void;
  onDisconnect: () => void;
}

export function RemoteWorkspacePanel({
  visible,
  connectedHost,
  onClose,
  onConnect,
  onDisconnect,
}: RemoteWorkspacePanelProps) {
  const [hostInput, setHostInput] = useState('');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <Text style={styles.title}>Remote Workspace</Text>
          <Text style={styles.subtitle}>
            Connect to Codespaces or SSH-style remote workspace.
          </Text>

          <TextInput
            value={hostInput}
            onChangeText={setHostInput}
            placeholder="codespace://my-workspace or ssh://host"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={styles.btn}>
              <Text style={styles.btnText}>Close</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                const target = hostInput.trim();
                if (!target) return;
                onConnect(target);
                setHostInput('');
              }}
              style={[styles.btn, styles.primaryBtn]}
            >
              <Text style={[styles.btnText, styles.primaryText]}>Connect</Text>
            </Pressable>
          </View>

          <View style={styles.stateCard}>
            <Text style={styles.stateLabel}>Current session</Text>
            <Text style={styles.stateValue}>
              {connectedHost ? `Connected: ${connectedHost}` : 'Local workspace'}
            </Text>
            {connectedHost ? (
              <Pressable onPress={onDisconnect} style={styles.disconnectBtn}>
                <Text style={styles.disconnectText}>Disconnect Remote</Text>
              </Pressable>
            ) : null}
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
    gap: 10,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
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
  stateCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface1,
    padding: 10,
    gap: 6,
  },
  stateLabel: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  stateValue: {
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
  },
  disconnectBtn: {
    marginTop: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.number,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  disconnectText: {
    color: colors.number,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
});
