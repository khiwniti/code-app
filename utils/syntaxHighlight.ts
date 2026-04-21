import { colors } from '@/constants/theme';

export interface Token {
  text: string;
  color: string;
}

const TSX_KEYWORDS = [
  'import', 'export', 'default', 'from', 'const', 'let', 'var', 'function',
  'return', 'if', 'else', 'for', 'while', 'class', 'extends', 'interface',
  'type', 'enum', 'async', 'await', 'try', 'catch', 'throw', 'new', 'this',
  'null', 'undefined', 'true', 'false', 'void', 'typeof', 'instanceof',
  'of', 'in', 'break', 'continue', 'switch', 'case', 'static', 'readonly',
  'public', 'private', 'protected', 'abstract', 'implements',
];

const JSON_KEYWORDS = ['true', 'false', 'null'];

export function tokenizeLine(line: string, language: string): Token[] {
  if (!line) return [{ text: '', color: colors.textPrimary }];

  if (language === 'json') return tokenizeJson(line);
  if (language === 'md') return tokenizeMarkdown(line);
  return tokenizeTsx(line);
}

function tokenizeTsx(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    // Comments
    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ text: line.slice(i), color: colors.comment });
      break;
    }

    // JSX tags
    if (line[i] === '<') {
      const closeIdx = line.indexOf('>', i);
      if (closeIdx !== -1) {
        tokens.push({ text: line.slice(i, closeIdx + 1), color: colors.keyword });
        i = closeIdx + 1;
        continue;
      }
    }

    // Strings
    if (line[i] === '"' || line[i] === "'" || line[i] === '`') {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j++;
        j++;
      }
      tokens.push({ text: line.slice(i, j + 1), color: colors.string });
      i = j + 1;
      continue;
    }

    // Numbers
    if (/\d/.test(line[i]) && (i === 0 || /\W/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[\d.eE+\-]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), color: colors.number });
      i = j;
      continue;
    }

    // Words (keywords, functions, etc.)
    if (/[a-zA-Z_$]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[a-zA-Z0-9_$]/.test(line[j])) j++;
      const word = line.slice(i, j);

      if (TSX_KEYWORDS.includes(word)) {
        tokens.push({ text: word, color: colors.keyword });
      } else if (j < line.length && line[j] === '(') {
        tokens.push({ text: word, color: colors.func });
      } else if (/^[A-Z]/.test(word)) {
        tokens.push({ text: word, color: colors.type });
      } else {
        tokens.push({ text: word, color: colors.variable });
      }
      i = j;
      continue;
    }

    // Operators
    if (/[=><!+\-*/%&|^~?:]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[=><!+\-*/%&|^~?:]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), color: colors.operator });
      i = j;
      continue;
    }

    // Braces / brackets
    if (/[{}[\](),;.]/.test(line[i])) {
      tokens.push({ text: line[i], color: colors.textSecondary });
      i++;
      continue;
    }

    // Whitespace
    if (line[i] === ' ') {
      let j = i;
      while (j < line.length && line[j] === ' ') j++;
      tokens.push({ text: line.slice(i, j), color: colors.textPrimary });
      i = j;
      continue;
    }

    tokens.push({ text: line[i], color: colors.textPrimary });
    i++;
  }

  return tokens;
}

function tokenizeJson(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const trimmed = line.trimStart();
  const leadingSpaces = line.length - trimmed.length;

  if (leadingSpaces > 0) {
    tokens.push({ text: line.slice(0, leadingSpaces), color: colors.textPrimary });
    line = trimmed;
    i = 0;
  }

  while (i < line.length) {
    if (line[i] === '"') {
      let j = i + 1;
      while (j < line.length && line[j] !== '"') {
        if (line[j] === '\\') j++;
        j++;
      }
      const str = line.slice(i, j + 1);
      // JSON key (followed by colon) vs string value
      const rest = line.slice(j + 1).trimStart();
      if (rest.startsWith(':')) {
        tokens.push({ text: str, color: colors.type });
      } else {
        tokens.push({ text: str, color: colors.string });
      }
      i = j + 1;
      continue;
    }

    if (/\d/.test(line[i]) || (line[i] === '-' && /\d/.test(line[i + 1]))) {
      let j = i;
      if (line[j] === '-') j++;
      while (j < line.length && /[\d.eE+\-]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), color: colors.number });
      i = j;
      continue;
    }

    if (/[a-z]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[a-z]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (JSON_KEYWORDS.includes(word)) {
        tokens.push({ text: word, color: colors.keyword });
      } else {
        tokens.push({ text: word, color: colors.variable });
      }
      i = j;
      continue;
    }

    tokens.push({ text: line[i], color: colors.textSecondary });
    i++;
  }

  return tokens;
}

function tokenizeMarkdown(line: string): Token[] {
  if (line.startsWith('# ')) return [{ text: line, color: colors.func }];
  if (line.startsWith('## ')) return [{ text: line, color: colors.type }];
  if (line.startsWith('### ')) return [{ text: line, color: colors.accent }];
  if (line.startsWith('- ') || line.startsWith('* ')) {
    return [
      { text: line[0], color: colors.accent },
      { text: line.slice(1), color: colors.textPrimary },
    ];
  }
  if (line.startsWith('```')) return [{ text: line, color: colors.comment }];
  if (line.startsWith('>')) return [{ text: line, color: colors.string }];
  return [{ text: line, color: colors.textPrimary }];
}
