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
import { FileNode, FileTab } from '@/types/editor';
import {
  AiChatMessage,
  AiContextControls,
} from '@/types/ai';

import { AppSettings, DEFAULT_SETTINGS, loadSettings } from '@/utils/settingsStore';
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

type FsItem = {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  language?: string;
};

async function fsList(p: string): Promise<FsItem[]> {
  const res = await fetch(`/api/fs?path=${encodeURIComponent(p)}`);
  const data = await res.json();
  return (data.items ?? []) as FsItem[];
}

async function fsRead(p: string): Promise<{ content: string; language?: string; name: string }> {
  const res = await fetch(`/api/fs?mode=read&path=${encodeURIComponent(p)}`);
  if (!res.ok) throw new Error(`read failed for ${p}`);
  return res.json();
}

async function fsWrite(p: string, content: string): Promise<void> {
  const res = await fetch('/api/fs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: p, content }),
  });
  if (!res.ok) throw new Error(`write failed for ${p}`);
}

function itemToNode(it: FsItem): FileNode {
  return {
    id: it.path,
    name: it.name,
    path: it.path,
    type: it.type,
    language: it.language,
    children: it.type === 'folder' ? [] : undefined,
    expanded: false,
  };
}

function updateNodeChildren(
  nodes: FileNode[],
  targetPath: string,
  children: FileNode[],
  expand: boolean,
): FileNode[] {
  return nodes.map((n) => {
    if (n.path === targetPath) {
      return { ...n, children, expanded: expand };
    }
    if (n.children) {
      return { ...n, children: updateNodeChildren(n.children, targetPath, children, expand) };
    }
    return n;
  });
}

