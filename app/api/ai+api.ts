const NVIDIA_BASE = 'https://integrate.api.nvidia.com/v1/chat/completions';
const DEFAULT_MODEL = 'meta/llama-3.1-70b-instruct';

interface ChatMsg {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: 'NVIDIA_API_KEY is not configured on the server.' },
      { status: 500 },
    );
  }

  let body: {
    prompt?: string;
    history?: ChatMsg[];
    contextText?: string;
    privacyMode?: boolean;
    model?: string;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'invalid json' }, { status: 400 });
  }

  const prompt = (body.prompt ?? '').toString();
  if (!prompt.trim()) {
    return Response.json({ error: 'prompt required' }, { status: 400 });
  }

  const messages: ChatMsg[] = [];
  messages.push({
    role: 'system',
    content:
      'You are an expert pair-programmer integrated into a mobile VS Code clone. ' +
      'Be concise, return code in fenced blocks when relevant.',
  });
  if (body.contextText && !body.privacyMode) {
    messages.push({
      role: 'system',
      content: `Workspace context:\n\n${body.contextText.slice(0, 8000)}`,
    });
  }
  if (Array.isArray(body.history)) {
    for (const m of body.history.slice(-10)) {
      if (m && (m.role === 'user' || m.role === 'assistant') && m.content) {
        messages.push({ role: m.role, content: String(m.content).slice(0, 4000) });
      }
    }
  }
  messages.push({ role: 'user', content: prompt });

  try {
    const res = await fetch(NVIDIA_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
      body: JSON.stringify({
        model: body.model || DEFAULT_MODEL,
        messages,
        temperature: 0.4,
        top_p: 0.9,
        max_tokens: 1024,
        stream: false,
      }),
    });
    const text = await res.text();
    if (!res.ok) {
      return Response.json(
        { error: `NVIDIA API ${res.status}: ${text.slice(0, 500)}` },
        { status: 502 },
      );
    }
    const data = JSON.parse(text);
    const reply: string =
      data?.choices?.[0]?.message?.content ?? '(no response from model)';
    return Response.json({ reply, model: data?.model ?? DEFAULT_MODEL });
  } catch (e: any) {
    return Response.json(
      { error: `network error: ${e?.message ?? String(e)}` },
      { status: 502 },
    );
  }
}
