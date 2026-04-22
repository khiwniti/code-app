import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  Switch,
  TextInput,
  ScrollView,
} from 'react-native';

import { colors, fonts } from '@/constants/theme';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  McpServer,
  SkillEntry,
  loadSettings,
  saveSettings,
} from '@/utils/settingsStore';

type TabId = 'editor' | 'ai' | 'mcp' | 'skills';

const TABS: { id: TabId; label: string }[] = [
  { id: 'editor', label: 'Editor' },
  { id: 'ai', label: 'AI Provider' },
  { id: 'mcp', label: 'MCP' },
  { id: 'skills', label: 'Skills' },
];

interface SettingsPanelProps {
  visible: boolean;
  useLigatures: boolean;
  showMinimap: boolean;
  autosaveEnabled: boolean;
  developerKeyboardEnabled: boolean;
  onClose: () => void;
  onToggleLigatures: () => void;
  onToggleMinimap: () => void;
  onToggleAutosave: () => void;
  onToggleDeveloperKeyboard: () => void;
  settings?: AppSettings;
  onSettingsChange?: (s: AppSettings) => void;
}

export function SettingsPanel({
  visible,
  useLigatures,
  showMinimap,
  autosaveEnabled,
  developerKeyboardEnabled,
  onClose,
  onToggleLigatures,
  onToggleMinimap,
  onToggleAutosave,
  onToggleDeveloperKeyboard,
  settings: settingsProp,
  onSettingsChange,
}: SettingsPanelProps) {
  const [tab, setTab] = useState<TabId>('editor');
  const [settings, setSettings] = useState<AppSettings>(settingsProp ?? DEFAULT_SETTINGS);

  useEffect(() => {
    if (settingsProp) setSettings(settingsProp);
    else setSettings(loadSettings());
  }, [settingsProp, visible]);

  const update = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
    onSettingsChange?.(next);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Text style={styles.close}>Done</Text>
            </Pressable>
          </View>

          <View style={styles.tabBar}>
            {TABS.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => setTab(t.id)}
                style={[styles.tab, tab === t.id && styles.tabActive]}
              >
                <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
            showsVerticalScrollIndicator={false}
          >
            {tab === 'editor' && (
              <EditorTab
                useLigatures={useLigatures}
                showMinimap={showMinimap}
                autosaveEnabled={autosaveEnabled}
                developerKeyboardEnabled={developerKeyboardEnabled}
                onToggleLigatures={onToggleLigatures}
                onToggleMinimap={onToggleMinimap}
                onToggleAutosave={onToggleAutosave}
                onToggleDeveloperKeyboard={onToggleDeveloperKeyboard}
              />
            )}
            {tab === 'ai' && <AiTab settings={settings} update={update} />}
            {tab === 'mcp' && <McpTab settings={settings} update={update} />}
            {tab === 'skills' && <SkillsTab settings={settings} update={update} />}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function ToggleRow({
  title,
  hint,
  value,
  onToggle,
}: {
  title: string;
  hint: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowHint}>{hint}</Text>
      </View>
      <Switch value={value} onValueChange={onToggle} />
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  secure,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  secure?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, multiline && { minHeight: 80, textAlignVertical: 'top' }]}
        autoCapitalize="none"
        autoCorrect={false}
        multiline={multiline}
        secureTextEntry={secure}
      />
    </View>
  );
}

function EditorTab(props: {
  useLigatures: boolean;
  showMinimap: boolean;
  autosaveEnabled: boolean;
  developerKeyboardEnabled: boolean;
  onToggleLigatures: () => void;
  onToggleMinimap: () => void;
  onToggleAutosave: () => void;
  onToggleDeveloperKeyboard: () => void;
}) {
  return (
    <>
      <ToggleRow
        title="Font Ligatures"
        hint="Enable code typography ligatures"
        value={props.useLigatures}
        onToggle={props.onToggleLigatures}
      />
      <ToggleRow
        title="Minimap"
        hint="Show minimap while editing"
        value={props.showMinimap}
        onToggle={props.onToggleMinimap}
      />
      <ToggleRow
        title="Autosave Drafts"
        hint="Persist unsaved changes automatically"
        value={props.autosaveEnabled}
        onToggle={props.onToggleAutosave}
      />
      <ToggleRow
        title="Developer Keyboard"
        hint="Extra coding keys for software keyboard"
        value={props.developerKeyboardEnabled}
        onToggle={props.onToggleDeveloperKeyboard}
      />
    </>
  );
}

function AiTab({
  settings,
  update,
}: {
  settings: AppSettings;
  update: (s: AppSettings) => void;
}) {
  const ai = settings.ai;
  const setAi = (patch: Partial<typeof ai>) =>
    update({ ...settings, ai: { ...ai, ...patch } });

  return (
    <>
      <Text style={styles.sectionHint}>
        Configure the LLM endpoint used by AI Chat. Any OpenAI-compatible
        chat/completions URL works (NVIDIA, Together, Groq, OpenAI, Anthropic
        proxies, local Ollama, etc.).
      </Text>
      <Field
        label="Provider Name"
        value={ai.name}
        onChange={(v) => setAi({ name: v })}
        placeholder="NVIDIA"
      />
      <Field
        label="Base URL (chat/completions endpoint)"
        value={ai.baseUrl}
        onChange={(v) => setAi({ baseUrl: v })}
        placeholder="https://integrate.api.nvidia.com/v1/chat/completions"
      />
      <Field
        label="API Key (overrides server NVIDIA_API_KEY)"
        value={ai.apiKey}
        onChange={(v) => setAi({ apiKey: v })}
        placeholder="leave blank to use server-side key"
        secure
      />
      <Field
        label="Model"
        value={ai.model}
        onChange={(v) => setAi({ model: v })}
        placeholder="meta/llama-3.1-70b-instruct"
      />
      <Field
        label="System Prompt"
        value={ai.systemPrompt}
        onChange={(v) => setAi({ systemPrompt: v })}
        placeholder="You are a helpful assistant..."
        multiline
      />
    </>
  );
}

