import { FileTab, FileNode } from '@/types/editor';

export const SAMPLE_FILES: FileNode[] = [
  {
    id: '1',
    name: 'my-project',
    type: 'folder',
    path: 'my-project',
    expanded: true,
    children: [
      {
        id: '2',
        name: 'src',
        type: 'folder',
        path: 'my-project/src',
        expanded: true,
        children: [
          {
            id: '3',
            name: 'components',
            type: 'folder',
            path: 'my-project/src/components',
            expanded: false,
            children: [
              { id: '8', name: 'Button.tsx', type: 'file', path: 'my-project/src/components/Button.tsx', language: 'tsx' },
              { id: '9', name: 'Modal.tsx', type: 'file', path: 'my-project/src/components/Modal.tsx', language: 'tsx' },
            ],
          },
          { id: '4', name: 'App.tsx', type: 'file', path: 'my-project/src/App.tsx', language: 'tsx' },
          { id: '5', name: 'index.ts', type: 'file', path: 'my-project/src/index.ts', language: 'ts' },
          { id: '10', name: 'utils.ts', type: 'file', path: 'my-project/src/utils.ts', language: 'ts' },
        ],
      },
      { id: '6', name: 'package.json', type: 'file', path: 'my-project/package.json', language: 'json' },
      { id: '7', name: 'README.md', type: 'file', path: 'my-project/README.md', language: 'md' },
      { id: '11', name: 'tsconfig.json', type: 'file', path: 'my-project/tsconfig.json', language: 'json' },
    ],
  },
];

export const SAMPLE_TABS: FileTab[] = [
  {
    id: '4',
    name: 'App.tsx',
    path: 'my-project/src/App.tsx',
    language: 'tsx',
    unsaved: false,
    content: `import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from './components/Button';
import { Modal } from './components/Modal';
import { fetchData, formatDate } from './utils';

interface AppState {
  isLoading: boolean;
  data: string[];
  showModal: boolean;
  selectedItem: string | null;
}

const initialState: AppState = {
  isLoading: false,
  data: [],
  showModal: false,
  selectedItem: null,
};

export default function App() {
  const [state, setState] = useState<AppState>(initialState);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const result = await fetchData('/api/items');
      setState(prev => ({
        ...prev,
        data: result,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Failed to load data:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleItemPress = (item: string) => {
    setState(prev => ({
      ...prev,
      selectedItem: item,
      showModal: true,
    }));
  };

  const handleCloseModal = () => {
    setState(prev => ({
      ...prev,
      showModal: false,
      selectedItem: null,
    }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Application</Text>
      {state.isLoading ? (
        <Text style={styles.loading}>Loading...</Text>
      ) : (
        state.data.map((item, index) => (
          <Button
            key={index}
            label={item}
            onPress={() => handleItemPress(item)}
          />
        ))
      )}
      <Modal
        visible={state.showModal}
        title={state.selectedItem ?? ''}
        onClose={handleCloseModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0E1117',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#EEFFFF',
    marginBottom: 16,
  },
  loading: {
    color: '#8892A4',
    textAlign: 'center',
    marginTop: 32,
  },
});`,
    baseContent: `import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from './components/Button';
import { Modal } from './components/Modal';
import { fetchData, formatDate } from './utils';

interface AppState {
  isLoading: boolean;
  data: string[];
  showModal: boolean;
  selectedItem: string | null;
}

const initialState: AppState = {
  isLoading: false,
  data: [],
  showModal: false,
  selectedItem: null,
};

export default function App() {
  const [state, setState] = useState<AppState>(initialState);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const result = await fetchData('/api/items');
      setState(prev => ({
        ...prev,
        data: result,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Failed to load data:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleItemPress = (item: string) => {
    setState(prev => ({
      ...prev,
      selectedItem: item,
      showModal: true,
    }));
  };

  const handleCloseModal = () => {
    setState(prev => ({
      ...prev,
      showModal: false,
      selectedItem: null,
    }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Application</Text>
      {state.isLoading ? (
        <Text style={styles.loading}>Loading...</Text>
      ) : (
        state.data.map((item, index) => (
          <Button
            key={index}
            label={item}
            onPress={() => handleItemPress(item)}
          />
        ))
      )}
      <Modal
        visible={state.showModal}
        title={state.selectedItem ?? ''}
        onClose={handleCloseModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0E1117',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#EEFFFF',
    marginBottom: 16,
  },
  loading: {
    color: '#8892A4',
    textAlign: 'center',
    marginTop: 32,
  },
});`,
  },
  {
    id: '6',
    name: 'package.json',
    path: 'my-project/package.json',
    language: 'json',
    unsaved: true,
    content: `{
  "name": "my-project",
  "version": "1.0.0",
  "description": "A React Native application",
  "main": "src/index.ts",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "test": "jest --watchAll",
    "lint": "eslint . --ext .ts,.tsx"
  },
  "dependencies": {
    "expo": "^50.0.0",
    "react": "18.2.0",
    "react-native": "0.73.0",
    "@react-navigation/native": "^6.1.0",
    "@react-navigation/stack": "^6.3.0",
    "react-native-safe-area-context": "4.8.2",
    "react-native-screens": "~3.29.0"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0",
    "@types/react": "~18.2.45",
    "typescript": "^5.1.3",
    "jest": "^29.2.1",
    "jest-expo": "~50.0.4"
  }
}`,
    baseContent: `{
  "name": "my-project",
  "version": "1.0.0",
  "description": "A React Native application",
  "main": "src/index.ts",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "test": "jest --watchAll",
    "lint": "eslint . --ext .ts,.tsx"
  },
  "dependencies": {
    "expo": "^50.0.0",
    "react": "18.2.0",
    "react-native": "0.73.0",
    "@react-navigation/native": "^6.1.0",
    "@react-navigation/stack": "^6.3.0",
    "react-native-safe-area-context": "4.8.2",
    "react-native-screens": "~3.29.0"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0",
    "@types/react": "~18.2.45",
    "typescript": "^5.1.3",
    "jest": "^29.2.1",
    "jest-expo": "~50.0.4"
  }
}`,
  },
  {
    id: '10',
    name: 'utils.ts',
    path: 'my-project/src/utils.ts',
    language: 'ts',
    unsaved: false,
    content: `// Utility functions for the application

/**
 * Fetches data from the given URL endpoint
 * @param url - The API endpoint to fetch from
 * @returns Promise resolving to string array
 */
export async function fetchData(url: string): Promise<string[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(\`HTTP error! status: \${response.status}\`);
  }
  const data = await response.json();
  return data;
}

/**
 * Formats a date to a human-readable string
 * @param date - The date to format
 * @returns Formatted date string
 */
export function formatDate(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Debounces a function call
 * @param fn - The function to debounce
 * @param delay - Delay in milliseconds
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Clamps a number between min and max
 */
export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const generateId = (): string =>
  Math.random().toString(36).substring(2, 9);`,
    baseContent: `// Utility functions for the application

/**
 * Fetches data from the given URL endpoint
 * @param url - The API endpoint to fetch from
 * @returns Promise resolving to string array
 */
export async function fetchData(url: string): Promise<string[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(\`HTTP error! status: \${response.status}\`);
  }
  const data = await response.json();
  return data;
}

/**
 * Formats a date to a human-readable string
 * @param date - The date to format
 * @returns Formatted date string
 */
export function formatDate(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Debounces a function call
 * @param fn - The function to debounce
 * @param delay - Delay in milliseconds
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Clamps a number between min and max
 */
export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const generateId = (): string =>
  Math.random().toString(36).substring(2, 9);`,
  },
];

