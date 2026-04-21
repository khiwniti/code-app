import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, GitBranch, Puzzle } from 'lucide-react-native';
import { colors } from '@/constants/theme';

interface TopNavBarProps {
  fileName: string;
  filePath: string;
  onSearchPress: () => void;
  onSourceControlPress: () => void;
  onExtensionsPress: () => void;
}

export function TopNavBar({
  fileName,
  filePath,
  onSearchPress,
  onSourceControlPress,
  onExtensionsPress,
}: TopNavBarProps) {
  const parts = filePath ? filePath.split('/') : [];
  const folder = parts.length > 1 ? parts.slice(0, -1).join('/') : '';

  return (
    <View style={styles.container}>
      <View style={styles.breadcrumb}>
        <Text style={styles.fileName} numberOfLines={1}>
          {fileName}
        </Text>
        {folder ? (
          <Text style={styles.filePath} numberOfLines={1}>
            {folder}
          </Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={onSearchPress} style={styles.iconBtn} activeOpacity={0.7}>
          <Search size={18} color={colors.textSecondary} strokeWidth={1.5} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSourceControlPress} style={styles.iconBtn} activeOpacity={0.7}>
          <GitBranch size={18} color={colors.textSecondary} strokeWidth={1.5} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onExtensionsPress} style={styles.iconBtn} activeOpacity={0.7}>
          <Puzzle size={18} color={colors.textSecondary} strokeWidth={1.5} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface1,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    height: 34,
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    overflow: 'hidden',
    gap: 10,
  },
  fileName: {
    fontSize: 12,
    color: colors.textPrimary,
    fontFamily: 'SpaceMono-Regular',
    fontWeight: '600',
  },
  filePath: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: 'SpaceMono-Regular',
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    padding: 6,
    borderRadius: 6,
  },
});
