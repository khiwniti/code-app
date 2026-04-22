import { promises as fs } from 'fs';
import path from 'path';

const ROOT = process.cwd();
const IGNORE = new Set([
  'node_modules', '.git', '.cache', '.local', '.expo', 'dist', '.next',
  '.turbo', '.replit', 'attached_assets',
]);

const LANG_BY_EXT: Record<string, string> = {
  ts: 'ts', tsx: 'tsx', js: 'js', jsx: 'jsx', json: 'json', md: 'md',
  css: 'css', html: 'html', py: 'py', sh: 'sh', yml: 'yaml', yaml: 'yaml',
};

function safeResolve(rel: string): string {
  const target = path.resolve(ROOT, rel || '.');
  if (!target.startsWith(ROOT)) {
    throw new Error('path escapes workspace');
  }
  return target;
}

function langOf(name: string): string | undefined {
  const ext = name.split('.').pop()?.toLowerCase();
  return ext ? LANG_BY_EXT[ext] : undefined;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const mode = url.searchParams.get('mode') ?? 'list';
  const rel = url.searchParams.get('path') ?? '.';
  try {
    const abs = safeResolve(rel);
    if (mode === 'read') {
      const content = await fs.readFile(abs, 'utf8');
      return Response.json({
        path: rel,
        name: path.basename(abs),
        language: langOf(abs),
        content,
      });
    }
    const entries = await fs.readdir(abs, { withFileTypes: true });
    const items = entries
      .filter((e) => !IGNORE.has(e.name) && !e.name.startsWith('.'))
      .map((e) => {
        const childRel = path.posix.join(rel === '.' ? '' : rel, e.name);
        return {
          id: childRel,
          name: e.name,
          path: childRel,
          type: e.isDirectory() ? ('folder' as const) : ('file' as const),
          language: e.isDirectory() ? undefined : langOf(e.name),
        };
      })
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    return Response.json({ path: rel, items });
  } catch (e: any) {
    return Response.json({ error: e?.message ?? 'fs error' }, { status: 400 });
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const rel = (body.path ?? '').toString();
    const content = (body.content ?? '').toString();
    if (!rel) return Response.json({ error: 'path required' }, { status: 400 });
    const abs = safeResolve(rel);
    await fs.mkdir(path.dirname(abs), { recursive: true });
    await fs.writeFile(abs, content, 'utf8');
    return Response.json({ ok: true, path: rel, bytes: content.length });
  } catch (e: any) {
    return Response.json({ error: e?.message ?? 'fs error' }, { status: 400 });
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const rel = url.searchParams.get('path');
    if (!rel) return Response.json({ error: 'path required' }, { status: 400 });
    const abs = safeResolve(rel);
    await fs.rm(abs, { recursive: true, force: true });
    return Response.json({ ok: true, path: rel });
  } catch (e: any) {
    return Response.json({ error: e?.message ?? 'fs error' }, { status: 400 });
  }
}
