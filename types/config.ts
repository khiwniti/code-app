export interface McpServerConfig {
  id: string;
  name: string;
  endpoint: string;
  enabled: boolean;
}

export interface SkillConfig {
  id: string;
  name: string;
  enabled: boolean;
}

export interface PluginConfig {
  id: string;
  name: string;
  enabled: boolean;
  version?: string;
}

export interface CompatibleConfigBundleV1 {
  version: 1;
  mcpServers: McpServerConfig[];
  skills: SkillConfig[];
  plugins: PluginConfig[];
}
