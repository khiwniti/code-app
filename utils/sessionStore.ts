import AsyncStorage from '@react-native-async-storage/async-storage';

import { EditorSessionSnapshot } from '@/types/editor';

const SESSION_KEY = 'vscode-mobile-editor-session-v1';

export async function saveEditorSession(session: EditorSessionSnapshot): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function loadEditorSession(): Promise<EditorSessionSnapshot | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as EditorSessionSnapshot;
  } catch {
    return null;
  }
}
