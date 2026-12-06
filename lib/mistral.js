// Server-only: the API key never reaches the browser.

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Mistral error bodies are usually {"message": "..."}; pass a short version on so failures are debuggable.
async function errorDetail(res) {
  const text = await res.text();
  try {
    const body = JSON.parse(text);
    const msg = body.message || body.error?.message || body.detail?.[0]?.msg || body.detail;
    if (typeof msg === 'string') return msg.slice(0, 200);
  } catch {}
  return text.slice(0, 200);
}

// Reasoning-capable models can return content as chunks; keep only the answer text.
function contentText(content) {
  if (Array.isArray(content)) {
    return content
      .filter((c) => c.type === 'text')
      .map((c) => c.text)
      .join('');
  }
  return content ?? '';
}

function parseJSON(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '');
  return JSON.parse(cleaned);
}

// Tries each model in order; moves on only when a model is rejected (400/404, e.g. not on this account).
export async function mistralJSON(messages, { models, maxTokens = 2000, temperature = 0.3 }) {
  const key = process.env.MISTRAL_API_KEY;
  if (!key) throw new ApiError(500, 'MISTRAL_API_KEY is not set. Add it to .env.local and restart the server.');

  let lastError;
  for (const model of [...new Set(models.filter(Boolean))]) {
    const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        response_format: { type: 'json_object' },
        temperature,
        max_tokens: maxTokens,
      }),
    });

    if (!res.ok) {
      const detail = await errorDetail(res);
      console.error('Mistral error', model, res.status, detail);
      lastError = new ApiError(502, `Mistral request failed (${res.status}): ${detail}`);
      if (res.status === 400 || res.status === 404) continue;
      throw lastError;
    }

    const data = await res.json();
    const choice = data.choices?.[0];
    if (choice?.finish_reason === 'length') {
      throw new ApiError(502, 'The answer was cut off. Try a photo with fewer items.');
    }
    try {
      return parseJSON(contentText(choice?.message?.content));
    } catch {
      console.error('Mistral returned non-JSON', model, choice?.message?.content);
      throw new ApiError(502, 'Mistral returned something we could not read. Try again.');
    }
  }
  throw lastError;
}

export function errorResponse(e) {
  return Response.json({ error: e.message || 'Something went wrong.' }, { status: e.status || 500 });
}
