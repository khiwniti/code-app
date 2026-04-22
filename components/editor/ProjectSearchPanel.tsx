import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { FileTab } from '@/types/editor';
import { colors, fonts } from '@/constants/theme';

interface SearchResultItem {
  id: string;
  fileId: string;
  fileName: string;
  filePath: string;
  line: number;
  preview: string;
}

interface ProjectSearchPanelProps {
  visible: boolean;
  tabs: FileTab[];
  onClose: () => void;
  onOpenResult: (filePath: string, line: number) => void;
}

export function ProjectSearchPanel({
  visible,
  onClose,
  onOpenResult,
}: ProjectSearchPanelProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    const q = query.trim();
    if (!q) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounce.current = setTimeout(async () => {
      try {
        const res = await fetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q, limit: 200 }),
        });
        const data = await res.json();
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, [query]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.panel} onPress={() => {}}>
          <Text style={styles.title}>Project Search</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search across open files..."
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
          />
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            style={styles.list}
            renderItem={({ item }) => (
              <Pressable
                style={styles.item}
                onPress={() => {
                  onOpenResult(item.filePath, item.line);
                  onClose();
                }}
              >
                <View style={styles.itemHeader}>
                  <Text style={styles.fileName}>{item.fileName}</Text>
                  <Text style={styles.lineBadge}>Ln {item.line}</Text>
                </View>
                <Text style={styles.path}>{item.filePath}</Text>
                <Text style={styles.preview} numberOfLines={1}>
                  {item.preview}
                </Text>
              </Pressable>
            )}
            ListEmptyComponent={
              <Text style={styles.empty}>
                {loading
                  ? 'Searching workspace...'
                  : query.trim()
                  ? 'No matches found.'
                  : 'Type to search across the entire workspace.'}
              </Text>
            }
          />
        </Pressable>
      </Pressable>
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
    padding: 12,
    maxHeight: '80%',
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
    marginBottom: 8,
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
    marginBottom: 8,
  },
  list: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface1,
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
  },
  fileName: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  lineBadge: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  path: {
    color: colors.textMuted,
    fontFamily: fonts.code,
    fontSize: 10,
    marginTop: 2,
  },
  preview: {
    color: colors.textSecondary,
    fontFamily: fonts.code,
    fontSize: 11,
    marginTop: 4,
  },
  empty: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 12,
    textAlign: 'center',
    padding: 12,
  },
});
