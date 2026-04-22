export interface AiProviderConfig {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
}

export interface McpServer {
  id: string;
  name: string;
  url: string;
  command: string;
  enabled: boolean;
}

export interface SkillEntry {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export interface AppSettings {
  ai: AiProviderConfig;
  mcpServers: McpServer[];
  skills: SkillEntry[];
}

export const DEFAULT_SETTINGS: AppSettings = {
  ai: {
    name: 'NVIDIA',
    baseUrl: 'https://integrate.api.nvidia.com/v1/chat/completions',
    apiKey: '',
    model: 'meta/llama-3.1-70b-instruct',
    systemPrompt:
      'You are an expert pair-programmer integrated into a mobile VS Code clone. Be concise, return code in fenced blocks when relevant.',
  },
  mcpServers: [],
  skills: [
    {
      id: 'skill-explain',
      name: 'Explain Code',
      description: 'Summarise the active file in plain English.',
      enabled: true,
    },
    {
      id: 'skill-refactor',
      name: 'Refactor Suggestions',
      description: 'Propose refactors for selected snippets.',
      enabled: true,
    },
  ],
};

const KEY = 'vscode-mobile.settings.v1';

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ai: { ...DEFAULT_SETTINGS.ai, ...(parsed.ai ?? {}) },
      mcpServers: Array.isArray(parsed.mcpServers) ? parsed.mcpServers : [],
      skills: Array.isArray(parsed.skills) ? parsed.skills : DEFAULT_SETTINGS.skills,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: AppSettings): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}
