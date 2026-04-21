import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Folder, FolderOpen, File, ChevronRight, ChevronDown } from 'lucide-react-native';

import { FileNode } from '@/types/editor';
import { colors, fonts } from '@/constants/theme';

const FILE_LANG_COLORS: Record<string, string> = {
  tsx: colors.accent,
  ts: colors.type,
  js: colors.string,
  jsx: colors.func,
  json: colors.number,
  md: colors.textSecondary,
  css: colors.keyword,
};

function NodeRow({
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
  const indent = depth * 14;
  const ext = node.name.split('.').pop() || '';

  return (
    <View>
      <Pressable
        style={[
          styles.nodeRow,
          { paddingLeft: 10 + indent },
          isActive && styles.nodeRowActive,
        ]}
        onPress={() => {
          if (node.type === 'folder') onFolderToggle(node.id);
          else onFileOpen(node);
        }}
      >
        {node.type === 'folder' ? (
          node.expanded ? (
            <ChevronDown size={12} color={colors.textMuted} strokeWidth={2} />
          ) : (
            <ChevronRight size={12} color={colors.textMuted} strokeWidth={2} />
          )
        ) : (
          <View style={{ width: 12 }} />
        )}

        <View style={styles.nodeIcon}>
          {node.type === 'folder' ? (
            node.expanded ? (
              <FolderOpen size={16} color={colors.textSecondary} strokeWidth={1.6} />
            ) : (
              <Folder size={16} color={colors.textSecondary} strokeWidth={1.6} />
            )
          ) : (
            <File
              size={15}
              color={FILE_LANG_COLORS[ext] || colors.textSecondary}
              strokeWidth={1.6}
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
      </Pressable>

      {node.type === 'folder' && node.expanded && node.children?.map((child) => (
        <NodeRow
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

export function ExplorerTree({
  files,
  activeFilePath,
  onFileOpen,
  onFolderToggle,
}: {
  files: FileNode[];
  activeFilePath: string | null;
  onFileOpen: (file: FileNode) => void;
  onFolderToggle: (id: string) => void;
}) {
  return (
    <ScrollView style={styles.tree} showsVerticalScrollIndicator={false}>
      {files.map((node) => (
        <NodeRow
          key={node.id}
          node={node}
          depth={0}
          activeFilePath={activeFilePath}
          onFileOpen={onFileOpen}
          onFolderToggle={onFolderToggle}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tree: {
    flex: 1,
    backgroundColor: colors.surface1,
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingRight: 10,
  },
  nodeRowActive: {
    backgroundColor: colors.lineHighlight,
  },
  nodeIcon: {
    width: 18,
    alignItems: 'center',
  },
  nodeName: {
    flex: 1,
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  folderName: {
    color: colors.textPrimary,
  },
  nodeNameActive: {
    color: colors.textPrimary,
  },
});
