// Server-only: the API key never reaches the browser.

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function mistralJSON(messages, { maxTokens = 2000 } = {}) {
  const key = process.env.MISTRAL_API_KEY;
  if (!key) throw new ApiError(500, 'MISTRAL_API_KEY is not set. Add it to .env.local and restart the server.');

  const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.MISTRAL_MODEL || 'mistral-small-latest',
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    console.error('Mistral error', res.status, detail);
    throw new ApiError(502, `Mistral request failed (${res.status}).`);
  }

  const data = await res.json();
  try {
    return JSON.parse(data.choices[0].message.content);
  } catch {
    throw new ApiError(502, 'Mistral returned something we could not read. Try again.');
  }
}

export function errorResponse(e) {
  return Response.json({ error: e.message || 'Something went wrong.' }, { status: e.status || 500 });
}
