const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const site = path.resolve(__dirname, '..', 'new.abcp-master-site');
const img = path.join(site, 'assets', 'img');

function maxWidth(rel) {
  if (rel.startsWith('client-logo/')) return 400;
  if (rel.startsWith('client/')) return 1000;
  if (rel.startsWith('review/')) return 800;
  if (rel === 'logo.png' || rel === 'logo1.png') return 650;
  if (/^(Telegram_logo|max-logo|vk-logo|avito-logo)\.png$/.test(rel)) return 96;
  if (rel === 'omne.png') return 800;
  if (rel === 'geo.png') return 1000;
  return 1200; // abcp.png, abcp2.png
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

(async () => {
  const converted = [];
  let before = 0, after = 0;
  for (const file of walk(img)) {
    if (!/\.(png|jpe?g)$/i.test(file)) continue;
    const rel = path.relative(img, file).split(path.sep).join('/');
    if (rel.startsWith('favicon')) continue;
    const out = file.replace(/\.(png|jpe?g)$/i, '.webp');
    const meta = await sharp(file).metadata();
    const w = Math.min(meta.width, maxWidth(rel));
    await sharp(file).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(out);
    const a = fs.statSync(file).size, b = fs.statSync(out).size;
    before += a; after += b;
    converted.push(rel);
    console.log(rel.padEnd(42), Math.round(a / 1024) + ' KB ->', Math.round(b / 1024) + ' KB');
  }
  fs.writeFileSync(path.join(__dirname, 'converted.json'), JSON.stringify(converted));
  console.log('TOTAL', Math.round(before / 1024) + ' KB ->', Math.round(after / 1024) + ' KB');
})();
