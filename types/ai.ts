export type AiContextScope =
  | 'selectedText'
  | 'currentFile'
  | 'openTabs'
  | 'workspace'
  | 'gitDiff'
  | 'terminal';

export interface AiContextControls {
  scopes: Record<AiContextScope, boolean>;
  privacyMode: boolean;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  createdAt: number;
}

export type AiInlineAction =
  | 'explain'
  | 'refactor'
  | 'fix'
  | 'addComments'
  | 'generateTests';

export interface AiEditProposal {
  title: string;
  before: string;
  after: string;
  summary: string;
}
