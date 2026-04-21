import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface SideBarShellProps {
  title: string;
  onClose?: () => void;
  children: React.ReactNode;
}

export function SideBarShell({ title, onClose, children }: SideBarShellProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{title.toUpperCase()}</Text>
        {onClose ? (
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>×</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.divider} />
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 300,
    backgroundColor: colors.surface1,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  header: {
    height: 36,
    paddingHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  closeBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  closeText: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 18,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  body: {
    flex: 1,
  },
});
