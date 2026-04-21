import React from 'react';
import { Modal, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface LocalConnectHelpPanelProps {
  visible: boolean;
  onClose: () => void;
}

export function LocalConnectHelpPanel({ visible, onClose }: LocalConnectHelpPanelProps) {
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Connect to Local Mobile Device</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.close}>Done</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={styles.h2}>Fast path (recommended)</Text>
            <Text style={styles.p}>
              1) Install the Expo Go app on your phone.{'\n'}
              2) On your dev machine, run:{'\n'}
              <Text style={styles.code}>npm run start</Text>{'\n'}
              3) Ensure your phone and dev machine are on the same Wi‑Fi network.{'\n'}
              4) In the Expo CLI output, scan the QR code from Expo Go.
            </Text>

            <Text style={styles.h2}>If it doesn’t connect</Text>
            <Text style={styles.p}>
              - Switch connection mode to <Text style={styles.bold}>Tunnel</Text> in Expo CLI (works
              when LAN is blocked).{'\n'}
              - Disable VPN/proxy on phone and dev machine.{'\n'}
              - Check firewall rules: allow Metro bundler / Node to accept local connections.{'\n'}
              - Try a mobile hotspot (phone hotspot + laptop) as a clean network.
            </Text>

            <Text style={styles.h2}>USB option</Text>
            <Text style={styles.p}>
              If your LAN is restricted, you can use USB device debugging (Android) or a tunneled
              connection. USB workflows depend on your OS/device setup.
            </Text>

            <Text style={styles.h2}>What “fully functional” means here</Text>
            <Text style={styles.p}>
              This app runs fully on-device for UI + editing surfaces. Features that require compute
              (terminal execution, agent mode, heavy AI) should be remote-first.
            </Text>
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
  body: {
    padding: 12,
  },
  h2: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 12,
    marginTop: 10,
    marginBottom: 6,
  },
  p: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 12,
    lineHeight: 18,
  },
  code: {
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
  },
  bold: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
});
