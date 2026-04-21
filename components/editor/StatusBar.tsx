import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '@/constants/theme';

interface StatusBarProps {
  language: string;
  line: number;
  column: number;
  gitBranch: string;
  indentation: string;
  encoding: string;
  hasUnsaved: boolean;
  remoteHost?: string | null;
  syncState?: 'synced' | 'pending';
}

const LANG_LABELS: Record<string, string> = {
  tsx: 'TypeScript JSX',
  ts: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript JSX',
  json: 'JSON',
  md: 'Markdown',
  css: 'CSS',
  html: 'HTML',
};

export function StatusBar({
  language,
  line,
  column,
  gitBranch,
  indentation,
  encoding,
  hasUnsaved,
  remoteHost,
  syncState = 'synced',
}: StatusBarProps) {
  return (
    <View style={styles.container}>
      {/* Left section */}
      <View style={styles.section}>
        <View style={styles.gitBadge}>
          <Text style={styles.gitIcon}>⎇</Text>
          <Text style={styles.gitText}>{gitBranch}</Text>
        </View>
        {hasUnsaved ? (
          <View style={styles.unsavedBadge}>
            <Text style={styles.unsavedText}>●</Text>
          </View>
        ) : null}
        <View style={styles.syncBadge}>
          <Text style={styles.syncText}>{syncState === 'synced' ? '✓' : '↻'}</Text>
        </View>
      </View>

      {/* Right section */}
      <View style={styles.sectionRight}>
        <TouchableOpacity style={styles.item} activeOpacity={0.7}>
          <Text style={styles.itemText}>
            Ln {line}, Col {column}
          </Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.item} activeOpacity={0.7}>
          <Text style={styles.itemText}>{indentation}</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.item} activeOpacity={0.7}>
          <Text style={styles.itemText}>{encoding}</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.item} activeOpacity={0.7}>
          <Text style={styles.itemText}>{remoteHost ? 'Remote' : 'Local'}</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.langItem} activeOpacity={0.7}>
          <Text style={[styles.itemText, styles.langText]}>
            {LANG_LABELS[language] || language.toUpperCase()}
          </Text>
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
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    height: 22,
  },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gitBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  gitIcon: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  gitText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontFamily: 'SpaceMono-Regular',
    fontWeight: '600',
  },
  unsavedBadge: {
    paddingHorizontal: 6,
  },
  syncBadge: {
    paddingHorizontal: 6,
  },
  unsavedText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: 'SpaceMono-Regular',
    opacity: 0.95,
  },
  syncText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontFamily: 'SpaceMono-Regular',
    opacity: 0.95,
  },
  item: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  langItem: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  itemText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontFamily: 'SpaceMono-Regular',
    fontWeight: '600',
  },
  langText: {
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 14,
    backgroundColor: '#FFFFFF',
    opacity: 0.22,
  },
});
