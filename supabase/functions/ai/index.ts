// Supabase Edge Function «ai» — بديل n8n (نفس العقد بالضبط)
//   POST /functions/v1/ai/assistant  { question, history, context } → { answer, provider }
//   POST /functions/v1/ai/gemini     { model, request }            → رد بشكل Gemini (للصور وخطة المادة)
//   POST /functions/v1/ai/models     {}                            → النماذج اللي رح تنستعمل (تشخيص، بدون مفاتيح)
// المفاتيح Secrets بـSupabase بأي اسم: GEMINI_API_KEY|gemini · GROQ_API_KEY|groq · OPENROUTER_API_KEY|openrouter
// كل النماذج بتنكتشف من الخدمات نفسها (كاش ساعة) — لما تنشال نماذج قديمة ما بيتعطّل إشي.
//   المساعد: Groq ← Gemini ← OpenRouter (مجاني) · الصور: Gemini ← Groq (رؤية) ← OpenRouter (رؤية مجاني)
// النشر: verify_jwt = false (زي webhook n8n) والحماية بـOrigin.

const ALLOWED_ORIGINS = ['https://m08ij.github.io'];
const DEV_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const SYSTEM = "You are 'My Space assistant', a study assistant for a computer engineering student at the Hashemite University (Jordan). Reply in Jordanian Arabic dialect, short and clear, answer directly. Rely ONLY on the student data JSON provided; never invent data — if something is not there, say it is not recorded. You may propose app actions that run after the student confirms: put them at the very end exactly as <actions>[...]</actions> JSON. Allowed types only: {type:'task',title,due:'YYYY-MM-DD',course,priority:'high'|'normal'}, {type:'exam',name,course,date:'YYYY-MM-DD',time:'HH:MM'}, {type:'expense',amount,category,note}, {type:'done',id}, {type:'go',view:'today|timetable|tasks|grades|courses|exams|attendance|budget|timer|plan|tree|gpa|stats|prayer|campus|settings'}. Only propose actions when the student asks to add/change something. Never say an action is already done or added: the app shows a confirm button, so say what will be added and ask the student to press the button to confirm. Use simple Markdown (bold, lists).";

/* احتياط لو قائمة Gemini ما نزلت (آخر أسماء شغّالة، 2026-12) */
const GEMINI_FALLBACK = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'];
const RETRY = new Set([404, 408, 429, 500, 502, 503, 504]);
const BAD = /whisper|tts|guard|embed|audio|moderation|playai|compound|orpheus|image-gen|imagen|veo|lyria|live|native-audio|computer-use|robotics/i;

const envKey = (...names: string[]) => { for (const n of names) { const v = (Deno.env.get(n) || '').trim(); if (v) return v; } return ''; };
const KEYS = () => ({ gemini: envKey('GEMINI_API_KEY', 'gemini'), groq: envKey('GROQ_API_KEY', 'groq'), or: envKey('OPENROUTER_API_KEY', 'openrouter') });

