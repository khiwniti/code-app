import React, { useMemo, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  useWindowDimensions,
} from 'react-native';

import { colors } from '@/constants/theme';
import { SAMPLE_FILES, SAMPLE_TABS } from '@/constants/editorData';
import { FileNode, FileTab } from '@/types/editor';

import { ActivityBar, ActivityId } from '@/components/editor/ActivityBar';
import { SideBarShell } from '@/components/editor/SideBarShell';
import { ExplorerTree } from '@/components/editor/ExplorerTree';
import { TopNavBar } from '@/components/editor/TopNavBar';
import { TabBar } from '@/components/editor/TabBar';
import { CodeEditorCanvas } from '@/components/editor/CodeEditorCanvas';
import { StatusBar as EditorStatusBar } from '@/components/editor/StatusBar';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const showSidebar = width >= 720;

  const [files, setFiles] = useState<FileNode[]>(SAMPLE_FILES);
  const [tabs, setTabs] = useState<FileTab[]>(SAMPLE_TABS);
  const [activeTabId, setActiveTabId] = useState<string | null>(
    SAMPLE_TABS[0]?.id ?? null
  );
  const [activePanel, setActivePanel] = useState<ActivityId>('explorer');
  const [currentLine, setCurrentLine] = useState(1);

  const scrollRef = useRef<ScrollView>(null);

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) ?? null,
    [tabs, activeTabId]
  );

  const hasUnsaved = useMemo(() => tabs.some((t) => t.unsaved), [tabs]);

  const toggleFolder = (id: string) => {
    const toggle = (nodes: FileNode[]): FileNode[] =>
      nodes.map((n) =>
        n.id === id
          ? { ...n, expanded: !n.expanded }
          : n.children
          ? { ...n, children: toggle(n.children) }
          : n
      );
    setFiles((prev) => toggle(prev));
  };

  const openFile = (node: FileNode) => {
    if (node.type !== 'file') return;
    const existing = tabs.find((t) => t.path === node.path);
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }
    const newTab: FileTab = {
      id: node.id,
      name: node.name,
      path: node.path,
      language: node.language ?? 'ts',
      content: `// ${node.name}\n// (empty)\n`,
      unsaved: false,
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
    setCurrentLine(1);
  };

  const closeTab = (id: string) => {
    setTabs((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      const next = prev.filter((t) => t.id !== id);
      if (activeTabId === id) {
        const fallback = next[idx] ?? next[idx - 1] ?? next[0] ?? null;
        setActiveTabId(fallback?.id ?? null);
      }
      return next;
    });
  };

  const lineCount = activeTab ? activeTab.content.split('\n').length : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.root}>
        <View style={styles.body}>
          <ActivityBar active={activePanel} onSelect={setActivePanel} />
          {showSidebar ? (
            <SideBarShell title="Explorer">
              <ExplorerTree
                files={files}
                activeFilePath={activeTab?.path ?? null}
                onFileOpen={openFile}
                onFolderToggle={toggleFolder}
              />
            </SideBarShell>
          ) : null}
          <View style={styles.editorColumn}>
            <TopNavBar
              fileName={activeTab?.name ?? 'Untitled'}
              filePath={activeTab?.path ?? ''}
              onSearchPress={() => setActivePanel('search')}
              onSourceControlPress={() => setActivePanel('scm')}
              onExtensionsPress={() => setActivePanel('extensions')}
            />
            <TabBar
              tabs={tabs}
              activeTabId={activeTabId}
              onTabPress={(id) => {
                setActiveTabId(id);
                setCurrentLine(1);
              }}
              onTabClose={closeTab}
            />
            <View style={styles.canvasWrap}>
              {activeTab ? (
                <CodeEditorCanvas
                  content={activeTab.content}
                  language={activeTab.language}
                  fontSize={13}
                  currentLine={currentLine}
                  onLinePress={setCurrentLine}
                  scrollViewRef={scrollRef}
                />
              ) : (
                <View style={styles.emptyState} />
              )}
            </View>
          </View>
        </View>
        <EditorStatusBar
          language={activeTab?.language ?? 'ts'}
          line={currentLine}
          column={1}
          gitBranch="main"
          indentation="Spaces: 2"
          encoding="UTF-8"
          hasUnsaved={hasUnsaved}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  editorColumn: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  canvasWrap: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
