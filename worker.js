// Runs on Cloudflare Workers, NOT on GitHub Pages.
// FREE version: add a Workers AI binding named AI, and a secret named ACCESS_CODE
const SITE = 'https://1joye.github.io';
export default {
  async fetch(req, env) {
    const h = {'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'content-type,x-code'};
    const out = (o, s = 200) => Response.json(o, {status: s, headers: h});
    if (req.method === 'OPTIONS') return new Response(null, {headers: h});
    if (req.method !== 'POST' || req.headers.get('x-code') !== env.ACCESS_CODE) return out({error: 'Wrong access code'}, 403);
    try {
      const {question, excerpts} = await req.json();
      const d = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        max_tokens: 600,
        messages: [
          {role: 'system', content: 'You help health professionals and health students. For diagnosis, treatment and doses, use only the supplied STG excerpts and name the section if shown. If they do not answer the question, say so and tell the user to check the official STG. Never guess a dose. Remind them to confirm with a senior clinician and facility protocol.'},
          {role: 'user', content: `STG excerpts:\n${String(excerpts).slice(0, 6000)}\n\nQuestion: ${String(question).slice(0, 1000)}`}
        ]
      });
      return d.response ? out({text: d.response}) : out({error: 'No answer from AI'}, 502);
    } catch { return out({error: 'AI unavailable or daily free limit used up'}, 503); }
  }
};
