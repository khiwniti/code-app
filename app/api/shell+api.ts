import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import { randomUUID } from 'crypto';

type Session = {
  proc: ChildProcessWithoutNullStreams;
  buffer: string;
  lastUsed: number;
};

const sessions: Map<string, Session> = (globalThis as any).__shellSessions ||
  new Map<string, Session>();
(globalThis as any).__shellSessions = sessions;

const SESSION_TTL_MS = 30 * 60 * 1000;
const COMMAND_TIMEOUT_MS = 15_000;

function reapSessions() {
  const now = Date.now();
  for (const [id, s] of sessions) {
    if (now - s.lastUsed > SESSION_TTL_MS) {
      try { s.proc.kill('SIGKILL'); } catch {}
      sessions.delete(id);
    }
  }
}

function createSession(): { id: string; session: Session } {
  const proc = spawn('bash', ['--noprofile', '--norc'], {
    cwd: process.cwd(),
    env: { ...process.env, PS1: '', PS2: '', TERM: 'dumb' },
  });
  const session: Session = { proc, buffer: '', lastUsed: Date.now() };
  proc.stdout.on('data', (d) => { session.buffer += d.toString(); });
  proc.stderr.on('data', (d) => { session.buffer += d.toString(); });
  const id = randomUUID();
  sessions.set(id, session);
  return { id, session };
}

function runInSession(session: Session, cmd: string): Promise<string> {
  return new Promise((resolve) => {
    const token = randomUUID().replace(/-/g, '');
    const sentinel = `__END__${token}__`;
    session.buffer = '';
    // Build sentinel via concatenation so the literal string only appears in output
    session.proc.stdin.write(
      `${cmd}\nprintf '%s%s%s\\n' '__END__' '${token}' '__'\n`,
    );
    const start = Date.now();
    const tick = () => {
      const idx = session.buffer.indexOf(sentinel);
      if (idx !== -1) {
        const out = session.buffer.slice(0, idx);
        session.buffer = session.buffer.slice(idx + sentinel.length);
        const nl = session.buffer.indexOf('\n');
        if (nl !== -1) session.buffer = session.buffer.slice(nl + 1);
        return resolve(out.replace(/\r/g, ''));
      }
      if (Date.now() - start > COMMAND_TIMEOUT_MS) {
        return resolve(session.buffer + '\n[command timed out]');
      }
      setTimeout(tick, 30);
    };
    tick();
  });
}

export async function POST(request: Request): Promise<Response> {
  reapSessions();
  let body: { sessionId?: string; cmd?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'invalid json' }, { status: 400 });
  }
  const cmd = (body.cmd ?? '').toString();
  if (!cmd.trim()) {
    return Response.json({ error: 'empty command' }, { status: 400 });
  }

  let id = body.sessionId;
  let session = id ? sessions.get(id) : undefined;
  if (!session || session.proc.killed) {
    const created = createSession();
    id = created.id;
    session = created.session;
    // wait briefly for shell to settle
    await new Promise((r) => setTimeout(r, 80));
    session.buffer = '';
  }
  session.lastUsed = Date.now();

  const output = await runInSession(session, cmd);

  // Probe cwd for prompt rendering
  const cwdOut = await runInSession(session, 'pwd');
  const cwd = cwdOut.split('\n').filter(Boolean).pop() ?? '';

  return Response.json({ sessionId: id, output, cwd });
}

export async function GET(): Promise<Response> {
  return Response.json({ ok: true, sessions: sessions.size });
}
