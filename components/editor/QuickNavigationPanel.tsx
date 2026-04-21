import React, { useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
} from 'react-native';

import { colors, fonts } from '@/constants/theme';

interface SymbolItem {
  name: string;
  line: number;
}

interface QuickNavigationPanelProps {
  visible: boolean;
  content: string;
  onClose: () => void;
  onJumpToLine: (line: number) => void;
}

export function QuickNavigationPanel({
  visible,
  content,
  onClose,
  onJumpToLine,
}: QuickNavigationPanelProps) {
  const [lineQuery, setLineQuery] = useState('');
  const [symbolQuery, setSymbolQuery] = useState('');

  const symbols = useMemo(() => {
    const lines = content.split('\n');
    const found: SymbolItem[] = [];
    lines.forEach((line, idx) => {
      const match =
        line.match(/function\s+([A-Za-z0-9_]+)/) ||
        line.match(/const\s+([A-Za-z0-9_]+)\s*=\s*\(/) ||
        line.match(/class\s+([A-Za-z0-9_]+)/);
      if (match) {
        found.push({ name: match[1], line: idx + 1 });
      }
    });
    return found;
  }, [content]);

  const filteredSymbols = useMemo(() => {
    const q = symbolQuery.trim().toLowerCase();
    if (!q) return symbols;
    return symbols.filter((item) => item.name.toLowerCase().includes(q));
  }, [symbolQuery, symbols]);

  const runLineJump = () => {
    const line = Number(lineQuery);
    if (!Number.isFinite(line) || line < 1) return;
    onJumpToLine(line);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.panel} onPress={() => {}}>
          <Text style={styles.title}>Quick Navigation</Text>

          <Text style={styles.label}>Go to Line</Text>
          <View style={styles.row}>
            <TextInput
              value={lineQuery}
              onChangeText={setLineQuery}
              keyboardType="number-pad"
              placeholder="Line number"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <Pressable onPress={runLineJump} style={styles.primaryBtn}>
              <Text style={styles.primaryText}>Go</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Go to Symbol</Text>
          <TextInput
            value={symbolQuery}
            onChangeText={setSymbolQuery}
            placeholder="Find symbol"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          <FlatList
            data={filteredSymbols}
            keyExtractor={(item) => `${item.name}-${item.line}`}
            style={styles.list}
            renderItem={({ item }) => (
              <Pressable
                style={styles.item}
                onPress={() => {
                  onJumpToLine(item.line);
                  onClose();
                }}
              >
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemLine}>Ln {item.line}</Text>
              </Pressable>
            )}
            ListEmptyComponent={<Text style={styles.empty}>No symbols found.</Text>}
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
    maxHeight: '85%',
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
    marginBottom: 10,
  },
  label: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
    marginTop: 6,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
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
  primaryBtn: {
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  primaryText: {
    color: colors.accent,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  list: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface1,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: {
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 12,
  },
  itemLine: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  empty: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 12,
    padding: 12,
    textAlign: 'center',
  },
});
