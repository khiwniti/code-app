import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const CWD = process.cwd();

export async function POST(request: Request): Promise<Response> {
  let body: { query?: string; limit?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'invalid json' }, { status: 400 });
  }
  const query = (body.query ?? '').toString().trim();
  if (!query) return Response.json({ results: [] });
  const limit = Math.min(Number(body.limit ?? 200), 500);
  // grep -rIn (recursive, ignore-binary, line-numbers), exclude common dirs
  const escaped = query.replace(/(["\\$`])/g, '\\$1');
  const cmd =
    `grep -rIn --exclude-dir=node_modules --exclude-dir=.git ` +
    `--exclude-dir=.cache --exclude-dir=.local --exclude-dir=dist ` +
    `--exclude-dir=.expo --max-count=20 -- "${escaped}" . | head -n ${limit}`;
  try {
    const { stdout } = await execAsync(cmd, {
      cwd: CWD,
      timeout: 15_000,
      maxBuffer: 4 * 1024 * 1024,
    });
    const results = stdout
      .split('\n')
      .filter(Boolean)
      .map((line, i) => {
        const m = line.match(/^\.\/(.+?):(\d+):(.*)$/);
        if (!m) return null;
        const [, filePath, lineNum, preview] = m;
        return {
          id: `s${i}`,
          fileId: filePath,
          fileName: filePath.split('/').pop() ?? filePath,
          filePath,
          line: Number(lineNum),
          preview: preview.slice(0, 200),
        };
      })
      .filter(Boolean);
    return Response.json({ results });
  } catch (e: any) {
    if (e?.code === 1) return Response.json({ results: [] }); // grep "no match"
    return Response.json({ error: e?.message ?? 'search failed' }, { status: 500 });
  }
}
