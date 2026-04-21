import React from 'react';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import {
  Files,
  Search,
  GitBranch,
  TerminalSquare,
  Cloud,
  Bot,
  Puzzle,
} from 'lucide-react-native';

import { colors, fonts } from '@/constants/theme';

export type ActivityId =
  | 'explorer'
  | 'search'
  | 'scm'
  | 'terminal'
  | 'remote'
  | 'ai'
  | 'extensions';

interface ActivityBarProps {
  active: ActivityId;
  onSelect: (id: ActivityId) => void;
}

const ITEMS: { id: ActivityId; label: string; icon: (color: string) => React.ReactNode }[] = [
  { id: 'explorer', label: 'Explorer', icon: (c) => <Files size={20} color={c} /> },
  { id: 'search', label: 'Search', icon: (c) => <Search size={20} color={c} /> },
  { id: 'scm', label: 'Source Control', icon: (c) => <GitBranch size={20} color={c} /> },
  { id: 'terminal', label: 'Terminal', icon: (c) => <TerminalSquare size={20} color={c} /> },
  { id: 'remote', label: 'Remote', icon: (c) => <Cloud size={20} color={c} /> },
  { id: 'ai', label: 'AI', icon: (c) => <Bot size={20} color={c} /> },
  { id: 'extensions', label: 'Extensions', icon: (c) => <Puzzle size={20} color={c} /> },
];

export function ActivityBar({ active, onSelect }: ActivityBarProps) {
  return (
    <View style={styles.container}>
      {ITEMS.map((item) => {
        const isActive = item.id === active;
        const iconColor = isActive ? colors.textPrimary : colors.textSecondary;
        return (
          <Pressable
            key={item.id}
            onPress={() => onSelect(item.id)}
            style={[styles.item, isActive && styles.itemActive]}
          >
            <View style={styles.iconWrap}>{item.icon(iconColor)}</View>
            <Text style={[styles.srLabel, isActive && styles.srLabelActive]}>{item.label}</Text>
            {isActive ? <View style={styles.activeBorder} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 48,
    backgroundColor: colors.surface1,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingTop: 8,
    alignItems: 'center',
  },
  item: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  itemActive: {
    backgroundColor: colors.surface2,
  },
  iconWrap: {
    opacity: 0.95,
  },
  activeBorder: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    width: 2,
    backgroundColor: colors.accent,
  },
  // Not visually used (but keeps label in tree)
  srLabel: {
    position: 'absolute',
    left: -9999,
    top: -9999,
    fontFamily: fonts.ui,
    fontSize: 10,
    color: colors.textMuted,
  },
  srLabelActive: {
    color: colors.accent,
  },
});
