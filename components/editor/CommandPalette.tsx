import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Animated,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { X } from 'lucide-react-native';
import { colors } from '@/constants/theme';
import { COMMANDS } from '@/constants/editorData';

interface CommandPaletteProps {
  visible: boolean;
  onClose: () => void;
  onSelectCommand: (commandId: string) => void;
}

interface CommandItem {
  id: string;
  label: string;
  icon: string;
  category: string;
}

export function CommandPalette({ visible, onClose, onSelectCommand }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const scaleAnim = useRef(new Animated.Value(0.96)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setQuery('');
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 300,
          friction: 20,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 0.96,
          tension: 300,
          friction: 20,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, scaleAnim, opacityAnim]);

  const filtered = COMMANDS.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(query.toLowerCase()) ||
      cmd.category.toLowerCase().includes(query.toLowerCase())
  );

  const showAiFreeform = query.trim().length > 0;
  const aiFreeformItem: CommandItem = {
    id: `aiNL:${query.trim()}`,
    label: `AI: ${query.trim()}`,
    icon: '🤖',
    category: 'AI',
  };

  const renderItem = ({ item }: { item: CommandItem }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => {
        onSelectCommand(item.id);
        onClose();
      }}
      activeOpacity={0.7}
    >
      <View style={styles.resultIconWrap}>
        <Text style={styles.resultIcon}>{item.icon}</Text>
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultLabel}>{item.label}</Text>
        <Text style={styles.resultCategory}>{item.category}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.overlay} onPress={onClose} activeOpacity={1}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.avoidView}
        >
          <Animated.View
            style={[
              styles.palette,
              { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
            ]}
          >
            <TouchableOpacity activeOpacity={1}>
              {/* Search input */}
              <View style={styles.searchRow}>
                <Text style={styles.searchPrefix}>&gt;</Text>
                <TextInput
                  style={styles.searchInput}
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Type a command or file..."
                  placeholderTextColor={colors.textMuted}
                  autoFocus
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <X size={16} color={colors.textSecondary} strokeWidth={2} />
                </TouchableOpacity>
              </View>
              <View style={styles.divider} />

              {/* Results */}
              {filtered.length > 0 || showAiFreeform ? (
                <FlatList
                  data={showAiFreeform ? [aiFreeformItem, ...filtered] : filtered}
                  keyExtractor={(item) => item.id}
                  renderItem={renderItem}
                  style={styles.resultsList}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                />
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>{`No results for "${query}"`}</Text>
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-start',
    paddingTop: 80,
    paddingHorizontal: 16,
  },
  avoidView: {
    flex: 1,
  },
  palette: {
    backgroundColor: colors.surface2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    maxHeight: 480,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.6,
    shadowRadius: 32,
    elevation: 24,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  searchPrefix: {
    fontSize: 16,
    color: colors.accent,
    fontFamily: 'SpaceMono-Regular',
    fontWeight: '700',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: 'SpaceMono-Regular',
    padding: 0,
  },
  closeBtn: {
    padding: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  resultsList: {
    maxHeight: 380,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultIconWrap: {
    width: 28,
    height: 28,
    backgroundColor: colors.surface3,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultIcon: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  resultInfo: {
    flex: 1,
  },
  resultLabel: {
    fontSize: 13,
    color: colors.textPrimary,
    fontFamily: 'SpaceMono-Regular',
    fontWeight: '600',
  },
  resultCategory: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: 'SpaceMono-Regular',
    marginTop: 1,
  },
  emptyState: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: colors.textMuted,
    fontFamily: 'SpaceMono-Regular',
  },
});
