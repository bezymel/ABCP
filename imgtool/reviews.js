const fs = require('fs');
const path = require('path');
const site = path.resolve(__dirname, '..', 'new.abcp-master-site');

const sites = {
  'Жадан Александр Анатольевич': 'https://xn--80aafgivjo6afy.online/',
  'Хлыстов Матвей': 'https://zapaska62.ru/',
  'Caravanda': 'https://caravanda.com/',
  'Asan Bulatov': 'https://bulatauto.ru/',
  'АВТО ФОРУМ': 'https://autoforum82.ru/',
  'Меметов Ремзи Нуриевич': 'https://autoshop82.ru/',
  'Максим Леонидович': 'https://parts88.ru/',
  'частник': 'https://davavto29.ru/',
  'DetaleExpert': 'https://expertdetal.ru/'
};
const dates = { 'Caravanda': '4 февраля 2026', 'АВТО ФОРУМ': '8 ноября 2025', 'Максим Леонидович': '17 октября 2025' };

const alexey = '<article class="card card--glow review"><div class="review__head"><span class="review__avatar media" data-initial="А"></span><div><div class="review__name">Алексей</div><div class="review__meta"><span class="stars" aria-label="Оценка 5 из 5">★★★★★</span><span>5.0</span><time>5 ноября 2026</time></div></div></div><p>Крутой чувак, понимает что делает. Советую всем.</p></article>\n      ';

for (const rel of ['index.html', 'reviews/index.html']) {
  const f = path.join(site, rel);
  let s = fs.readFileSync(f, 'utf8');

  // Переименование и даты
  s = s.replace(/Продажа воздушных отопителей \(Фёдор\)/g, 'DetaleExpert');
  s = s.replace(/data-initial="П"/g, 'data-initial="D"');

  s = s.replace(/<article class="card card--glow review">.*?<\/article>/gs, (art) => {
    const m = art.match(/<div class="review__name">([^<]+)<\/div>/);
    if (!m) return art;
    const name = m[1];
    if (dates[name]) art = art.replace(/<time>[^<]*<\/time>/, '<time>' + dates[name] + '</time>');
    if (sites[name] && !art.includes('review__site')) {
      art = art.replace(/<\/p><\/article>$/, '</p><a class="review__site" href="' + sites[name] + '" target="_blank" rel="noopener nofollow">Сайт клиента: ' + sites[name].replace(/^https?:\/\//, '').replace(/\/$/, '') + ' ↗</a></article>');
    }
    return art;
  });

  // Новый отзыв Алексея (если ещё нет) — первым в сетке
  if (!s.includes('Крутой чувак')) {
    s = s.replace(/(<div class="reviews__grid"[^>]*>\s*)/, '$1' + alexey);
  }
  s = s.replace(/10 отзывов/g, '11 отзывов');
  s = s.replace(/"reviewCount": "10"/g, '"reviewCount": "11"');
  fs.writeFileSync(f, s);
  console.log('ok', rel, (s.match(/class="card card--glow review"/g) || []).length, 'reviews,', (s.match(/review__site/g) || []).length, 'links');
}
