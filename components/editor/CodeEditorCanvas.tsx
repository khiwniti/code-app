import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { colors } from '@/constants/theme';
import { tokenizeLine, Token } from '@/utils/syntaxHighlight';

interface CodeEditorCanvasProps {
  content: string;
  language: string;
  fontSize: number;
  currentLine: number;
  onLinePress: (line: number) => void;
  onMinimapScroll?: (scrollY: number) => void;
  scrollViewRef?: React.RefObject<ScrollView | null>;
}

function SyntaxLine({ tokens, fontSize }: { tokens: Token[]; fontSize: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'nowrap', alignItems: 'baseline' }}>
      {tokens.map((token, i) => (
        <Text
          key={i}
          style={{ fontSize, lineHeight: fontSize * 1.6, fontFamily: 'SpaceMono-Regular', color: token.color }}
        >
          {token.text}
        </Text>
      ))}
    </View>
  );
}

export function CodeEditorCanvas({
  content,
  language,
  fontSize,
  currentLine,
  onLinePress,
  scrollViewRef,
}: CodeEditorCanvasProps) {
  const lines = useMemo(() => content.split('\n'), [content]);

  const tokenizedLines = useMemo(
    () => lines.map((line) => tokenizeLine(line, language)),
    [lines, language]
  );

  return (
    <ScrollView
      ref={scrollViewRef}
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      horizontal={false}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.editorArea}>
          {/* Line numbers column */}
          <View style={styles.lineNumbers}>
            {lines.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.lineNumberRow,
                  idx === currentLine - 1 && styles.lineNumberRowActive,
                  { height: fontSize * 1.6 },
                ]}
              >
                <Text
                  style={[
                    styles.lineNumber,
                    { fontSize: fontSize - 2 },
                    idx === currentLine - 1 && styles.lineNumberActive,
                  ]}
                >
                  {idx + 1}
                </Text>
              </View>
            ))}
          </View>

          {/* Code lines */}
          <View style={styles.codeArea}>
            {tokenizedLines.map((tokens, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => onLinePress(idx + 1)}
                activeOpacity={0.9}
                style={[
                  styles.codeLine,
                  idx === currentLine - 1 && styles.codeLineActive,
                  { minHeight: fontSize * 1.6 },
                ]}
              >
                <SyntaxLine tokens={tokens} fontSize={fontSize} />
                {idx === currentLine - 1 && (
                  <View style={[styles.cursor, { height: fontSize * 1.3 }]} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingBottom: 120,
  },
  editorArea: {
    flexDirection: 'row',
  },
  lineNumbers: {
    backgroundColor: colors.bg,
    paddingLeft: 12,
    paddingRight: 8,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    minWidth: 48,
    alignItems: 'flex-end',
  },
  lineNumberRow: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  lineNumberRowActive: {
    // Active line number bg
  },
  lineNumber: {
    color: colors.lineNumber,
    fontFamily: 'SpaceMono-Regular',
    textAlign: 'right',
  },
  lineNumberActive: {
    color: colors.accent,
  },
  codeArea: {
    flex: 1,
    paddingLeft: 16,
    paddingRight: 40,
  },
  codeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 0,
  },
  codeLineActive: {
    backgroundColor: colors.lineHighlight,
  },
  cursor: {
    width: 2,
    backgroundColor: colors.accent,
    marginLeft: 1,
    opacity: 0.9,
  },
});
