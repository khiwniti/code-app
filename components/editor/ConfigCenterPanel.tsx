import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
  Switch,
} from 'react-native';

import { colors, fonts } from '@/constants/theme';
import { CompatibleConfigBundleV1 } from '@/types/config';
import {
  loadCompatibleConfig,
  saveCompatibleConfig,
  normalizeCompatibleConfig,
} from '@/utils/configStore';

type Section = 'mcp' | 'skills' | 'plugins' | 'exportImport';

interface ConfigCenterPanelProps {
  visible: boolean;
  onClose: () => void;
}

export function ConfigCenterPanel({ visible, onClose }: ConfigCenterPanelProps) {
  const [section, setSection] = useState<Section>('mcp');
  const [config, setConfig] = useState<CompatibleConfigBundleV1 | null>(null);
  const [jsonDraft, setJsonDraft] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    (async () => {
      const loaded = await loadCompatibleConfig();
      setConfig(loaded);
      setJsonDraft(JSON.stringify(loaded, null, 2));
      setJsonError(null);
    })();
  }, [visible]);

  const exportText = useMemo(() => {
    if (!config) return '';
    return JSON.stringify(config, null, 2);
  }, [config]);

  const setAndPersist = async (next: CompatibleConfigBundleV1) => {
    setConfig(next);
    setJsonDraft(JSON.stringify(next, null, 2));
    setJsonError(null);
    await saveCompatibleConfig(next);
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Configuration Center</Text>
            <Pressable onPress={onClose}>
              <Text style={styles.close}>Done</Text>
            </Pressable>
          </View>

          <View style={styles.tabs}>
            <Pressable
              onPress={() => setSection('mcp')}
              style={[styles.tab, section === 'mcp' && styles.tabActive]}
            >
              <Text style={[styles.tabText, section === 'mcp' && styles.tabTextActive]}>
                MCP
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSection('skills')}
              style={[styles.tab, section === 'skills' && styles.tabActive]}
            >
              <Text
                style={[styles.tabText, section === 'skills' && styles.tabTextActive]}
              >
                Skills
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSection('plugins')}
              style={[styles.tab, section === 'plugins' && styles.tabActive]}
            >
              <Text
                style={[styles.tabText, section === 'plugins' && styles.tabTextActive]}
              >
                Plugins
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSection('exportImport')}
              style={[styles.tab, section === 'exportImport' && styles.tabActive]}
            >
              <Text
                style={[
                  styles.tabText,
                  section === 'exportImport' && styles.tabTextActive,
                ]}
              >
                Config
              </Text>
            </Pressable>
          </View>

          {!config ? (
            <Text style={styles.loading}>Loading config…</Text>
          ) : (
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {section === 'mcp' && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>MCP Surfer / Server Configuration</Text>
                  <Text style={styles.sectionHint}>
                    Toggle MCP servers used for browsing/tools. Endpoints are identifiers or URLs.
                  </Text>
                  {config.mcpServers.map((srv) => (
                    <View key={srv.id} style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>{srv.name}</Text>
                        <Text style={styles.rowHint}>{srv.endpoint}</Text>
                      </View>
                      <Switch
                        value={srv.enabled}
                        onValueChange={async (enabled) => {
                          const next = {
                            ...config,
                            mcpServers: config.mcpServers.map((s) =>
                              s.id === srv.id ? { ...s, enabled } : s
                            ),
                          };
                          await setAndPersist(next);
                        }}
                      />
                    </View>
                  ))}
                </View>
              )}

              {section === 'skills' && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Skill Configuration</Text>
                  <Text style={styles.sectionHint}>
                    Enable/disable built-in skills used by the agent.
                  </Text>
                  {config.skills.map((skill) => (
                    <View key={skill.id} style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>{skill.name}</Text>
                        <Text style={styles.rowHint}>id: {skill.id}</Text>
                      </View>
                      <Switch
                        value={skill.enabled}
                        onValueChange={async (enabled) => {
                          const next = {
                            ...config,
                            skills: config.skills.map((s) =>
                              s.id === skill.id ? { ...s, enabled } : s
                            ),
                          };
                          await setAndPersist(next);
                        }}
                      />
                    </View>
                  ))}
                </View>
              )}

              {section === 'plugins' && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Plugin / Extension Configuration</Text>
                  <Text style={styles.sectionHint}>
                    Curated plugin switches. This demo stores a lightweight enable list.
                  </Text>
                  {config.plugins.map((p) => (
                    <View key={p.id} style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>{p.name}</Text>
                        <Text style={styles.rowHint}>
                          {p.version ? `v${p.version}` : `id: ${p.id}`}
                        </Text>
                      </View>
                      <Switch
                        value={p.enabled}
                        onValueChange={async (enabled) => {
                          const next = {
                            ...config,
                            plugins: config.plugins.map((x) =>
                              x.id === p.id ? { ...x, enabled } : x
                            ),
                          };
                          await setAndPersist(next);
                        }}
                      />
                    </View>
                  ))}
                </View>
              )}

              {section === 'exportImport' && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Open Compatible Config</Text>
                  <Text style={styles.sectionHint}>
                    Export/import a JSON bundle compatible with this app’s config format.
                  </Text>
                  <Text style={styles.subLabel}>Export</Text>
                  <TextInput
                    value={exportText}
                    editable={false}
                    multiline
                    style={[styles.jsonBox, { opacity: 0.95 }]}
                  />

                  <Text style={[styles.subLabel, { marginTop: 12 }]}>Import / Edit</Text>
                  <TextInput
                    value={jsonDraft}
                    onChangeText={(t) => {
                      setJsonDraft(t);
                      setJsonError(null);
                    }}
                    multiline
                    style={styles.jsonBox}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  {jsonError ? <Text style={styles.error}>{jsonError}</Text> : null}
                  <View style={styles.actions}>
                    <Pressable
                      style={styles.btn}
                      onPress={async () => {
                        const loaded = await loadCompatibleConfig();
                        setConfig(loaded);
                        setJsonDraft(JSON.stringify(loaded, null, 2));
                        setJsonError(null);
                      }}
                    >
                      <Text style={styles.btnText}>Reload</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.btn, styles.primaryBtn]}
                      onPress={async () => {
                        try {
                          const parsed = JSON.parse(jsonDraft) as Partial<CompatibleConfigBundleV1>;
                          const next = normalizeCompatibleConfig(parsed);
                          await setAndPersist(next);
                        } catch {
                          setJsonError('Invalid JSON. Fix and try again.');
                        }
                      }}
                    >
                      <Text style={[styles.btnText, styles.primaryText]}>Apply</Text>
                    </Pressable>
                  </View>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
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
    overflow: 'hidden',
    maxHeight: '90%',
  },
  header: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface1,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
  },
  close: {
    color: colors.accent,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface1,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
  },
  tabText: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  tabTextActive: {
    color: colors.accent,
  },
  loading: {
    padding: 14,
    color: colors.textSecondary,
    fontFamily: fonts.ui,
  },
  content: {
    padding: 12,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 13,
  },
  sectionHint: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
    lineHeight: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: colors.surface1,
    gap: 10,
  },
  rowTitle: {
    color: colors.textPrimary,
    fontFamily: fonts.ui,
    fontSize: 12,
    marginBottom: 2,
  },
  rowHint: {
    color: colors.textMuted,
    fontFamily: fonts.code,
    fontSize: 10,
  },
  subLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 11,
    marginTop: 4,
  },
  jsonBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.bg,
    color: colors.textPrimary,
    fontFamily: fonts.code,
    fontSize: 11,
    padding: 10,
    minHeight: 140,
    textAlignVertical: 'top',
  },
  error: {
    color: colors.number,
    fontFamily: fonts.ui,
    fontSize: 11,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  btn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  primaryBtn: {
    borderColor: colors.accent,
  },
  btnText: {
    color: colors.textSecondary,
    fontFamily: fonts.ui,
    fontSize: 12,
  },
  primaryText: {
    color: colors.accent,
  },
});