// ---------- اكتشاف النماذج ----------
const cache: Record<string, { at: number; ids: string[] }> = {};
async function cached(tag: string, fn: () => Promise<string[]>) {
  const c = cache[tag]; if (c && Date.now() - c.at < 3600_000 && c.ids.length) return c.ids;
  let ids: string[] = []; try { ids = await fn(); } catch { ids = []; }
  if (ids.length) cache[tag] = { at: Date.now(), ids };
  return ids;
}
function ver(id: string) { const m = id.match(/(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : 0; }
async function getJSON(url: string, headers: Record<string, string> = {}) { const r = await fetch(url, { headers }); return await r.json(); }

/* Gemini: نماذج flash اللي بتدعم generateContent، الأحدث أول، والمستقرة قبل preview/exp */
async function geminiModels(key: string, lite: 'first' | 'last') {
  const ids = await cached('gemini', async () => {
    const j = await getJSON('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { 'x-goog-api-key': key });
    return (j?.models || []).filter((m: any) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m: any) => String(m.name || '').replace(/^models\//, '')).filter((id: string) => /^gemini-/.test(id) && /flash/.test(id) && !BAD.test(id) && !/tuning|-\d{3}$|8b/.test(id));
  });
  const score = (id: string) => (/latest/.test(id) ? 0.5 : 0) + ver(id) - (/preview|exp/.test(id) ? 0.3 : 0);
  const full = ids.filter((id) => !/lite/.test(id)).sort((a, b) => score(b) - score(a));
  const lt = ids.filter((id) => /lite/.test(id)).sort((a, b) => score(b) - score(a));
  const out = lite === 'first' ? [...full.slice(0, 1), ...lt.slice(0, 2), ...full.slice(1, 2)] : [...full.slice(0, 3), ...lt.slice(0, 1)];
  return out.length ? out : GEMINI_FALLBACK;
}
const PREF = [/gpt-oss-120b/, /deepseek/, /llama-4/, /qwen.*(2\d\db|235|max)/, /llama-3\.3-70b/, /qwen/, /gemma/, /mistral/, /gpt-oss/, /llama/];
function rank(ids: string[]) { const sc = (id: string) => { const i = PREF.findIndex((r) => r.test(id.toLowerCase())); return i < 0 ? 99 : i; }; return ids.filter((id) => !BAD.test(id) && !/^~/.test(id)).sort((a, b) => sc(a) - sc(b)); }
async function groqModels(key: string, vision = false) {
  const all = await cached('groq', async () => ((await getJSON('https://api.groq.com/openai/v1/models', { Authorization: 'Bearer ' + key }))?.data || []).filter((m: any) => m && m.id && m.active !== false && (!m.context_window || m.context_window >= 8000)).map((m: any) => String(m.id)));
  return vision ? all.filter((id) => /llama-4|vision|scout|maverick/i.test(id)).slice(0, 2) : rank(all.filter((id) => !/vision/i.test(id))).slice(0, 3);
}
async function orModels(key: string, vision = false) {
  const all = await cached('openrouter', async () => ((await getJSON('https://openrouter.ai/api/v1/models', { Authorization: 'Bearer ' + key }))?.data || [])
    .filter((m: any) => m && m.id && (/:free$/.test(m.id) || (m.pricing && +m.pricing.prompt === 0 && +m.pricing.completion === 0)) && (!m.context_length || m.context_length >= 8000))
    .map((m: any) => String(m.id) + ((m.architecture?.input_modalities || []).includes('image') ? '|img' : '')));
  const list = all.filter((x) => !vision || /\|img$/.test(x)).map((x) => x.replace(/\|img$/, ''));
  return rank(list).slice(0, vision ? 2 : 3);
}

// ---------- أدوات ----------
function cors(origin: string | null) {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin) || DEV_ORIGIN.test(origin));
  return { 'Access-Control-Allow-Origin': ok ? origin! : ALLOWED_ORIGINS[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' };
}
function json(body: unknown, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors(origin), 'Content-Type': 'application/json; charset=utf-8' } });
}
/* مهلة لكل محاولة + سقف عام للطلب كله (حد Supabase ~150 ث) */
async function postJSON(url: string, headers: Record<string, string>, body: unknown, ms: number, deadline: number) {
  const left = deadline - Date.now(); if (left < 3000) return { status: 408, body: { error: { message: 'time budget exhausted' } } };
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), Math.min(ms, left));
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: ctrl.signal });
    const txt = await r.text(); let j: any = null; try { j = txt ? JSON.parse(txt) : {}; } catch { j = { raw: txt.slice(0, 300) }; }
    return { status: r.status, body: j };
  } catch (e) {
    return { status: (e as Error).name === 'AbortError' ? 408 : 502, body: { error: { message: String((e as Error).message || e) } } };
  } finally { clearTimeout(t); }
}
const geminiUrl = (m: string) => `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`;
const errMsg = (b: any) => (b && b.error && (b.error.message || b.error)) || 'no reply';
const OR_HEADERS = { 'HTTP-Referer': 'https://m08ij.github.io/my-study-space/', 'X-Title': 'My Study Space' };
const cleanAns = (s: string) => String(s || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
/* لو في إجراء: «تم إضافة/تسجيل» ← «رح أضيف/أسجّل» (لسا ما انضاف لحد ما يكبس تأكيد) */
const fixAns = (s: string) => /<actions>/.test(s) ? s.replace(/تمّ?ت?\s+(إ|ا)ضافة/g, 'رح أضيف').replace(/تمّ?ت?\s+تسجيل/g, 'رح أسجّل').replace(/تمّ?ت?\s+(ال)?حفظ/g, 'رح أحفظ') : s;

/* نماذج OpenAI-شكل (Groq/OpenRouter) */
async function chatOpenAI(url: string, key: string, models: string[], tag: string, messages: unknown[], extra: Record<string, unknown>, headers: Record<string, string>, errors: string[], deadline: number, perTry = 30000) {
  for (const m of models) {
    const r = await postJSON(url, { Authorization: 'Bearer ' + key, ...headers }, { model: m, messages, temperature: 0.3, max_tokens: 4000, ...extra }, perTry, deadline);
    const ans = cleanAns(r.body?.choices?.[0]?.message?.content);
    if (r.status < 300 && ans) return { text: ans, model: tag + ':' + m };
    errors.push(`${tag}:${m} ${r.status}${r.status < 300 ? ' empty' : ''}`);
  }
  return null;
}

// ---------- المساعد ----------
async function assistant(body: any) {
  const deadline = Date.now() + 100_000, K = KEYS(), errors: string[] = [];
  const q = String(body?.question ?? '').trim().slice(0, 800);
  if (!q) return { status: 400, body: { error: 'Question is empty' } };
  let context = body?.context ?? ''; if (typeof context !== 'string') context = JSON.stringify(context);
  context = context.slice(0, 14000);
  const history = (Array.isArray(body?.history) ? body.history.slice(-8) : [])
    .filter((h: any) => h && h.content != null && String(h.content).trim() !== '')
    .map((h: any) => ({ role: h.role === 'assistant' ? 'assistant' : 'user', content: String(h.content).slice(0, 1500) }));
  const sys = SYSTEM + '\n\nStudent data now:\n' + context + '\n\nReminder: if you propose actions, NEVER write that something was added/recorded (no «تم إضافة/تم تسجيل»); write «رح أضيف …» and ask the student to press the confirm button.';
  const only = String(body?.provider || '');   // تشخيص: 'openrouter' يتخطّى الأولين

  /* (2026-12) Groq أول: بيرد بأقل من ثانية وبجودة عالية؛ Gemini المجاني صار يعلّق أحياناً ← احتياط */
  const msgs = [{ role: 'system', content: sys }, ...history, { role: 'user', content: q }];
  if (K.groq && only !== 'openrouter') { const r = await chatOpenAI('https://api.groq.com/openai/v1/chat/completions', K.groq, await groqModels(K.groq), 'groq', msgs, {}, {}, errors, deadline); if (r) return { status: 200, body: { answer: fixAns(r.text), provider: r.model } }; }
  if (K.gemini && only !== 'openrouter') {
    const req = {
      systemInstruction: { parts: [{ text: sys }] },
      contents: [...history.map((h: any) => ({ role: h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.content }] })), { role: 'user', parts: [{ text: q }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 1200 },
    };
    for (const m of (await geminiModels(K.gemini, 'first')).slice(0, 3)) {
      const r = await postJSON(geminiUrl(m), { 'x-goog-api-key': K.gemini }, req, 20000, deadline);
      const ans = ((r.body?.candidates?.[0]?.content?.parts) || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || '').join('').trim();
      if (r.status < 300 && ans) return { status: 200, body: { answer: fixAns(ans), provider: 'gemini:' + m } };
      errors.push(`gemini:${m} ${r.status}`); if (r.status === 401 || r.status === 403) break;
    }
  }
  if (K.or) { const r = await chatOpenAI('https://openrouter.ai/api/v1/chat/completions', K.or, await orModels(K.or), 'openrouter', msgs, {}, OR_HEADERS, errors, deadline); if (r) return { status: 200, body: { answer: fixAns(r.text), provider: r.model } }; }
  if (!K.gemini && !K.groq && !K.or) return { status: 500, body: { error: 'No AI provider key is configured' } };
  return { status: errors.some((e) => / 429/.test(e)) ? 429 : 502, body: { error: 'All providers failed: ' + errors.join(', ') } };
}

// ---------- الصور وخطة المادة (طلب بشكل Gemini) ----------
/* تحويل طلب Gemini لرسائل OpenAI (نص + صور) — للاحتياط بـGroq/OpenRouter */
function toOpenAI(request: any) {
  const msgs: any[] = [];
  const sysTxt = ((request.systemInstruction?.parts) || []).map((p: any) => p?.text || '').join('\n').trim();
  const gc = request.generationConfig || {}, wantJson = /json/.test(String(gc.responseMimeType || ''));
  let sys = sysTxt;
  if (wantJson) sys += (sys ? '\n\n' : '') + 'Return ONLY valid JSON, no prose, no code fences.' + (gc.responseSchema ? ' It must match this JSON schema: ' + JSON.stringify(gc.responseSchema).slice(0, 6000) : '');
  if (sys) msgs.push({ role: 'system', content: sys });
  let hasImg = false;
  for (const c of request.contents || []) {
    const parts: any[] = [];
    for (const p of c.parts || []) {
      if (p?.text) parts.push({ type: 'text', text: String(p.text) });
      const d = p?.inlineData || p?.inline_data;
      if (d && d.data) { hasImg = true; parts.push({ type: 'image_url', image_url: { url: 'data:' + (d.mimeType || d.mime_type || 'image/jpeg') + ';base64,' + d.data } }); }
    }
    if (parts.length) msgs.push({ role: c.role === 'model' ? 'assistant' : 'user', content: parts.length === 1 && parts[0].type === 'text' ? parts[0].text : parts });
  }
  return { msgs, hasImg, extra: wantJson ? { response_format: { type: 'json_object' } } : {} };
}
const asGemini = (text: string, model: string) => ({ candidates: [{ content: { role: 'model', parts: [{ text: text.replace(/^```(?:json)?\s*|\s*```$/g, '') }] }, finishReason: 'STOP' }], modelVersion: model });

async function gemini(body: any) {
  const deadline = Date.now() + 130_000, K = KEYS(), tried: string[] = [];
  const request = body?.request;
  if (!request || typeof request !== 'object' || !Array.isArray(request.contents) || !request.contents.length) return { status: 400, body: { error: { message: 'request.contents is missing or empty' } } };
  if (JSON.stringify(request).length > 9_000_000) return { status: 413, body: { error: { message: 'Request is too large' } } };
  let last: any = { status: 502, body: { error: { message: 'no provider' } } };
  if (K.gemini) {
    const want = /^gemini-[a-z0-9.-]{3,40}$/.test(String(body?.model || '')) ? body.model : '';
    /* النموذج اللي طلبه الموقع أول (الخفيف أدق وأسرع للجداول بالقياس) لو موجود فعلاً، وبعده الأحدث */
    const list = await geminiModels(K.gemini, 'last'), known = (cache.gemini?.ids || []).includes(want) || GEMINI_FALLBACK.includes(want);
    const chain = [...(want && known ? [want] : []), ...list.slice(0, 3)].filter((m, i, a) => a.indexOf(m) === i).slice(0, 4);
    for (const m of chain) {
      last = await postJSON(geminiUrl(m), { 'x-goog-api-key': K.gemini }, request, 35000, deadline - 25000);
      if (last.status < 300) return last;
      tried.push('gemini:' + m + ' ' + last.status);
      if (!RETRY.has(last.status)) break;
    }
  }
  /* احتياط: نماذج رؤية مجانية (Groq ثم OpenRouter) بنفس شكل رد Gemini */
  const o = toOpenAI(request), errs: string[] = [];
  if (K.groq) { const r = await chatOpenAI('https://api.groq.com/openai/v1/chat/completions', K.groq, await groqModels(K.groq, o.hasImg), 'groq', o.msgs, o.extra, {}, errs, deadline, 40000); if (r) return { status: 200, body: asGemini(r.text, r.model) }; }
  if (K.or) { const r = await chatOpenAI('https://openrouter.ai/api/v1/chat/completions', K.or, await orModels(K.or, o.hasImg), 'openrouter', o.msgs, o.extra, OR_HEADERS, errs, deadline, 40000); if (r) return { status: 200, body: asGemini(r.text, r.model) }; }
  tried.push(...errs);
  const st = last.status < 300 ? 502 : last.status;
  return { status: st, body: { error: { code: st, message: String(errMsg(last.body)).slice(0, 200) + ' [' + tried.join(', ') + ']' } } };
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) });
  if (origin && !ALLOWED_ORIGINS.includes(origin) && !DEV_ORIGIN.test(origin)) return json({ error: 'Origin not allowed' }, 403, origin);
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405, origin);
  let body: any = {}; try { body = await req.json(); } catch { return json({ error: 'Bad JSON' }, 400, origin); }
  const path = new URL(req.url).pathname;
  if (/\/models\/?$/.test(path)) {
    const K = KEYS();
    return json({
      assistant: { gemini: K.gemini ? (await geminiModels(K.gemini, 'first')).slice(0, 3) : [], groq: K.groq ? await groqModels(K.groq) : [], openrouter: K.or ? await orModels(K.or) : [] },
      images: { gemini: K.gemini ? (await geminiModels(K.gemini, 'last')).slice(0, 3) : [], groq: K.groq ? await groqModels(K.groq, true) : [], openrouter: K.or ? await orModels(K.or, true) : [] },
    }, 200, origin);
  }
  const out = /\/assistant\/?$/.test(path) ? await assistant(body) : /\/gemini\/?$/.test(path) ? await gemini(body) : { status: 404, body: { error: 'Unknown route' } };
  return json(out.body, out.status, origin);
});
