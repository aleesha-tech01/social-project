import OpenAI from 'openai';

// A single OpenAI client, reused by every AI feature in the app.
// The key comes from .env (VITE_OPENAI_API_KEY) and must never be committed.
//
// IMPORTANT: the client is created lazily and defensively. If no key is
// configured yet, the OpenAI SDK throws as soon as it's constructed — and
// since this file used to build the client at import time, that crash used
// to take down every page that (even indirectly) imports an AI component,
// including pages with no AI UI of their own. Building it lazily means a
// missing key only affects the moment an AI feature is actually used.
let client = null;
let initError = null;

function getClient() {
  if (client) return client;
  if (initError) throw initError;

  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  try {
    client = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true, // required since this is a frontend-only app
    });
    return client;
  } catch (err) {
    initError = err;
    throw err;
  }
}

export default { getClient };
