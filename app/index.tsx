import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Animated,
  Pressable,
  useWindowDimensions,
} from 'react-native';

import { colors } from '@/constants/theme';
import { SAMPLE_FILES, SAMPLE_TABS } from '@/constants/editorData';
import { FileNode, FileTab } from '@/types/editor';
import {
  AiChatMessage,
  AiContextControls,
} from '@/types/ai';

import { ActivityBar, ActivityId } from '@/components/editor/ActivityBar';
import { SideBarShell } from '@/components/editor/SideBarShell';
import { ExplorerTree } from '@/components/editor/ExplorerTree';
import { TopNavBar } from '@/components/editor/TopNavBar';
import { TabBar } from '@/components/editor/TabBar';
import { CodeEditorCanvas } from '@/components/editor/CodeEditorCanvas';
import { StatusBar as EditorStatusBar } from '@/components/editor/StatusBar';
import { FileExplorerDrawer } from '@/components/editor/FileExplorerDrawer';
import { CommandPalette } from '@/components/editor/CommandPalette';
import { SearchPanel } from '@/components/editor/SearchPanel';
import { ProjectSearchPanel } from '@/components/editor/ProjectSearchPanel';
import { SourceControlPanel, GitChange } from '@/components/editor/SourceControlPanel';
import { TerminalPanel } from '@/components/editor/TerminalPanel';
import { SettingsPanel } from '@/components/editor/SettingsPanel';
import { RemoteWorkspacePanel } from '@/components/editor/RemoteWorkspacePanel';
import { AiChatPanel, DEFAULT_AI_CONTEXT } from '@/components/editor/AiChatPanel';
import { ComponentLauncherPanel } from '@/components/editor/ComponentLauncherPanel';
import { QuickNavigationPanel } from '@/components/editor/QuickNavigationPanel';
import { DeveloperKeyboardToolbar } from '@/components/editor/DeveloperKeyboardToolbar';
import { FAB } from '@/components/editor/FAB';

