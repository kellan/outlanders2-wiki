// Worker for the "Ask about this level" prototype. Static files (the test page and level packs) are served from
// public/ by Workers Static Assets; POST /ask runs the agent.
import Anthropic from '@anthropic-ai/sdk';
import { planLevel } from './planner.gen.js';
import { runAgent, renderAnswer } from './agent.js';

const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });

function cors(request, env) {
  const origin = request.headers.get('origin');
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return origin && allowed.includes(origin) ? { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', vary: 'origin' } : {};
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/ask') return env.ASSETS.fetch(request);
    const headers = cors(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405, headers);

    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const { success } = await env.ASK_LIMIT.limit({ key: ip });
    if (!success) return json({ error: 'Too many questions at once. Try again in a minute.' }, 429, headers);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'Send JSON.' }, 400, headers); }
    const question = String(body?.question || '').trim(), level = String(body?.level || '');
    if (question.length < 3 || question.length > 300) return json({ error: 'Ask a question of up to 300 characters.' }, 400, headers);
    if (!/^[\w.\-]+$/.test(level)) return json({ error: 'Unknown level.' }, 400, headers);

    const packRes = await env.ASSETS.fetch(new URL(`/levels/${level}.json`, request.url));
    if (!packRes.ok) return json({ error: 'There’s no plan for this level yet.' }, 404, headers);
    const pack = await packRes.json();

    const client = new Anthropic({ apiKey: env.LUNAROUTE_API_KEY, baseURL: env.LLM_BASE_URL, maxRetries: 1, timeout: 60_000 });
    try {
      const { answer, usage, stop } = await runAgent({ client, model: env.MODEL, pack, planLevel, question });
      console.log(JSON.stringify({ level, stop, ...usage })); // counts only; the question isn't kept
      if (!answer) return json({ error: 'Couldn’t work that out. Try asking it another way.' }, 200, headers);
      return json({ html: renderAnswer(answer, pack, env.SITE) }, 200, headers);
    } catch (e) {
      console.log(JSON.stringify({ level, error: e?.status || e?.name || 'error' }));
      return json({ error: 'Busy right now. Try again later.' }, 503, headers);
    }
  },
};
