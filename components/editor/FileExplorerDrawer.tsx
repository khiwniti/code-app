import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Modal,
} from 'react-native';
import {
  Folder,
  FolderOpen,
  File,
  ChevronRight,
  ChevronDown,
  X,
} from 'lucide-react-native';
import { FileNode } from '@/types/editor';
import { colors } from '@/constants/theme';

interface FileExplorerDrawerProps {
  visible: boolean;
  files: FileNode[];
  activeFilePath: string | null;
  onFileOpen: (file: FileNode) => void;
  onFolderToggle: (id: string) => void;
  onClose: () => void;
  slideAnim: Animated.Value;
}

const FILE_LANG_COLORS: Record<string, string> = {
  tsx: colors.accent,
  ts: colors.type,
  js: colors.string,
  jsx: colors.func,
  json: colors.number,
  md: colors.textSecondary,
  css: colors.keyword,
};

function FileNodeItem({
  node,
  depth,
  activeFilePath,
  onFileOpen,
  onFolderToggle,
}: {
  node: FileNode;
  depth: number;
  activeFilePath: string | null;
  onFileOpen: (file: FileNode) => void;
  onFolderToggle: (id: string) => void;
}) {
  const isActive = node.path === activeFilePath;
  const indent = depth * 16;
  const ext = node.name.split('.').pop() || '';

  return (
    <View>
      <TouchableOpacity
        style={[
          styles.nodeRow,
          { paddingLeft: 12 + indent },
          isActive && styles.nodeRowActive,
        ]}
        onPress={() => {
          if (node.type === 'folder') {
            onFolderToggle(node.id);
          } else {
            onFileOpen(node);
          }
        }}
        activeOpacity={0.7}
      >
        {/* Expand/collapse arrow for folders */}
        {node.type === 'folder' ? (
          node.expanded ? (
            <ChevronDown size={12} color={colors.textMuted} strokeWidth={2} />
          ) : (
            <ChevronRight size={12} color={colors.textMuted} strokeWidth={2} />
          )
        ) : (
          <View style={{ width: 12 }} />
        )}

        {/* Icon */}
        <View style={styles.nodeIcon}>
          {node.type === 'folder' ? (
            node.expanded ? (
              <FolderOpen size={15} color={colors.string} strokeWidth={1.5} />
            ) : (
              <Folder size={15} color={colors.string} strokeWidth={1.5} />
            )
          ) : (
            <File
              size={14}
              color={FILE_LANG_COLORS[ext] || colors.textSecondary}
              strokeWidth={1.5}
            />
          )}
        </View>

        <Text
          style={[
            styles.nodeName,
            node.type === 'folder' && styles.folderName,
            isActive && styles.nodeNameActive,
          ]}
          numberOfLines={1}
        >
          {node.name}
        </Text>

        {/* Extension badge for files */}
        {node.type === 'file' && ext && (
          <Text style={[styles.extBadge, { color: FILE_LANG_COLORS[ext] || colors.textMuted }]}>
            .{ext}
          </Text>
        )}
      </TouchableOpacity>

      {/* Children */}
      {node.type === 'folder' && node.expanded && node.children?.map((child) => (
        <FileNodeItem
          key={child.id}
          node={child}
          depth={depth + 1}
          activeFilePath={activeFilePath}
          onFileOpen={onFileOpen}
          onFolderToggle={onFolderToggle}
        />
      ))}
    </View>
  );
}

export function FileExplorerDrawer({
  visible,
  files,
  activeFilePath,
  onFileOpen,
  onFolderToggle,
  onClose,
  slideAnim,
}: FileExplorerDrawerProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
        <Animated.View
          style={[
            styles.drawer,
            {
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>EXPLORER</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={16} color={colors.textSecondary} strokeWidth={2} />
            </TouchableOpacity>
          </View>
          <View style={styles.headerDivider} />

          {/* Section label */}
          <View style={styles.sectionLabel}>
            <Text style={styles.sectionText}>OPEN EDITORS</Text>
          </View>

          {/* File tree */}
          <ScrollView style={styles.tree} showsVerticalScrollIndicator={false}>
            {files.map((node) => (
              <FileNodeItem
                key={node.id}
                node={node}
                depth={0}
                activeFilePath={activeFilePath}
                onFileOpen={onFileOpen}
                onFolderToggle={onFolderToggle}
              />
            ))}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 280,
    backgroundColor: colors.surface1,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 8, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    fontFamily: 'SpaceMono-Regular',
    letterSpacing: 1.5,
  },
  closeBtn: {
    padding: 4,
  },
  headerDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 8,
  },
  sectionLabel: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  sectionText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    fontFamily: 'SpaceMono-Regular',
    letterSpacing: 1.2,
  },
  tree: {
    flex: 1,
    paddingBottom: 24,
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingRight: 12,
    gap: 4,
  },
  nodeRowActive: {
    backgroundColor: colors.lineHighlight,
  },
  nodeIcon: {
    width: 18,
    alignItems: 'center',
  },
  nodeName: {
    fontSize: 13,
    color: colors.textSecondary,
    fontFamily: 'SpaceMono-Regular',
    flex: 1,
  },
  folderName: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  nodeNameActive: {
    color: colors.accent,
  },
  extBadge: {
    fontSize: 10,
    fontFamily: 'SpaceMono-Regular',
    opacity: 0.7,
  },
});