export const COMMANDS = [
  { id: 'save', label: 'File: Save', icon: '💾', category: 'File' },
  { id: 'saveAll', label: 'File: Save All', icon: '💾', category: 'File' },
  { id: 'closeTab', label: 'View: Close Tab', icon: '✕', category: 'View' },
  { id: 'splitEditor', label: 'View: Split Editor', icon: '⊞', category: 'View' },
  { id: 'toggleExplorer', label: 'View: Toggle Explorer', icon: '📁', category: 'View' },
  { id: 'formatDoc', label: 'Format Document', icon: '✦', category: 'Edit' },
  { id: 'goToLine', label: 'Go to Line...', icon: '→', category: 'Go' },
  { id: 'findReplace', label: 'Find and Replace', icon: '🔍', category: 'Edit' },
  { id: 'projectSearch', label: 'Search: Find in Files', icon: '🔎', category: 'Search' },
  { id: 'toggleComment', label: 'Toggle Line Comment', icon: '//', category: 'Edit' },
  { id: 'goToSymbol', label: 'Go to Symbol...', icon: '⌘', category: 'Go' },
  { id: 'remoteConnect', label: 'Remote: Connect Workspace', icon: '☁', category: 'Remote' },
  { id: 'git-commit', label: 'Git: Commit', icon: '●', category: 'Source Control' },
  { id: 'git-push', label: 'Git: Push', icon: '↑', category: 'Source Control' },
  { id: 'git-pull', label: 'Git: Pull', icon: '↓', category: 'Source Control' },
  { id: 'terminal', label: 'Terminal: New Terminal', icon: '>_', category: 'Terminal' },
  { id: 'aiChat', label: 'AI: Chat', icon: '🤖', category: 'AI' },
  { id: 'aiInlineActions', label: 'AI: Inline Actions…', icon: '✨', category: 'AI' },
  { id: 'aiCommitMessage', label: 'AI: Generate Commit Message', icon: '📝', category: 'AI' },
  { id: 'aiDiffSummary', label: 'AI: Summarize Diff', icon: '🧾', category: 'AI' },
  { id: 'aiUndo', label: 'AI: Undo Last Edit', icon: '↩', category: 'AI' },
  { id: 'helpConnect', label: 'Help: Connect Local Device', icon: '📱', category: 'Help' },
  { id: 'componentLauncher', label: 'Help: Component Launcher', icon: '🧪', category: 'Help' },
  { id: 'settings', label: 'Preferences: Open Settings', icon: '⚙', category: 'Preferences' },
  { id: 'configCenter', label: 'Preferences: Open Config Center', icon: '🧩', category: 'Preferences' },
];
