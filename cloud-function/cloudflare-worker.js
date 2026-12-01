// Cloudflare Worker: принимает заявку с сайта и шлёт её в Telegram.
// Секреты (Settings -> Variables and Secrets): BOT_TOKEN, CHAT_ID
// Переменная: ALLOWED_ORIGIN = https://abcp-master.ru

const esc = (s) => String(s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const cut = (s, n) => String(s || '').slice(0, n);

export default {
  async fetch(request, env) {
    const headers = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || 'https://abcp-master.ru',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json'
    };
    const reply = (code, body) => new Response(JSON.stringify(body), { status: code, headers });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply(405, { ok: false });

    let data;
    try { data = JSON.parse(await request.text()); } catch (e) { return reply(400, { ok: false }); }

    if (data.company_hp) return reply(200, { ok: true });

    const name = cut(data.name, 100).trim();
    const phone = cut(data.phone, 30).trim();
    if (name.length < 2 || phone.replace(/\D/g, '').length < 11) return reply(400, { ok: false });

    const text = [
      '<b>Новая заявка с abcp-master.ru</b>',
      '',
      '<b>Имя:</b> ' + esc(name),
      '<b>Телефон:</b> ' + esc(phone),
      '<b>Связь:</b> ' + esc(cut(data.methods, 100) || '—'),
      '<b>Сайт:</b> ' + esc(cut(data.site, 200) || '—'),
      '<b>Задача:</b> ' + esc(cut(data.task, 2000) || '—'),
      '',
      esc(cut(data.page, 200))
    ].join('\n');

    const r = await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true })
    });
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      return reply(502, { ok: false, error: err.description || 'telegram error ' + r.status });
    }
    return reply(200, { ok: true });
  }
};
