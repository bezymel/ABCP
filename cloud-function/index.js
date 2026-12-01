// Yandex Cloud Function (Node.js 18+): принимает заявку с сайта и шлёт её в Telegram.
// Переменные окружения: BOT_TOKEN, CHAT_ID, ALLOWED_ORIGIN (например https://abcp-master.ru)

const esc = (s) => String(s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const cut = (s, n) => String(s || '').slice(0, n);

const cors = () => ({
  'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || 'https://abcp-master.ru',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json'
});

const reply = (code, body) => ({ statusCode: code, headers: cors(), body: JSON.stringify(body) });

module.exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return reply(204, {});
  if (event.httpMethod !== 'POST') return reply(405, { ok: false });

  let data;
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
    data = JSON.parse(raw);
  } catch (e) {
    return reply(400, { ok: false });
  }

  if (data.company_hp) return reply(200, { ok: true }); // бот: делаем вид, что всё ок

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

  const r = await fetch('https://api.telegram.org/bot' + process.env.BOT_TOKEN + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: process.env.CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true })
  });

  return reply(r.ok ? 200 : 502, { ok: r.ok });
};
