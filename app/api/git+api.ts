import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const CWD = process.cwd();

async function run(cmd: string): Promise<{ stdout: string; stderr: string }> {
  try {
    const { stdout, stderr } = await execAsync(cmd, {
      cwd: CWD,
      timeout: 20_000,
      maxBuffer: 4 * 1024 * 1024,
    });
    return { stdout, stderr };
  } catch (e: any) {
    return { stdout: e?.stdout ?? '', stderr: e?.stderr ?? e?.message ?? '' };
  }
}

function parseStatus(porcelain: string) {
  const lines = porcelain.split('\n').filter(Boolean);
  return lines.map((line, i) => {
    const code = line.slice(0, 2);
    const filePath = line.slice(3);
    let type: 'modified' | 'added' | 'deleted' = 'modified';
    if (code.includes('A') || code.includes('?')) type = 'added';
    else if (code.includes('D')) type = 'deleted';
    return { id: `c${i}-${filePath}`, path: filePath, type };
  });
}

export async function GET(): Promise<Response> {
  const branch = await run('git rev-parse --abbrev-ref HEAD');
  const status = await run('git status --porcelain');
  const changes = parseStatus(status.stdout);
  return Response.json({
    branch: branch.stdout.trim() || 'main',
    changes,
  });
}

export async function POST(request: Request): Promise<Response> {
  let body: { action?: string; message?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'invalid json' }, { status: 400 });
  }
  const action = (body.action ?? '').toString();
  const log: string[] = [];
  switch (action) {
    case 'commit': {
      const msg = (body.message ?? '').toString().replace(/"/g, '\\"');
      if (!msg.trim()) return Response.json({ error: 'message required' }, { status: 400 });
      const add = await run('git add -A');
      log.push('$ git add -A', add.stdout, add.stderr);
      const commit = await run(`git commit -m "${msg}"`);
      log.push(`$ git commit -m "${msg}"`, commit.stdout, commit.stderr);
      break;
    }
    case 'push': {
      const r = await run('git push');
      log.push('$ git push', r.stdout, r.stderr);
      break;
    }
    case 'pull': {
      const r = await run('git pull --rebase');
      log.push('$ git pull --rebase', r.stdout, r.stderr);
      break;
    }
    case 'diff': {
      const r = await run('git diff --stat');
      log.push('$ git diff --stat', r.stdout, r.stderr);
      break;
    }
    default:
      return Response.json({ error: `unknown action: ${action}` }, { status: 400 });
  }
  return Response.json({ ok: true, log: log.filter(Boolean).join('\n').split('\n') });
}
