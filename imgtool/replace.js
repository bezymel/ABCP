const fs = require('fs');
const path = require('path');

const site = path.resolve(__dirname, '..', 'new.abcp-master-site');
const backup = path.resolve(__dirname, '..', 'img-originals');
const converted = JSON.parse(fs.readFileSync(path.join(__dirname, 'converted.json'), 'utf8'));
const set = new Set(converted);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

let changed = 0, missing = [];
for (const f of walk(site).filter((p) => /\.html$/.test(p))) {
  let s = fs.readFileSync(f, 'utf8');
  const n = s.replace(/(\/assets\/img\/)([^"'\s)]+?)\.(png|jpe?g)\b/g, (m, pre, name, ext) => {
    const rel = name + '.' + ext;
    if (!set.has(rel)) { missing.push(rel); return m; }
    return pre + name + '.webp';
  });
  if (n !== s) { fs.writeFileSync(f, n); changed++; }
}
console.log('html changed:', changed, 'not converted refs:', [...new Set(missing)]);

// Переносим оригиналы за пределы папки сайта
for (const rel of converted) {
  const src = path.join(site, 'assets', 'img', rel);
  const dst = path.join(backup, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.renameSync(src, dst);
}
console.log('originals moved:', converted.length);
