import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { X } from 'lucide-react-native';
import { FileTab } from '@/types/editor';
import { colors } from '@/constants/theme';

interface TabBarProps {
  tabs: FileTab[];
  activeTabId: string | null;
  onTabPress: (id: string) => void;
  onTabClose: (id: string) => void;
}

export function TabBar({ tabs, activeTabId, onTabPress, onTabClose }: TabBarProps) {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => onTabPress(tab.id)}
              activeOpacity={0.8}
              style={[styles.tab, isActive ? styles.tabActive : styles.tabInactive]}
            >
              <Text
                style={[
                  styles.tabName,
                  isActive ? styles.tabNameActive : styles.tabNameInactive,
                ]}
                numberOfLines={1}
              >
                {tab.name}
              </Text>
              {/* Close button */}
              <TouchableOpacity
                onPress={() => onTabClose(tab.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.closeBtn}
              >
                {tab.unsaved ? (
                  <View style={styles.unsavedCircle} />
                ) : (
                  <X size={12} color={isActive ? colors.textSecondary : colors.textMuted} strokeWidth={2} />
                )}
              </TouchableOpacity>
              {/* Active indicator line */}
              {isActive && <View style={styles.activeBar} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <View style={styles.bottomBorder} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface1,
  },
  container: {
    backgroundColor: colors.surface1,
  },
  content: {
    paddingLeft: 0,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    minWidth: 140,
    maxWidth: 220,
    position: 'relative',
    borderRightWidth: 1,
    borderRightColor: colors.border,
    gap: 6,
  },
  tabActive: {
    backgroundColor: colors.tabActive,
  },
  tabInactive: {
    backgroundColor: colors.tabInactive,
  },
  tabName: {
    fontSize: 12,
    flex: 1,
    fontFamily: 'SpaceMono-Regular',
  },
  tabNameActive: {
    color: colors.textPrimary,
  },
  tabNameInactive: {
    color: colors.textSecondary,
  },
  closeBtn: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unsavedCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: colors.textSecondary,
  },
  activeBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: colors.accent,
  },
  bottomBorder: {
    height: 1,
    backgroundColor: colors.border,
  },
});