function toggleNodeExpanded(nodes: FileNode[], targetPath: string): FileNode[] {
  return nodes.map((n) => {
    if (n.path === targetPath) return { ...n, expanded: !n.expanded };
    if (n.children) return { ...n, children: toggleNodeExpanded(n.children, targetPath) };
    return n;
  });
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  // Workspace state — loaded from real fs
  const [files, setFiles] = useState<FileNode[]>([]);
  const [tabs, setTabs] = useState<FileTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<ActivityId>('explorer');
  const [currentLine, setCurrentLine] = useState(1);
  const [changes, setChanges] = useState<GitChange[]>([]);
  const [gitBranch, setGitBranch] = useState('main');
  const [remoteHost, setRemoteHost] = useState<string | null>(null);

  // App settings (AI provider, MCP, skills)
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  // UI state
  const [fontSize] = useState(isWide ? 13 : 12);
  const [showMinimap, setShowMinimap] = useState(false);
  const [useLigatures, setUseLigatures] = useState(true);
  const [autosaveEnabled, setAutosaveEnabled] = useState(false);
  const [developerKeyboardEnabled, setDeveloperKeyboardEnabled] = useState(false);

  // Overlays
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

  // Ai
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([]);
  const [aiContext, setAiContext] = useState<AiContextControls>(DEFAULT_AI_CONTEXT);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | null>(null);

  // Terminal
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    'VS Code Mobile Terminal — bash (real shell on the host)',
    'Try: ls, pwd, node -v, git status, cat package.json',
    '',
  ]);
  const [shellSessionId, setShellSessionId] = useState<string | null>(null);
  const [shellCwd, setShellCwd] = useState<string>('~/workspace');

  const drawerAnim = useRef(new Animated.Value(-320)).current;
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    Animated.timing(drawerAnim, {
      toValue: explorerVisible ? 0 : -320,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [explorerVisible, drawerAnim]);

  // Load real file tree on mount
  useEffect(() => {
    (async () => {
      try {
        const items = await fsList('.');
        setFiles(items.map(itemToNode));
      } catch (e) {
        console.warn('fs list failed', e);
      }
      try {
        const r = await fetch('/api/git');
        const d = await r.json();
        setGitBranch(d.branch ?? 'main');
        setChanges(d.changes ?? []);
      } catch {}
    })();
  }, []);

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) ?? null,
    [tabs, activeTabId]
  );
  const hasUnsaved = useMemo(() => tabs.some((t) => t.unsaved), [tabs]);

  // Folder expand / lazy load
  const toggleFolder = async (id: string) => {
    let needsLoad = false;
    setFiles((prev) => {
      const find = (nodes: FileNode[]): FileNode | null => {
        for (const n of nodes) {
          if (n.id === id) return n;
          if (n.children) {
            const r = find(n.children);
            if (r) return r;
          }
        }
        return null;
      };
      const target = find(prev);
      if (target && target.type === 'folder' && !target.expanded && (!target.children || target.children.length === 0)) {
        needsLoad = true;
      }
      return toggleNodeExpanded(prev, id);
    });
    if (needsLoad) {
      try {
        const items = await fsList(id);
        setFiles((prev) => updateNodeChildren(prev, id, items.map(itemToNode), true));
      } catch (e) {
        console.warn('expand failed', e);
      }
    }
  };

  // Open a real file (lazy load content)
  const openFile = async (node: FileNode) => {
    if (node.type !== 'file') return;
    const existing = tabs.find((t) => t.path === node.path);
    if (existing) {
      setActiveTabId(existing.id);
      setCurrentLine(1);
      setExplorerVisible(false);
      return;
    }
    try {
      const data = await fsRead(node.path);
      const newTab: FileTab = {
        id: node.path,
        name: node.name,
        path: node.path,
        language: data.language ?? node.language ?? 'txt',
        content: data.content,
        baseContent: data.content,
        unsaved: false,
      };
      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(newTab.id);
      setCurrentLine(1);
      setExplorerVisible(false);
    } catch (e: any) {
      setTerminalOutput((p) => [...p, `[fs] open ${node.path} failed: ${e?.message ?? e}`]);
    }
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

  // Save active tab to disk
  const saveActive = async () => {
    if (!activeTab) return;
    try {
      await fsWrite(activeTab.path, activeTab.content);
      setTabs((prev) =>
        prev.map((t) => (t.id === activeTab.id ? { ...t, unsaved: false, baseContent: t.content } : t))
      );
      // refresh git
      try {
        const r = await fetch('/api/git');
        const d = await r.json();
        setChanges(d.changes ?? []);
      } catch {}
    } catch (e: any) {
      setTerminalOutput((p) => [...p, `[fs] save failed: ${e?.message ?? e}`]);
    }
  };
  const saveAll = async () => {
    for (const t of tabs.filter((x) => x.unsaved)) {
      try { await fsWrite(t.path, t.content); } catch {}
    }
    setTabs((prev) => prev.map((t) => ({ ...t, unsaved: false, baseContent: t.content })));
  };

  // Project search via real grep — open tab and jump
  const openFileById = useCallback(
    async (filePath: string, line: number) => {
      const existing = tabs.find((t) => t.path === filePath);
      if (existing) {
        setActiveTabId(existing.id);
        setCurrentLine(line);
      } else {
        try {
          const data = await fsRead(filePath);
          const newTab: FileTab = {
            id: filePath,
            name: filePath.split('/').pop() ?? filePath,
            path: filePath,
            language: data.language ?? 'txt',
            content: data.content,
            baseContent: data.content,
            unsaved: false,
          };
          setTabs((prev) => [...prev, newTab]);
          setActiveTabId(newTab.id);
          setCurrentLine(line);
        } catch {}
      }
      setProjectSearchVisible(false);
      setQuickNavVisible(false);
    },
    [tabs]
  );

  const handleActivitySelect = (id: ActivityId) => {
    setActivePanel(id);
    if (isWide) return;
    switch (id) {
      case 'explorer': setExplorerVisible(true); break;
      case 'search': setProjectSearchVisible(true); break;
      case 'scm':
        refreshGit();
        setScmVisible(true);
        break;
      case 'terminal': setTerminalVisible(true); break;
      case 'remote': setRemoteVisible(true); break;
      case 'ai': setAiVisible(true); break;
      case 'extensions': setLauncherVisible(true); break;
    }
  };

  const refreshGit = async () => {
    try {
      const r = await fetch('/api/git');
      const d = await r.json();
      setGitBranch(d.branch ?? 'main');
      setChanges(d.changes ?? []);
    } catch {}
  };

  const runCommand = (commandId: string) => {
    if (commandId.startsWith('aiNL:')) {
      setAiInitialPrompt(commandId.slice('aiNL:'.length));
      setAiVisible(true);
      return;
    }
    switch (commandId) {
      case 'save': saveActive(); break;
      case 'saveAll': saveAll(); break;
      case 'closeTab': if (activeTabId) closeTab(activeTabId); break;
      case 'toggleExplorer': setExplorerVisible((v) => !v); break;
      case 'findReplace': setFindReplaceVisible(true); break;
      case 'projectSearch': setProjectSearchVisible(true); break;
      case 'goToLine':
      case 'goToSymbol': setQuickNavVisible(true); break;
      case 'terminal': setTerminalVisible(true); break;
      case 'remoteConnect': setRemoteVisible(true); break;
      case 'aiChat':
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
        refreshGit();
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
        setTerminalOutput((prev) => [...prev, `> ${commandId}: done`]);
        break;
    }
  };

  const runLauncher = (target: any) => {
    switch (target) {
      case 'commandPalette': setPaletteVisible(true); break;
      case 'explorer': setExplorerVisible(true); break;
      case 'terminal': setTerminalVisible(true); break;
      case 'searchReplace': setFindReplaceVisible(true); break;
      case 'projectSearch': setProjectSearchVisible(true); break;
      case 'sourceControl': refreshGit(); setScmVisible(true); break;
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
        setTerminalOutput((p) => [...p, '> Local device connect: open Expo Go and scan the QR.']);
        setTerminalVisible(true);
        break;
    }
  };

  // AI — real NVIDIA call
  const sendAi = async (text: string, ctx: AiContextControls) => {
    const now = Date.now();
    setAiContext(ctx);
    const userMsg: AiChatMessage = {
      id: `u-${now}`,
      role: 'user',
      text,
      createdAt: now,
    };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiInitialPrompt(null);

    // Build context
    let contextText = '';
    if (!ctx.privacyMode) {
      const parts: string[] = [];
      if (ctx.scopes.currentFile && activeTab) {
        parts.push(`# Current file: ${activeTab.path}\n\`\`\`${activeTab.language}\n${activeTab.content.slice(0, 4000)}\n\`\`\``);
      }
      if (ctx.scopes.openTabs) {
        parts.push(`# Open tabs:\n${tabs.map((t) => `- ${t.path}`).join('\n')}`);
      }
      if (ctx.scopes.terminal) {
        parts.push(`# Recent terminal output:\n${terminalOutput.slice(-30).join('\n')}`);
      }
      if (ctx.scopes.gitDiff) {
        parts.push(`# Git changes:\n${changes.map((c) => `${c.type}: ${c.path}`).join('\n')}`);
      }
      contextText = parts.join('\n\n');
    }

    const history = aiMessages.map((m) => ({
      role: (m.role === 'user' || m.role === 'assistant') ? m.role : 'user' as const,
      content: m.text,
    }));

    try {
      const enabledSkills = settings.skills.filter((s) => s.enabled);
      const enabledMcp = settings.mcpServers.filter((s) => s.enabled);
      const skillsBlock = enabledSkills.length
        ? `\n\nAvailable skills:\n${enabledSkills.map((s) => `- ${s.name}: ${s.description}`).join('\n')}`
        : '';
      const mcpBlock = enabledMcp.length
        ? `\n\nConnected MCP servers:\n${enabledMcp.map((s) => `- ${s.name} (${s.url || s.command})`).join('\n')}`
        : '';

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          history,
          contextText: contextText + skillsBlock + mcpBlock,
          privacyMode: ctx.privacyMode,
          provider: {
            baseUrl: settings.ai.baseUrl,
            apiKey: settings.ai.apiKey,
            model: settings.ai.model,
            systemPrompt: settings.ai.systemPrompt,
          },
        }),
      });
      const data = await res.json();
      const reply = data.reply ?? data.error ?? '(no response)';
      setAiMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: reply, createdAt: Date.now() },
      ]);
    } catch (e: any) {
      setAiMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: `[error] ${e?.message ?? e}`, createdAt: Date.now() },
      ]);
    }
  };

  // Terminal — real shell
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
      const data = await res.json();
      if (data.sessionId) setShellSessionId(data.sessionId);
      if (data.cwd) {
        const home = '/home/runner';
        setShellCwd(data.cwd.startsWith(home) ? '~' + data.cwd.slice(home.length) : data.cwd);
      }
      const lines = (data.output ?? '').split('\n');
      if (lines.length && lines[lines.length - 1] === '') lines.pop();
      setTerminalOutput((prev) => [...prev, ...lines, '']);
    } catch (e: any) {
      setTerminalOutput((prev) => [...prev, `[network error] ${e?.message ?? e}`, '']);
    }
  };

  // Source control — real git
  const commitChanges = async (message: string) => {
    setTerminalOutput((p) => [...p, `$ git commit -m "${message}"`]);
    try {
      const r = await fetch('/api/git', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'commit', message }),
      });
      const d = await r.json();
      if (d.log) setTerminalOutput((p) => [...p, ...d.log, '']);
    } catch (e: any) {
      setTerminalOutput((p) => [...p, `[git] ${e?.message ?? e}`]);
    }
    await refreshGit();
    setScmVisible(false);
  };

  const gitAction = async (action: 'push' | 'pull') => {
    try {
      const r = await fetch('/api/git', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const d = await r.json();
      if (d.log) setTerminalOutput((p) => [...p, ...d.log, '']);
    } catch (e: any) {
      setTerminalOutput((p) => [...p, `[git] ${e?.message ?? e}`]);
    }
    await refreshGit();
  };

  // Developer keyboard
  const applyDevKey = (key: any) => {
    if (key === 'save') return saveActive();
    if (key === 'palette') return setPaletteVisible(true);
    if (key === 'find') return setFindReplaceVisible(true);
    if (key === 'terminal') return setTerminalVisible((v) => !v);
    if (key === 'up') return setCurrentLine((l) => Math.max(1, l - 1));
    if (key === 'down') {
      const lines = activeTab ? activeTab.content.split('\n').length : 1;
      return setCurrentLine((l) => Math.min(lines, l + 1));
    }
    if (key === 'left' || key === 'right' || key === 'undo' || key === 'redo') return;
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
              fileName={activeTab?.name ?? 'No file open'}
              filePath={activeTab?.path ?? ''}
              onSearchPress={() => setFindReplaceVisible(true)}
              onSourceControlPress={() => { refreshGit(); setScmVisible(true); }}
              onExtensionsPress={() => setLauncherVisible(true)}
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
          gitBranch={gitBranch}
          indentation="Spaces: 2"
          encoding="UTF-8"
          hasUnsaved={hasUnsaved}
          remoteHost={remoteHost}
          syncState={autosaveEnabled ? 'synced' : 'pending'}
        />

        <FAB onPress={() => setTerminalVisible((v) => !v)} />

        <FileExplorerDrawer
          visible={explorerVisible && !isWide}
          files={files}
          activeFilePath={activeTab?.path ?? null}
          onFileOpen={openFile}
          onFolderToggle={toggleFolder}
          onClose={() => setExplorerVisible(false)}
          slideAnim={drawerAnim}
        />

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
          onPush={() => gitAction('push')}
          onPull={() => gitAction('pull')}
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
          settings={settings}
          onSettingsChange={setSettings}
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
  safe: { flex: 1, backgroundColor: colors.bg },
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, flexDirection: 'row' },
  editorColumn: { flex: 1, backgroundColor: colors.bg },
  canvasWrap: { flex: 1 },
  emptyState: { flex: 1, backgroundColor: colors.bg },
});