const SAMPLE_CHANGES: GitChange[] = [
  { id: 'c1', path: 'my-project/package.json', type: 'modified' },
  { id: 'c2', path: 'my-project/src/utils.ts', type: 'modified' },
  { id: 'c3', path: 'my-project/src/components/Button.tsx', type: 'added' },
];

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  // Workspace state
  const [files, setFiles] = useState<FileNode[]>(SAMPLE_FILES);
  const [tabs, setTabs] = useState<FileTab[]>(SAMPLE_TABS);
  const [activeTabId, setActiveTabId] = useState<string | null>(
    SAMPLE_TABS[0]?.id ?? null
  );
  const [activePanel, setActivePanel] = useState<ActivityId>('explorer');
  const [currentLine, setCurrentLine] = useState(1);
  const [changes, setChanges] = useState<GitChange[]>(SAMPLE_CHANGES);
  const [remoteHost, setRemoteHost] = useState<string | null>(null);

  // UI state
  const [fontSize, setFontSize] = useState(isWide ? 13 : 12);
  const [showMinimap, setShowMinimap] = useState(false);
  const [useLigatures, setUseLigatures] = useState(true);
  const [autosaveEnabled, setAutosaveEnabled] = useState(true);
  const [developerKeyboardEnabled, setDeveloperKeyboardEnabled] = useState(false);

  // Overlay visibility
  const [explorerVisible, setExplorerVisible] = useState(false);
  const [paletteVisible, setPaletteVisible] = useState(false);
  const [findReplaceVisible, setFindReplaceVisible] = useState(false);
  const [projectSearchVisible, setProjectSearchVisible] = useState(false);
  const [scmVisible, setScmVisible] = useState(false);
  const [terminalVisible, setTerminalVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [remoteVisible, setRemoteVisible] = useState(false);
  const [aiVisible, setAiVisible] = useState(false);
  const [launcherVisible, setLauncherVisible] = useState(false);
  const [quickNavVisible, setQuickNavVisible] = useState(false);

  // Ai state
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([]);
  const [aiContext, setAiContext] = useState<AiContextControls>(DEFAULT_AI_CONTEXT);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | null>(null);

  // Terminal
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    'VS Code Mobile Terminal — bash (real shell)',
    'Connected to /api/shell. Try: ls, pwd, echo hi, node -v, git status',
    '',
  ]);
  const [shellSessionId, setShellSessionId] = useState<string | null>(null);
  const [shellCwd, setShellCwd] = useState<string>('~');

  // Drawer animation for explorer
  const drawerAnim = useRef(new Animated.Value(-320)).current;
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    Animated.timing(drawerAnim, {
      toValue: explorerVisible ? 0 : -320,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [explorerVisible, drawerAnim]);

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) ?? null,
    [tabs, activeTabId]
  );

  const hasUnsaved = useMemo(() => tabs.some((t) => t.unsaved), [tabs]);

  // File operations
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
    } else {
      const newTab: FileTab = {
        id: node.id,
        name: node.name,
        path: node.path,
        language: node.language ?? 'ts',
        content: `// ${node.name}\n// (new file)\n`,
        unsaved: false,
      };
      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(newTab.id);
    }
    setCurrentLine(1);
    setExplorerVisible(false);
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

  const markActiveSaved = () => {
    if (!activeTabId) return;
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTabId
          ? { ...t, unsaved: false, baseContent: t.content }
          : t
      )
    );
  };

  const openFileById = useCallback(
    (fileId: string, line: number) => {
      const tab = tabs.find((t) => t.id === fileId);
      if (tab) {
        setActiveTabId(tab.id);
        setCurrentLine(line);
      }
      setProjectSearchVisible(false);
      setQuickNavVisible(false);
    },
    [tabs]
  );

  // Activity bar selection
  const handleActivitySelect = (id: ActivityId) => {
    setActivePanel(id);
    if (isWide) return;
    switch (id) {
      case 'explorer':
        setExplorerVisible(true);
        break;
      case 'search':
        setProjectSearchVisible(true);
        break;
      case 'scm':
        setScmVisible(true);
        break;
      case 'terminal':
        setTerminalVisible(true);
        break;
      case 'remote':
        setRemoteVisible(true);
        break;
      case 'ai':
        setAiVisible(true);
        break;
      case 'extensions':
        setLauncherVisible(true);
        break;
    }
  };

  // Command palette dispatch
  const runCommand = (commandId: string) => {
    if (commandId.startsWith('aiNL:')) {
      const prompt = commandId.slice('aiNL:'.length);
      setAiInitialPrompt(prompt);
      setAiVisible(true);
      return;
    }
    switch (commandId) {
      case 'save':
      case 'saveAll':
        if (commandId === 'saveAll') {
          setTabs((prev) =>
            prev.map((t) => ({ ...t, unsaved: false, baseContent: t.content }))
          );
        } else {
          markActiveSaved();
        }
        break;
      case 'closeTab':
        if (activeTabId) closeTab(activeTabId);
        break;
      case 'toggleExplorer':
        setExplorerVisible((v) => !v);
        break;
      case 'findReplace':
        setFindReplaceVisible(true);
        break;
      case 'projectSearch':
        setProjectSearchVisible(true);
        break;
      case 'goToLine':
      case 'goToSymbol':
        setQuickNavVisible(true);
        break;
      case 'terminal':
        setTerminalVisible(true);
        break;
      case 'remoteConnect':
        setRemoteVisible(true);
        break;
      case 'aiChat':
        setAiInitialPrompt(null);
        setAiVisible(true);
        break;
      case 'aiInlineActions':
      case 'aiCommitMessage':
      case 'aiDiffSummary':
      case 'aiUndo':
        setAiInitialPrompt(null);
        setAiVisible(true);
        break;
      case 'git-commit':
      case 'git-push':
      case 'git-pull':
        setScmVisible(true);
        break;
      case 'settings':
      case 'configCenter':
        setSettingsVisible(true);
        break;
      case 'componentLauncher':
      case 'helpConnect':
        setLauncherVisible(true);
        break;
      case 'formatDoc':
      case 'toggleComment':
      case 'splitEditor':
        // Best-effort visual acknowledgement via terminal log
        setTerminalOutput((prev) => [...prev, `> ${commandId}: done`]);
        break;
    }
  };

  // Launcher target dispatch
  const runLauncher = (
    target:
      | 'commandPalette'
      | 'explorer'
      | 'terminal'
      | 'searchReplace'
      | 'projectSearch'
      | 'sourceControl'
      | 'settings'
      | 'quickNav'
      | 'remote'
      | 'configCenter'
      | 'aiChat'
      | 'aiActions'
      | 'helpConnect'
  ) => {
    switch (target) {
      case 'commandPalette': setPaletteVisible(true); break;
      case 'explorer': setExplorerVisible(true); break;
      case 'terminal': setTerminalVisible(true); break;
      case 'searchReplace': setFindReplaceVisible(true); break;
      case 'projectSearch': setProjectSearchVisible(true); break;
      case 'sourceControl': setScmVisible(true); break;
      case 'settings':
      case 'configCenter': setSettingsVisible(true); break;
      case 'quickNav': setQuickNavVisible(true); break;
      case 'remote': setRemoteVisible(true); break;
      case 'aiChat':
      case 'aiActions':
        setAiInitialPrompt(null);
        setAiVisible(true);
        break;
      case 'helpConnect':
        setTerminalOutput((prev) => [
          ...prev,
          '> Local device connect: open Expo Go and scan the QR in terminal.',
        ]);
        setTerminalVisible(true);
        break;
    }
  };

  // AI send handler
  const sendAi = (text: string, ctx: AiContextControls) => {
    const now = Date.now();
    setAiContext(ctx);
    const userMsg: AiChatMessage = {
      id: `u-${now}`,
      role: 'user',
      text,
      createdAt: now,
    };
    const assistant: AiChatMessage = {
      id: `a-${now + 1}`,
      role: 'assistant',
      text:
        ctx.privacyMode
          ? '(privacy mode) I received your prompt locally. Connect an AI provider to get a reply.'
          : `Here's a quick take on "${text.slice(0, 80)}". Enable more context scopes for deeper answers.`,
      createdAt: now + 1,
    };
    setAiMessages((prev) => [...prev, userMsg, assistant]);
    setAiInitialPrompt(null);
  };

  // Terminal — real shell over /api/shell
  const runTerminal = async (cmd: string) => {
    if (cmd.trim() === 'clear') {
      setTerminalOutput([]);
      return;
    }
    setTerminalOutput((prev) => [...prev, `$ ${cmd}`]);
    try {
      const res = await fetch('/api/shell', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: shellSessionId, cmd }),
      });
      if (!res.ok) {
        const text = await res.text();
        setTerminalOutput((prev) => [...prev, `[error ${res.status}] ${text}`, '']);
        return;
      }
      const data = (await res.json()) as {
        sessionId: string;
        output: string;
        cwd: string;
      };
      if (data.sessionId) setShellSessionId(data.sessionId);
      if (data.cwd) {
        const home = '/home/runner';
        const display = data.cwd.startsWith(home)
          ? '~' + data.cwd.slice(home.length)
          : data.cwd;
        setShellCwd(display || '/');
      }
      const lines = (data.output ?? '').split('\n');
      // drop a single trailing blank line if present
      if (lines.length && lines[lines.length - 1] === '') lines.pop();
      setTerminalOutput((prev) => [...prev, ...lines, '']);
    } catch (e: any) {
      setTerminalOutput((prev) => [
        ...prev,
        `[network error] ${e?.message ?? String(e)}`,
        '',
      ]);
    }
  };

  // Source control
  const commitChanges = (message: string) => {
    setTerminalOutput((prev) => [
      ...prev,
      `$ git commit -m "${message}"`,
      `[main] ${message} (${changes.length} file(s))`,
    ]);
    setChanges([]);
    setScmVisible(false);
  };

  // Developer keyboard key insertion
  const applyDevKey = (
    key:
      | 'tab' | '{' | '}' | '[' | ']' | '(' | ')' | ';' | ':' | ',' | '.'
      | '/' | '\\' | "'" | '"' | '=' | '+' | '-' | '*' | '<' | '>' | '_'
      | 'left' | 'right' | 'up' | 'down'
      | 'save' | 'palette' | 'find' | 'terminal' | 'undo' | 'redo'
  ) => {
    if (key === 'save') return markActiveSaved();
    if (key === 'palette') return setPaletteVisible(true);
    if (key === 'find') return setFindReplaceVisible(true);
    if (key === 'terminal') return setTerminalVisible((v) => !v);
    if (key === 'up') return setCurrentLine((l) => Math.max(1, l - 1));
    if (key === 'down') {
      const lines = activeTab ? activeTab.content.split('\n').length : 1;
      return setCurrentLine((l) => Math.min(lines, l + 1));
    }
    if (key === 'left' || key === 'right' || key === 'undo' || key === 'redo') return;
    // Insert symbol into active tab at end of current line
    if (!activeTab) return;
    const insert = key === 'tab' ? '  ' : key;
    const lines = activeTab.content.split('\n');
    const idx = Math.min(Math.max(currentLine - 1, 0), lines.length - 1);
    lines[idx] = (lines[idx] ?? '') + insert;
    const next = lines.join('\n');
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, content: next, unsaved: true } : t))
    );
  };

  // TopNav handlers
  const onTopSearch = () => setFindReplaceVisible(true);
  const onTopScm = () => setScmVisible(true);
  const onTopExtensions = () => setLauncherVisible(true);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.root}>
        <View style={styles.body}>
          <ActivityBar active={activePanel} onSelect={handleActivitySelect} />
          {isWide ? (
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
              onSearchPress={onTopSearch}
              onSourceControlPress={onTopScm}
              onExtensionsPress={onTopExtensions}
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
                  fontSize={fontSize}
                  currentLine={currentLine}
                  onLinePress={setCurrentLine}
                  scrollViewRef={scrollRef}
                />
              ) : (
                <View style={styles.emptyState} />
              )}
            </View>
            <DeveloperKeyboardToolbar
              visible={developerKeyboardEnabled}
              onKeyPress={applyDevKey}
            />
            <TerminalPanel
              visible={terminalVisible}
              output={terminalOutput}
              onClose={() => setTerminalVisible(false)}
              onClear={() => setTerminalOutput([])}
              onRunCommand={runTerminal}
              promptPath={shellCwd}
            />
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
          remoteHost={remoteHost}
          syncState={autosaveEnabled ? 'synced' : 'pending'}
        />

        <FAB onPress={() => setTerminalVisible((v) => !v)} />

        {/* Drawer */}
        <FileExplorerDrawer
          visible={explorerVisible && !isWide}
          files={files}
          activeFilePath={activeTab?.path ?? null}
          onFileOpen={openFile}
          onFolderToggle={toggleFolder}
          onClose={() => setExplorerVisible(false)}
          slideAnim={drawerAnim}
        />

        {/* Overlays */}
        <CommandPalette
          visible={paletteVisible}
          onClose={() => setPaletteVisible(false)}
          onSelectCommand={runCommand}
        />

        <SearchPanel
          visible={findReplaceVisible}
          onClose={() => setFindReplaceVisible(false)}
          onSearch={(q, r) => {
            if (!activeTab || !q) return setFindReplaceVisible(false);
            const next = activeTab.content.split(q).join(r);
            setTabs((prev) =>
              prev.map((t) =>
                t.id === activeTab.id ? { ...t, content: next, unsaved: true } : t
              )
            );
            setFindReplaceVisible(false);
          }}
        />

        <ProjectSearchPanel
          visible={projectSearchVisible}
          tabs={tabs}
          onClose={() => setProjectSearchVisible(false)}
          onOpenResult={openFileById}
        />

        <SourceControlPanel
          visible={scmVisible}
          changes={changes}
          onClose={() => setScmVisible(false)}
          onCommit={commitChanges}
          onPush={() => setTerminalOutput((p) => [...p, '$ git push', 'Everything up-to-date'])}
          onPull={() => setTerminalOutput((p) => [...p, '$ git pull', 'Already up to date.'])}
        />

        <SettingsPanel
          visible={settingsVisible}
          useLigatures={useLigatures}
          showMinimap={showMinimap}
          autosaveEnabled={autosaveEnabled}
          developerKeyboardEnabled={developerKeyboardEnabled}
          onClose={() => setSettingsVisible(false)}
          onToggleLigatures={() => setUseLigatures((v) => !v)}
          onToggleMinimap={() => setShowMinimap((v) => !v)}
          onToggleAutosave={() => setAutosaveEnabled((v) => !v)}
          onToggleDeveloperKeyboard={() => setDeveloperKeyboardEnabled((v) => !v)}
        />

        <RemoteWorkspacePanel
          visible={remoteVisible}
          connectedHost={remoteHost}
          onClose={() => setRemoteVisible(false)}
          onConnect={(host) => {
            setRemoteHost(host);
            setRemoteVisible(false);
          }}
          onDisconnect={() => setRemoteHost(null)}
        />

        <AiChatPanel
          visible={aiVisible}
          messages={aiMessages}
          context={aiContext}
          onClose={() => setAiVisible(false)}
          onSend={sendAi}
          onChangeContext={setAiContext}
          initialPrompt={aiInitialPrompt}
        />

        <ComponentLauncherPanel
          visible={launcherVisible}
          onClose={() => setLauncherVisible(false)}
          onLaunch={runLauncher}
        />

        <QuickNavigationPanel
          visible={quickNavVisible}
          content={activeTab?.content ?? ''}
          onClose={() => setQuickNavVisible(false)}
          onJumpToLine={(line) => {
            setCurrentLine(line);
            setQuickNavVisible(false);
          }}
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
  terminalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  terminalSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 22,
  },
});
