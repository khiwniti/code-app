import { useEffect, useRef } from 'react';

import { EditorSessionSnapshot } from '@/types/editor';
import { saveEditorSession } from '@/utils/sessionStore';

export function useEditorSessionSync(
  sessionLoaded: boolean,
  snapshot: EditorSessionSnapshot,
  delayMs = 250
) {
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!sessionLoaded) return;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      saveEditorSession(snapshot);
    }, delayMs);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [sessionLoaded, snapshot, delayMs]);
}
