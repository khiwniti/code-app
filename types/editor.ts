export interface FileTab {
  id: string;
  name: string;
  path: string;
  language: string;
  content: string;
  unsaved: boolean;
  baseContent?: string;
}

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  language?: string;
  children?: FileNode[];
  expanded?: boolean;
}

export interface EditorState {
  tabs: FileTab[];
  activeTabId: string | null;
  fontSize: number;
  lineCount: number;
  currentLine: number;
  currentColumn: number;
  gitBranch: string;
  indentation: string;
  encoding: string;
}

export interface EditorSessionSnapshot {
  tabs: FileTab[];
  activeTabId: string | null;
  currentLine: number;
  showMinimap: boolean;
  useLigatures: boolean;
  autosaveEnabled: boolean;
  developerKeyboardEnabled: boolean;
  remoteHost: string | null;
}