function McpTab({
  settings,
  update,
}: {
  settings: AppSettings;
  update: (s: AppSettings) => void;
}) {
  const addServer = () => {
    const id = `mcp-${Date.now()}`;
    update({
      ...settings,
      mcpServers: [
        ...settings.mcpServers,
        { id, name: 'New Server', url: '', command: '', enabled: false },
      ],
    });
  };
  const patch = (id: string, p: Partial<McpServer>) =>
    update({
      ...settings,
      mcpServers: settings.mcpServers.map((s) => (s.id === id ? { ...s, ...p } : s)),
    });
  const remove = (id: string) =>
    update({ ...settings, mcpServers: settings.mcpServers.filter((s) => s.id !== id) });

  return (
    <>
      <Text style={styles.sectionHint}>
        Model Context Protocol servers. Configure SSE/HTTP URL or stdio command
        (e.g. `npx @modelcontextprotocol/server-filesystem /workspace`).
      </Text>
      {settings.mcpServers.length === 0 ? (
        <Text style={styles.empty}>No MCP servers configured.</Text>
      ) : (
        settings.mcpServers.map((s) => (
          <View key={s.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Switch value={s.enabled} onValueChange={(v) => patch(s.id, { enabled: v })} />
              <TextInput
                value={s.name}
                onChangeText={(v) => patch(s.id, { name: v })}
                placeholder="Server name"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { flex: 1, marginHorizontal: 8 }]}
              />
              <Pressable onPress={() => remove(s.id)} hitSlop={6}>
                <Text style={styles.danger}>Remove</Text>
              </Pressable>
            </View>
            <Field
              label="URL (SSE / HTTP)"
              value={s.url}
              onChange={(v) => patch(s.id, { url: v })}
              placeholder="https://example.com/mcp"
            />
            <Field
              label="Command (stdio)"
              value={s.command}
              onChange={(v) => patch(s.id, { command: v })}
              placeholder="npx @modelcontextprotocol/server-..."
            />
          </View>
        ))
      )}
      <Pressable onPress={addServer} style={styles.addBtn}>
        <Text style={styles.addBtnText}>+ Add MCP Server</Text>
      </Pressable>
    </>
  );
}

function SkillsTab({
  settings,
  update,
}: {
  settings: AppSettings;
  update: (s: AppSettings) => void;
}) {
  const addSkill = () => {
    const id = `skill-${Date.now()}`;
    update({
      ...settings,
      skills: [
        ...settings.skills,
        { id, name: 'New Skill', description: '', enabled: true },
      ],
    });
  };
  const patch = (id: string, p: Partial<SkillEntry>) =>
    update({
      ...settings,
      skills: settings.skills.map((s) => (s.id === id ? { ...s, ...p } : s)),
    });
  const remove = (id: string) =>
    update({ ...settings, skills: settings.skills.filter((s) => s.id !== id) });

  return (
    <>
      <Text style={styles.sectionHint}>
        Skills are prompt plugins the AI can invoke. Enabled skills are listed
        in the AI Chat context.
      </Text>
      {settings.skills.map((s) => (
        <View key={s.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Switch value={s.enabled} onValueChange={(v) => patch(s.id, { enabled: v })} />
            <TextInput
              value={s.name}
              onChangeText={(v) => patch(s.id, { name: v })}
              placeholder="Skill name"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { flex: 1, marginHorizontal: 8 }]}
            />
            <Pressable onPress={() => remove(s.id)} hitSlop={6}>
              <Text style={styles.danger}>Remove</Text>
            </Pressable>
          </View>
          <Field
            label="Description / instructions"
            value={s.description}
            onChange={(v) => patch(s.id, { description: v })}
            placeholder="What this skill does..."
            multiline
          />
        </View>
      ))}
      <Pressable onPress={addSkill} style={styles.addBtn}>
        <Text style={styles.addBtnText}>+ Add Skill</Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  panel: {
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: { color: colors.textPrimary, fontFamily: fonts.ui, fontSize: 14 },
  close: { color: colors.accent, fontFamily: fonts.ui, fontSize: 12 },
  tabBar: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: { paddingVertical: 8, paddingHorizontal: 10 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: colors.accent },
  tabText: { color: colors.textSecondary, fontFamily: fonts.ui, fontSize: 12 },
  tabTextActive: { color: colors.textPrimary },
  body: { maxHeight: 540 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: colors.surface1,
  },
  rowTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 12,
    marginBottom: 2,
  },
  rowHint: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 10,
  },
  sectionHint: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 10,
    lineHeight: 14,
    marginBottom: 4,
  },
  field: { gap: 4 },
  fieldLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    gap: 8,
    backgroundColor: colors.surface1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  danger: { color: '#e57373', fontFamily: fonts.ui, fontSize: 11 },
  addBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  addBtnText: { color: colors.accent, fontFamily: fonts.ui, fontSize: 12 },
  empty: {
    color: colors.textMuted,
    fontFamily: fonts.ui,
    fontSize: 11,
    fontStyle: 'italic',
    paddingVertical: 6,
  },
});
