import { AiEditProposal, AiInlineAction } from '@/types/ai';
import { FileTab } from '@/types/editor';

function summarizeChange(before: string, after: string): string {
  const beforeLines = before.split('\n').length;
  const afterLines = after.split('\n').length;
  if (before === after) return 'No changes proposed.';
  const delta = after.length - before.length;
  return `Updated content (${beforeLines}→${afterLines} lines, ${delta >= 0 ? '+' : ''}${delta} chars).`;
}

export function aiChatReply(prompt: string, tab: FileTab | null): string {
  const fileHint = tab ? `${tab.name} (${tab.language})` : 'no active file';
  const compact = prompt.trim().slice(0, 220);
  return [
    `I’m looking at ${fileHint}.`,
    `You asked: "${compact}"`,
    '',
    'This demo AI is local/stubbed. Next step is wiring to a remote model endpoint.',
  ].join('\n');
}

export function aiProposeEdit(action: AiInlineAction, tab: FileTab): AiEditProposal {
  const before = tab.content;
  let after = before;
  let title = '';

  switch (action) {
    case 'explain':
      title = 'Explain (no edit)';
      after = before;
      break;
    case 'refactor':
      title = 'Refactor (light)';
      after = before
        .replace(/\bvar\b/g, 'let')
        .replace(/==/g, '===')
        .replace(/!=/g, '!==');
      break;
    case 'fix':
      title = 'Fix (light)';
      after = before.replace(/console\.log\(/g, 'console.debug(');
      break;
    case 'addComments':
      title = 'Add comments (header)';
      after = `// AI note: reviewed on mobile\n${before}`;
      break;
    case 'generateTests':
      title = 'Generate tests (stub)';
      after = `${before}\n\n// AI generated tests placeholder\n// TODO: add jest tests for exported functions\n`;
      break;
    default:
      title = 'AI edit';
      after = before;
  }

  return {
    title,
    before,
    after,
    summary: summarizeChange(before, after),
  };
}

export function aiDraftCommitMessage(tabs: FileTab[]): { summary: string; message: string } {
  const touched = tabs.filter((t) => t.unsaved);
  const files = touched.map((t) => t.path).slice(0, 8);
  const summary = touched.length
    ? `Changes in ${touched.length} file(s): ${files.join(', ')}`
    : 'No pending changes detected.';

  const message = touched.length
    ? `chore(mobile): update ${touched.length} file(s)\n\n- ${files.join('\n- ')}\n`
    : 'chore(mobile): no-op\n';

  return { summary, message };
}

export function aiDiffSummary(tab: FileTab): string {
  const base = tab.baseContent ?? tab.content;
  if (base === tab.content) return 'No diff.';
  const beforeLines = base.split('\n').length;
  const afterLines = tab.content.split('\n').length;
  return `Diff summary for ${tab.name}: ${beforeLines}→${afterLines} lines.`;
}
