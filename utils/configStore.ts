import AsyncStorage from '@react-native-async-storage/async-storage';

import { CompatibleConfigBundleV1 } from '@/types/config';

const CONFIG_KEY = 'vscode-mobile-compatible-config-v1';

export const DEFAULT_CONFIG: CompatibleConfigBundleV1 = {
  version: 1,
  mcpServers: [
    {
      id: 'cursor-ide-browser',
      name: 'MCP Surfer (Browser)',
      endpoint: 'mcp://cursor-ide-browser',
      enabled: true,
    },
  ],
  skills: [
    { id: 'babysit', name: 'Babysit PR', enabled: true },
    { id: 'canvas', name: 'Canvas', enabled: true },
    { id: 'create-hook', name: 'Create Hook', enabled: false },
    { id: 'create-rule', name: 'Create Rule', enabled: false },
    { id: 'create-skill', name: 'Create Skill', enabled: false },
  ],
  plugins: [{ id: 'extensions-curated', name: 'Curated Extensions', enabled: true, version: '1.0' }],
};

export async function loadCompatibleConfig(): Promise<CompatibleConfigBundleV1> {
  const raw = await AsyncStorage.getItem(CONFIG_KEY);
  if (!raw) return DEFAULT_CONFIG;
  try {
    const parsed = JSON.parse(raw) as CompatibleConfigBundleV1;
    if (parsed?.version !== 1) return DEFAULT_CONFIG;
    return parsed;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function saveCompatibleConfig(config: CompatibleConfigBundleV1): Promise<void> {
  await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function normalizeCompatibleConfig(
  partial: Partial<CompatibleConfigBundleV1>
): CompatibleConfigBundleV1 {
  return {
    version: 1,
    mcpServers: partial.mcpServers ?? DEFAULT_CONFIG.mcpServers,
    skills: partial.skills ?? DEFAULT_CONFIG.skills,
    plugins: partial.plugins ?? DEFAULT_CONFIG.plugins,
  };
}
