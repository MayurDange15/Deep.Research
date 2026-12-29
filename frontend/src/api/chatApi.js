const rawBase = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE = rawBase ? rawBase.replace(/\/+$/, '') : '/api';

/**
 * Normalizes LangChain AIMessage.content (string, array of content blocks, or object)
 * into clean displayable markdown text.
 */
export function normalizeAssistantContent(payload) {
  if (typeof payload === 'string') {
    return payload;
  }

  if (Array.isArray(payload)) {
    return payload
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && typeof part.text === 'string') {
          return part.text;
        }
        return '';
      })
      .filter(Boolean)
      .join('\n\n');
  }

  if (payload && typeof payload === 'object') {
    if (payload.response !== undefined) {
      return normalizeAssistantContent(payload.response);
    }
    if (typeof payload.text === 'string') return payload.text;
    if (typeof payload.content === 'string') return payload.content;
    if (typeof payload.message === 'string') return payload.message;
    return JSON.stringify(payload, null, 2);
  }

  return String(payload ?? '');
}

/**
 * Checks whether the Express backend is reachable at GET /health.
 */
export async function checkBackendHealth(signal) {
  const response = await fetch(`${API_BASE}/health`, {
    method: 'GET',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json();
}

/**
 * Sends a user query to POST /chat and returns normalized markdown text.
 */
export async function sendChatQuery(query, signal) {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
    signal,
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.message || errBody?.error) {
        detail = errBody.message || errBody.error;
      }
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(detail);
  }

  const data = await response.json();
  const text = normalizeAssistantContent(data);
  if (!text.trim()) {
    throw new Error('Empty response received from the assistant.');
  }

  return text;
}
