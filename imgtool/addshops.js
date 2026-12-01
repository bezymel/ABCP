const fs=require('fs');
const svg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n              <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/>\n              <circle cx="12" cy="9.5" r="2.5"/>\n            </svg>';
const shop=(href,img,name,city)=>`    <li class="shop">
      <a class="shop__link" href="${href}" target="_blank" rel="noopener noreferrer" draggable="false">
        <figure class="media shop__logo">
          <img src="/assets/img/client-logo/${img}.webp" alt="Логотип магазина ${name}" width="320" height="200" loading="lazy" draggable="false">
        </figure>
        <div class="shop__body">
          <span class="shop__name">${name}</span>${city?`
          <span class="shop__city">
            ${svg}
            <span>${city}</span>
          </span>`:''}
        </div>
      </a>
    </li>
`;
const desc='Интернет-магазин автозапчастей на ABCP: настроены каталог, поставщики, правила наценок и оформление заказов.';
for(const f of ['index.html','projects/index.html']){
  let s=fs.readFileSync(f,'utf8');
  const a=s.indexOf('Донецк</span>');
  const b=s.indexOf('</li>',a)+5;
  const rest=s.slice(b);
  const m=rest.match(/^[ \t]*\r?\n?/);
  const ins='\n'+shop('https://daford.ru/','daford','DAFORD','Аксай')+shop('https://davavto29.ru/','davavto','ДАВ АВТО','');
  s=s.slice(0,b)+ins.replace(/\n$/,'')+s.slice(b);
  // project card
  const card=`  <article class="card card--lift project pslider__item"><figure class="media project__media"><img src="/assets/img/client/daford.webp" draggable="false" alt="Запуск и сопровождение сайтов автозапчастей на ABCP — проект DAFORD" width="800" height="500" loading="lazy"></figure><div class="project__body"><h3><a class="project__link" href="https://daford.ru/" target="_blank" rel="noopener noreferrer" draggable="false">DAFORD</a></h3><p>${desc}</p></div></article>\n`;
  const k=s.indexOf('проект Dav Avto');
  const e=s.indexOf('</article>',k)+10;
  const nl=s.indexOf('\n',e)+1;
  s=s.slice(0,nl)+card+s.slice(nl);
  fs.writeFileSync(f,s);
}
