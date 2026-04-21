import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  PanResponder,
} from 'react-native';
import { colors } from '@/constants/theme';

interface MinimapProps {
  content: string;
  totalLines: number;
  visibleStartLine: number;
  onScrub: (ratio: number) => void;
  height: number;
}

export function Minimap({ content, totalLines, visibleStartLine, onScrub, height }: MinimapProps) {
  const lines = useMemo(() => content.split('\n'), [content]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          const ratio = e.nativeEvent.locationY / height;
          onScrub(Math.max(0, Math.min(1, ratio)));
        },
        onPanResponderMove: (e) => {
          const ratio = e.nativeEvent.locationY / height;
          onScrub(Math.max(0, Math.min(1, ratio)));
        },
      }),
    [height, onScrub]
  );

  const viewportHeight = totalLines > 0 ? Math.min(1, 20 / totalLines) : 0.2;
  const viewportTop = totalLines > 0 ? (visibleStartLine / totalLines) * height : 0;

  // Render condensed code lines
  const visibleLineCount = Math.floor(height / 2);
  const step = Math.max(1, Math.floor(lines.length / visibleLineCount));

  return (
    <View style={[styles.container, { height }]} {...panResponder.panHandlers}>
      {/* Condensed lines */}
      {Array.from({ length: visibleLineCount }, (_, i) => {
        const lineIdx = i * step;
        const line = lines[lineIdx] || '';
        const indent = line.search(/\S/);
        const contentLen = line.trim().length;

        return (
          <View key={i} style={styles.miniLine}>
            {contentLen > 0 && (
              <View
                style={[
                  styles.miniCode,
                  {
                    marginLeft: Math.min(indent * 1.5, 20),
                    width: Math.min(contentLen * 2.5, 60),
                    opacity: 0.4,
                  },
                ]}
              />
            )}
          </View>
        );
      })}

      {/* Viewport indicator */}
      <View
        style={[
          styles.viewport,
          {
            top: viewportTop,
            height: viewportHeight * height,
          },
        ]}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 56,
    backgroundColor: colors.surface1,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  miniLine: {
    height: 2,
    justifyContent: 'center',
  },
  miniCode: {
    height: 1.5,
    backgroundColor: colors.textMuted,
    borderRadius: 1,
  },
  viewport: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: colors.accent,
    opacity: 0.08,
    borderLeftWidth: 1,
    borderLeftColor: colors.accent,
  },
});
