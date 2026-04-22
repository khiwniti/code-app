const DEFAULT_BASE = 'https://integrate.api.nvidia.com/v1/chat/completions';
const DEFAULT_MODEL = 'meta/llama-3.1-70b-instruct';
const DEFAULT_SYSTEM =
  'You are an expert pair-programmer integrated into a mobile VS Code clone. ' +
  'Be concise, return code in fenced blocks when relevant.';

interface ChatMsg {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ProviderOverride {
  baseUrl?: string;
  apiKey?: string;
  model?: string;
  systemPrompt?: string;
}

export async function POST(request: Request): Promise<Response> {
  let body: {
    prompt?: string;
    history?: ChatMsg[];
    contextText?: string;
    privacyMode?: boolean;
    provider?: ProviderOverride;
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

  const provider = body.provider ?? {};
  const baseUrl = (provider.baseUrl || DEFAULT_BASE).trim();
  const model = (provider.model || DEFAULT_MODEL).trim();
  const systemPrompt = (provider.systemPrompt || DEFAULT_SYSTEM).trim();
  const apiKey = (provider.apiKey || process.env.NVIDIA_API_KEY || '').trim();

  if (!apiKey) {
    return Response.json(
      {
        error:
          'No API key available. Provide one in Settings → AI Provider, or set NVIDIA_API_KEY on the server.',
      },
      { status: 500 },
    );
  }

  const messages: ChatMsg[] = [{ role: 'system', content: systemPrompt }];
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
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
      body: JSON.stringify({
        model,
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
        { error: `Provider ${res.status}: ${text.slice(0, 500)}` },
        { status: 502 },
      );
    }
    const data = JSON.parse(text);
    const reply: string =
      data?.choices?.[0]?.message?.content ?? '(no response from model)';
    return Response.json({ reply, model: data?.model ?? model });
  } catch (e: any) {
    return Response.json(
      { error: `network error: ${e?.message ?? String(e)}` },
      { status: 502 },
    );
  }
}
