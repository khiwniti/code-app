import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';

import { FileTab } from '@/types/editor';
import { colors, fonts } from '@/constants/theme';

interface SearchViewProps {
  tabs: FileTab[];
  onOpenResult: (fileId: string, line: number) => void;
}

interface ResultItem {
  id: string;
  fileId: string;
  fileName: string;
  line: number;
  preview: string;
}

export function SearchView({ tabs, onOpenResult }: SearchViewProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const found: ResultItem[] = [];
    tabs.forEach((tab) => {
      tab.content.split('\n').forEach((lineText, index) => {
        if (lineText.toLowerCase().includes(q)) {
          found.push({
            id: `${tab.id}-${index}`,
            fileId: tab.id,
            fileName: tab.name,
            line: index + 1,
            preview: lineText.trim() || '(blank line)',
          });
        }
      });
    });
    return found.slice(0, 200);
  }, [query, tabs]);

  return (
    <View style={styles.container}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <FlatList
        data={results}
        keyExtractor={(i) => i.id}
        style={styles.list}
        renderItem={({ item }) => (
          <Pressable style={styles.item} onPress={() => onOpenResult(item.fileId, item.line)}>
            <View style={styles.itemHeader}>
              <Text style={styles.fileName}>{item.fileName}</Text>
              <Text style={styles.line}>Ln {item.line}</Text>
            </View>
            <Text style={styles.preview} numberOfLines={1}>
              {item.preview}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {query.trim() ? 'No matches in open files.' : 'Type to search open files.'}
          </Text>
        }
      />

      <View style={styles.footer}>
        <Text style={styles.hint}>Tip: use Command Palette for “Find in Files”.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: colors.surface1,
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: colors.bg,
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
  },
  list: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.bg,
  },
  item: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  fileName: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  line: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 10,
  },
  preview: {
    color: colors.textSecondary,
    fontFamily: fonts.code,
    fontSize: 11,
  },
  empty: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 11,
    padding: 12,
    textAlign: 'center',
  },
  footer: {
    paddingTop: 2,
  },
  hint: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 10,
  },
});
