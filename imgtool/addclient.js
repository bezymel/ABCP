const sharp = require('sharp');
const path = require('path');
const o = path.resolve(__dirname, '..', 'img-originals');
const i = path.resolve(__dirname, '..', 'new.abcp-master-site', 'assets', 'img');
(async () => {
  await sharp(path.join(o,'client-logo','davavto.png')).resize({width:400}).webp({quality:80}).toFile(path.join(i,'client-logo','davavto.webp'));
  await sharp(path.join(o,'client','DAFORD.png')).resize({width:1000}).webp({quality:80}).toFile(path.join(i,'client','daford.webp'));
  const m = await sharp(path.join(o,'client','DAFORD.png')).metadata();
  console.log(m.width, m.height);
  const k = m.width/1567;
  const r = {left:Math.round(25*k), top:Math.round(80*k), width:Math.round(345*k), height:Math.round(85*k)};
  await sharp(path.join(o,'client','DAFORD.png')).extract(r).extend({top:30,bottom:30,left:30,right:30,background:'#fff'}).resize({width:400}).webp({quality:90}).toFile(path.join(i,'client-logo','daford.webp'));
})();
