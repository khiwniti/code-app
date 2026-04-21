import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface PanelDockProps {
  title: string;
  visible: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export function PanelDock({ title, visible, onToggle, children }: PanelDockProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={onToggle} style={styles.tab}>
          <Text style={[styles.tabText, visible && styles.tabTextActive]}>{title}</Text>
        </Pressable>
      </View>
      {visible ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface1,
  },
  header: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    backgroundColor: colors.surface2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  tabText: {
    fontFamily: fonts.ui,
    fontSize: 12,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.textPrimary,
  },
  body: {
    height: 240,
  },
});
