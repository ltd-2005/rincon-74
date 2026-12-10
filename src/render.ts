import { numbersSec } from './charts';
import { HERO_SIZES } from './sizes';
import { shop, collections, albums, albumBy, arrivals, alsoRacked, services, sessions, people, articles, nav } from './data';
import { ph, jewel, icon, brandMark, euro, roll, splitChars, esc } from './ui';

export function header() {
  return `
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-head wrap" id="head">
    <a class="brand" href="#top" data-jump="top" aria-label="Rincón 74, back to top">${brandMark}<span>Rincón 74</span></a>
    <nav class="nav-links" aria-label="Sections">${nav.map((n) => `<a href="#${n.id}" data-jump="${n.id}">${n.label}</a>`).join('')}</nav>
    <div class="head-tools">
      <button class="icon-btn" id="theme" aria-label="Switch to dark theme">${icon.moon}</button>
      <button class="icon-btn" id="bag-btn" aria-label="Open bag, 0 items" aria-haspopup="dialog">${icon.bag}<span class="bag-count" id="bag-count">0</span></button>
      <button class="icon-btn menu-btn" id="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="menu">${icon.list}</button>
    </div>
    <span class="bar" id="progress"></span>
  </header>
  <div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
    <nav>${nav.map((n) => `<a href="#${n.id}" data-jump="${n.id}"><span class="line-mask"><span>${n.label}</span></span></a>`).join('')}</nav>
    <p class="mono">${shop.street}, ${shop.area}<br>${shop.phone}</p>
  </div>`;
}

export function hero() {
  return `
  <section class="hero" id="top" aria-label="Rincón 74">
    <div class="hero-bg" id="hero-bg">${ph('shop-interior-at-dusk', '#4a3a3c', '16/9', { over: true, eager: true, sizes: HERO_SIZES, alt: 'Inside Rincón 74 at dusk, racks of CDs under warm lamps' })}</div>
    <div class="hero-light" id="hero-light"></div>
    <div class="hero-stage" id="hero-stage">
      <div class="hero-word" id="hero-word">
        <h1 aria-label="Rincón 74">${splitChars('Rincón 74')}</h1>
      </div>
    </div>
    <div class="hero-foot">
      <div>
        <p class="hero-copy">Thirty thousand discs, six listening booths and a repair bench, on a quiet street below Montjuïc.</p>
        <div class="ctas">
          <a class="btn light" href="#visita" data-jump="visita" data-magnetic>${roll('Plan a visit')}</a>
          <a class="btn ghost" href="#colecciones" data-jump="colecciones" data-magnetic>${roll('Browse collections')}</a>
        </div>
      </div>
      <div class="hero-status"><span class="mono">${shop.street}</span><strong data-status>Open today</strong></div>
    </div>
  </section>`;
}

export function manifesto() {
  const pill = (k: string, c: string, alt: string) => `<span class="pill" data-pill>${ph(k, c, '3/2', { alt })}</span>`;
  return `
  <section class="sec wrap manifesto" aria-label="About the shop"><i class="float-spot" aria-hidden="true" data-float="vinyl night-ferry-to-palma" data-s="18" style="--fx:93%;--fy:88%"></i>
    <div class="grid">
      <p data-scrub>We opened in 1997, when everyone said the compact disc was the future ${pill('storefront-carrer-del-roser', '#7a5a48', 'The shop front on Carrer del Roser')} We stayed open when everyone said it was finished. Today we sell, play, fix and archive them for anyone who still likes holding the music ${pill('open-jewel-case-on-counter', '#b08a6a', 'An open jewel case on the counter')} from first-timers to people who own eleven thousand.</p>
      <div class="sign" data-r="up"><span class="mono">Montse Vidal and Quim Arrebola, founders</span></div>
    </div>
  </section>`;
}

export function collectionsSec() {
  return `
  <section class="sec" id="colecciones" aria-labelledby="coll-h" style="padding-bottom:0"><i class="float-spot" aria-hidden="true" data-float="cd aire-acondicionado" data-s="8" data-ms="16" style="--fx:92%;--fy:calc(var(--pad) + 2.5vw);--mx:86%;--my:calc(var(--pad) - 44px)"></i><i class="float-spot" aria-hidden="true" data-float="case natsu-no-tegami" data-s="8" style="--fx:50%;--fy:19%"></i><i class="float-spot" aria-hidden="true" data-float="vinyl tarde-larga-en-formentera" data-s="20" style="--fx:88%;--fy:82%"></i>
    <div class="wrap coll-head">
      <h2 class="display h2" id="coll-h" data-split>Five rooms we know <em>best</em></h2>
      <p class="lead" data-r="up">About 31,000 discs fill the shop, across every genre we can find. These five are where we go deepest, with a curator for each.</p>
    </div>
    <div class="wrap"><div class="coll-field" id="coll-field">
      ${collections.map((c, i) => {
        const pos = [[0, 0, 30, 'r'], [64, 6, 17, 'r'], [10, 44, 22, 'r'], [58, 34, 22, 'r'], [42, 80, 30, 'l']][i];
        return `<article class="ci ci-${pos[3]}" style="--x:${pos[0]};--y:${pos[1]};--w:${pos[2]}" data-speed="${[0.6, -0.8, 0.3, -0.5, 0.9][i]}" data-r="up">
            <a href="#/coleccion/${c.slug}" data-open="coleccion/${c.slug}" class="frame" data-ht aria-label="${esc(c.name)}, ${esc(c.sub)}">
              ${ph(c.img, c.tone, '4/5', { over: true, alt: c.sub })}<span class="glare" aria-hidden="true"></span>
            </a>
            <div class="txt">
              <h3 class="h3"><a href="#/coleccion/${c.slug}" data-open="coleccion/${c.slug}">${esc(c.name)}</a></h3>
              <p>${esc(c.lead)}</p>
              <p class="meta">${esc(c.genres)}<br>${c.titles.toLocaleString('en')} titles, ${esc(c.rack.split(',')[0].toLowerCase())}</p>
            </div>
          </article>`;
      }).join('')}
    </div></div>
  </section>
  <section class="band" aria-label="Also in the racks">
    <div class="marquee" id="marquee">${[0, 1].map((k) => `<div style="display:flex" ${k ? 'aria-hidden="true"' : ''}>${alsoRacked.map((g) => `<span>${esc(g)}<i></i></span>`).join('')}</div>`).join('')}</div>
  </section>`;
}

export function house() {
  return `
  <section class="sec wrap" id="la-casa" aria-labelledby="house-h"><i class="float-spot" aria-hidden="true" data-float="vinyl spiaggia-elettrica" data-s="22" data-ms="30" style="--fx:76%;--fy:calc(var(--pad) + 4vw);--mx:90%;--my:calc(var(--pad) - 40px)"></i><i class="float-spot" aria-hidden="true" data-float="cd sargantana" data-s="7" style="--fx:55%;--fy:calc(var(--pad) + 1vw)"></i>
    <div class="house">
      <div class="house-head"><h2 class="display h2" id="house-h" data-split>What else happens at <em>number 31</em></h2></div>
      <div class="house-media" aria-hidden="true"><div class="sticky">
        ${services.map((s, i) => `<div class="shot${i === 0 ? ' on' : ''}" data-shot="${i}">${ph(s.img, s.tone, '4/5', { over: true })}<span class="cap mono">${esc(s.en)}</span></div>`).join('')}
      </div></div>
      <div class="house-list">
        ${services.map((s, i) => `<article class="house-item${i === 0 ? ' on' : ''}" data-item="${i}">
          <div class="mob">${ph(s.img, s.tone, '3/2', { alt: s.en })}</div>
          <h3>${esc(s.name)}</h3>
          <span class="es">${esc(s.en)}</span>
          <p>${esc(s.short)}</p>
          <p class="price">${esc(s.price)}</p>
          <a class="btn ghost more" href="#/casa/${s.slug}" data-open="casa/${s.slug}" data-magnetic>${roll('How it works')}</a>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

export function albumCard(slug: string) {
  const a = albumBy(slug);
  return `<article class="album-card" data-coll="${a.coll}">
    <a class="open-link" href="#/disco/${a.slug}" data-open="disco/${a.slug}" aria-label="${esc(a.title)} by ${esc(a.artist)}">${jewel(a)}</a>
    <div>
      <div class="t">${esc(a.title)}${a.used ? '<span class="used">Used</span>' : ''}</div>
      <div class="a">${esc(a.artist)}, ${a.year}</div>
      <div class="row"><span class="p">${euro(a.price)}</span><button class="add" data-add="${a.slug}" aria-label="Add ${esc(a.title)} to bag">Add to bag</button></div>
    </div>
  </article>`;
}

export function shopSec() {
  return `
  <section class="sec wrap" id="tienda" aria-labelledby="shop-h"><i class="ht-moon m-sage" aria-hidden="true" data-depth="0.7" style="--bx:60%;--by:-8%;--bs:min(44vw,620px)"></i><i class="float-spot" aria-hidden="true" data-float="case copla-de-madrugada" data-s="9" data-ms="18" style="--fx:84%;--fy:calc(var(--pad) + 3vw);--mx:84%;--my:calc(var(--pad) - 44px)"></i><i class="float-spot" aria-hidden="true" data-float="cd nuits-de-saint-jacques" data-s="6" style="--fx:68%;--fy:calc(var(--pad) + 7vw)"></i>
    <div class="shop-head">
      <div><h2 class="display h2" id="shop-h" data-split>New in this <em>week</em></h2>
      <p class="lead" data-r="up" style="margin-top:18px">Used discs are graded, cleaned and play-tested before they reach the racks.</p></div>
      <div class="chips" role="group" aria-label="Filter by collection" data-r="up">
        <button class="chip" aria-pressed="true" data-filter="all">All</button>
        ${collections.map((c) => `<button class="chip" aria-pressed="false" data-filter="${c.slug}">${esc(c.name)}</button>`).join('')}
      </div>
    </div>
    <div class="shop-grid" id="shop-grid">${arrivals.map(albumCard).join('')}</div>
  </section>`;
}

export function sessionsSec() {
  return `
  <section class="sec wrap sessions" id="sesiones" aria-labelledby="ses-h" data-invert><i class="ht-moon m-accent" aria-hidden="true" data-depth="0.6" style="--bx:-20%;--by:42%;--bs:min(56vw,780px)"></i><i class="float-spot" aria-hidden="true" data-float="vinyl second-set-unreleased" data-s="15" data-ms="26" style="--fx:91%;--fy:calc(var(--pad) + 4vw);--mx:90%;--my:calc(var(--pad) - 40px)"></i>
    <div class="head"><h2 class="display h2" id="ses-h" data-split>On Thursdays the racks move to the <em>walls</em></h2>
    <p class="lead" data-r="up" style="color:inherit">Concerts and listening clubs for about 60 people, between 20:00 and 22:30. Reserve at the counter or by phone.</p></div>
    <ol class="ses-list" id="ses-list">
      ${sessions.map((s) => `<li class="ses-row" data-r="up">
        <div class="date">${s.day}<small>${s.month}, Thursday</small></div>
        <div class="media" data-ht>${ph(s.img, s.tone, '4/3', { alt: s.kind })}</div>
        <div class="txt"><h3>${esc(s.title)}</h3><p class="who">${esc(s.who)}</p></div>
        <dl><dt>Format</dt><dd>${esc(s.kind)}</dd><dt>Starts</dt><dd>${s.time}, doors 20:00</dd><dt>Entry</dt><dd>${esc(s.price)}</dd></dl>
      </li>`).join('')}
    </ol>
  </section>`;
}

export function magazine() {
  const [f, ...rest] = articles;
  return `
  <section class="sec wrap" id="revista" aria-labelledby="mag-h"><i class="float-spot" aria-hidden="true" data-float="case madrigali-per-la-notte" data-s="7" style="--fx:56%;--fy:calc(var(--pad) + 2vw)"></i>
    <div class="mag-top">
      <div class="mag-title"><h2 class="display h2" id="mag-h" data-split>Pista <em>Oculta</em></h2><p class="muted" data-r="up">The shop magazine, every other Wednesday.</p></div>
      <a class="mag-feature" href="#/revista/${f.slug}" data-open="revista/${f.slug}" data-cursor="Read">
        <div class="frame" data-ht>${ph(f.img, f.tone, '3/2', { over: true, alt: f.title })}</div>
      </a>
      <div class="mag-feature-text">
        <h3>${esc(f.title)}</h3>
        <p class="muted meta-line">${f.kind}, ${f.read}</p>
        <p>${esc(f.dek)}</p>
        <a class="btn ghost" style="margin-top:24px" href="#/revista/${f.slug}" data-open="revista/${f.slug}" data-magnetic>${roll('Read the story')}</a>
      </div>
    </div>
    <div class="mag-list" id="mag-list">
      ${rest.map((a, i) => `<a class="mag-row" href="#/revista/${a.slug}" data-open="revista/${a.slug}" data-prev="${i}" data-r="up">
        <span class="mono">${a.kind}</span><h3>${esc(a.title)}</h3><span class="who muted">${esc(a.by)}</span><span class="mono rt">${a.read}</span>
      </a>`).join('')}
    </div>
  </section>`;
}

export function peopleSec() {
  return `
  <section class="sec wrap" id="gente" aria-labelledby="ppl-h"><i class="float-spot" aria-hidden="true" data-float="cd bulerias-en-la-azotea" data-s="7" style="--fx:90%;--fy:calc(var(--pad) + 2.5vw)"></i>
    <h2 class="display h2" id="ppl-h" data-split>Five people, one <em>counter</em></h2>
    <div class="people" id="people">
      ${people.map((p) => {
        const pick = albumBy(p.pick);
        return `<article class="person" data-r="up">
          <div class="frame" data-ht>${ph(p.img, p.tone, '4/5', { alt: p.role })}</div>
          <div class="nm">${esc(p.name)}</div>
          <div class="role mono">${esc(p.role)}, since ${p.since}</div>
          <p>${esc(p.bio)}</p>
          <a class="pick" href="#/disco/${pick.slug}" data-open="disco/${pick.slug}">${jewel(pick, { back: false, title: false })}<span>${esc(pick.title)}<br><span class="muted">Pick of the month</span></span></a>
        </article>`;
      }).join('')}
    </div>
  </section>`;
}

export function visit() {
  return `
  <section class="sec wrap" id="visita" aria-labelledby="vis-h"><i class="ht-moon m-sage" aria-hidden="true" data-depth="0.5" style="--bx:-14%;--by:34%;--bs:min(40vw,560px)"></i><i class="float-spot" aria-hidden="true" data-float="case sonatas-for-a-small-room" data-s="10" data-ms="18" style="--fx:72%;--fy:calc(var(--pad) + 4vw);--mx:84%;--my:calc(var(--pad) - 44px)"></i><i class="float-spot" aria-hidden="true" data-float="vinyl goldberg-in-gracia" data-s="12" style="--fx:91%;--fy:calc(var(--pad) + 1vw)"></i>
    <div class="visit">
      <div class="visit-head">
        <h2 class="display h2" id="vis-h" data-split>Find us below <em>Montjuïc</em></h2>
        <p class="lead" data-r="up" style="margin-top:18px">Six minutes uphill from Poble Sec metro, on the corner with Carrer de Margarit.</p>
      </div>
      <div class="visit-map" data-r="clipUp">
        <svg viewBox="0 0 700 500" role="img" aria-label="Map: from Poble Sec metro on Avinguda del Paral·lel, up Carrer de Blai, left on Carrer de Margarit, to Carrer del Roser 31">
          <rect class="map-bg" x="-20" y="-20" width="740" height="540"/>
          <path class="park" d="M-10 -10 L330 -10 C300 60 210 90 150 140 C100 180 40 170 -10 205 Z"/>
          <path class="contour" d="M-10 150 C40 140 90 120.0 130.0 95.0 C180.0 60.0 250 35.0 300.0 -10"/>
          <path class="contour" d="M-10 124 C40 114 90 96.6 119.6 76.8 C172.2 44.4 224 24.6 268.8 -10"/>
          <path class="contour" d="M-10 98 C40 88 90 73.19999999999999 109.2 58.6 C164.4 28.8 198 14.2 237.6 -10"/>
          <path class="contour" d="M-10 72 C40 62 90 49.8 98.8 40.400000000000006 C156.6 13.200000000000003 172 3.799999999999997 206.4 -10"/>
          <path class="trail" d="M20 175 C60 150 80 120 120 110 C160 100 170 70 210 52 C240 38 260 20 300 4"/>
          <g class="blocks"><path d="M26.8 -74.9 L175.8 -97.3 L183.1 -27.1 L34.1 -4.7 Z"/><path d="M-136.8 40.1 L17.2 17.0 L24.5 86.7 L-129.5 109.8 Z"/><path d="M381.2 -37.6 L524.3 -59.0 L531.6 10.7 L388.4 32.1 Z"/><path d="M543.1 -61.9 L681.9 -82.7 L689.1 -13.0 L550.4 7.8 Z"/><path d="M-127.6 128.7 L26.4 105.6 L33.7 175.3 L-120.3 198.4 Z"/><path d="M214.1 77.5 L368.6 54.3 L375.8 124.0 L221.4 147.2 Z"/><path d="M390.4 51.1 L533.5 29.6 L540.8 99.3 L397.6 120.8 Z"/><path d="M552.3 26.8 L691.1 5.9 L698.3 75.6 L559.6 96.5 Z"/><path d="M-118.3 217.4 L35.7 194.3 L43.0 264.4 L-111.0 287.5 Z"/><path d="M54.5 191.4 L203.5 169.1 L210.8 239.3 L61.8 261.6 Z"/><path d="M223.3 166.1 L377.8 142.9 L385.1 213.1 L230.6 236.3 Z"/><path d="M399.6 139.7 L542.7 118.2 L550.0 188.4 L406.9 209.9 Z"/><path d="M561.6 115.4 L700.3 94.6 L707.6 164.8 L568.8 185.6 Z"/><path d="M-109.0 307.5 L45.0 284.4 L52.6 357.5 L-101.4 380.6 Z"/><path d="M63.8 281.5 L212.9 259.2 L220.5 332.3 L71.4 354.7 Z"/><path d="M232.7 256.2 L387.2 233.0 L394.8 306.2 L240.3 329.3 Z"/><path d="M570.9 205.5 L709.7 184.7 L717.3 257.8 L578.5 278.6 Z"/><path d="M-99.4 399.5 L54.6 376.4 L61.3 440.6 L-92.7 463.7 Z"/><path d="M73.4 373.6 L222.5 351.2 L229.2 415.4 L80.1 437.8 Z"/><path d="M242.3 348.3 L396.8 325.1 L403.4 389.3 L249.0 412.5 Z"/><path d="M418.5 321.8 L561.7 300.4 L568.4 364.6 L425.2 386.0 Z"/><path d="M580.5 297.5 L719.2 276.7 L725.9 340.9 L587.2 361.7 Z"/><path d="M-89.2 497.6 L64.8 474.5 L71.6 539.7 L-82.4 562.8 Z"/><path d="M83.6 471.6 L232.7 449.3 L239.5 514.5 L90.4 536.8 Z"/><path d="M252.5 446.3 L406.9 423.1 L413.7 488.3 L259.3 511.5 Z"/><path d="M428.7 419.9 L571.9 398.4 L578.7 463.6 L435.5 485.1 Z"/><path d="M590.7 395.6 L729.4 374.8 L736.2 440.0 L597.5 460.8 Z"/></g>
          <path class="plaza" d="M409.0 229.8 L552.1 208.3 L559.7 281.4 L416.6 302.9 Z"/>
          <circle class="tree" cx="510.3" cy="255.6" r="5"/>
          <circle class="tree" cx="500.5" cy="268.1" r="5"/>
          <circle class="tree" cx="478.6" cy="271.2" r="5"/>
          <circle class="tree" cx="460.9" cy="262.5" r="5"/>
          <circle class="tree" cx="460.9" cy="248.7" r="5"/>
          <circle class="tree" cx="478.6" cy="240.0" r="5"/>
          <circle class="tree" cx="500.5" cy="243.1" r="5"/>
          <circle class="fountain" cx="484.3" cy="255.6" r="6"/>
          <text class="lbl sm" x="484.3" y="291.6" text-anchor="middle">Pl. del Sortidor</text>
          <path class="st" stroke-width="8" d="M-402.0 -19.7 L878.0 -211.7"/>
          <path class="st" stroke-width="9" d="M-392.8 68.9 L887.2 -123.1"/>
          <path class="st" stroke-width="9" d="M-383.6 157.5 L896.4 -34.5"/>
          <path class="st" stroke-width="9" d="M-374.4 246.2 L905.6 54.2"/>
          <path class="st" stroke-width="10" d="M-365.1 335.8 L915.0 143.8"/>
          <path class="st" stroke-width="9" d="M-355.5 428.3 L924.6 236.3"/>
          <path class="st main" stroke-width="24" d="M-346.0 518.9 L934.0 326.9"/>
          <path class="st" stroke-width="9" d="M-336.5 610.5 L943.5 418.5"/>
          <path class="st" stroke-width="8" d="M-160.4 -100.0 L-87.6 600.0"/>
          <path class="st" stroke-width="9" d="M14.6 -100.0 L87.4 600.0"/>
          <path class="st" stroke-width="10" d="M185.6 -100.0 L258.4 600.0"/>
          <path class="st ped" stroke-width="12" d="M363.6 -100.0 L436.4 600.0"/>
          <path class="st" stroke-width="9" d="M529.6 -100.0 L602.4 600.0"/>
          <path class="st" stroke-width="9" d="M689.6 -100.0 L762.4 600.0"/>
          <circle class="tree sm" cx="389.2" cy="40" r="3.2"/>
          <circle class="tree sm" cx="392.7" cy="74" r="3.2"/>
          <circle class="tree sm" cx="396.2" cy="108" r="3.2"/>
          <circle class="tree sm" cx="399.8" cy="142" r="3.2"/>
          <circle class="tree sm" cx="403.3" cy="176" r="3.2"/>
          <circle class="tree sm" cx="406.8" cy="210" r="3.2"/>
          <circle class="tree sm" cx="410.4" cy="244" r="3.2"/>
          <circle class="tree sm" cx="413.9" cy="278" r="3.2"/>
          <circle class="tree sm" cx="417.4" cy="312" r="3.2"/>
          <circle class="tree sm" cx="421.0" cy="346" r="3.2"/>
          <circle class="tree sm" cx="424.5" cy="380" r="3.2"/>
          <circle class="tree sm" cx="428.1" cy="414" r="3.2"/>
          <text class="lbl" x="520" y="-64.0" text-anchor="middle" transform="rotate(-8.5 520 -68.0)">C. del Poeta Cabanyes</text>
          <text class="lbl" x="560" y="20.0" text-anchor="middle" transform="rotate(-8.5 560 16.0)">C. de Tapioles</text>
          <text class="lbl" x="590" y="105.5" text-anchor="middle" transform="rotate(-8.5 590 101.5)">C. de Blesa</text>
          <text class="lbl" x="470" y="214.5" text-anchor="middle" transform="rotate(-8.5 470 210.5)">C. de Margarit</text>
          <text class="lbl" x="600" y="289.0" text-anchor="middle" transform="rotate(-8.5 600 285.0)">C. de Salvà</text>
          <text class="lbl" x="520" y="393.0" text-anchor="middle" transform="rotate(-8.5 520 389.0)">Av. del Paral·lel</text>
          <text class="lbl" x="37.5" y="124" text-anchor="middle" transform="rotate(-84 37.5 120)">C. de Elkano</text>
          <text class="lbl" x="211.6" y="154" text-anchor="middle" transform="rotate(-84 211.6 150)">C. del Roser</text>
          <text class="lbl" x="386.5" y="124" text-anchor="middle" transform="rotate(-84 386.5 120)">C. de Blai</text>
          <text class="lbl" x="562.4" y="219" text-anchor="middle" transform="rotate(-84 562.4 215)">C. de la Font Honrada</text>
          <text class="lbl park-lbl" x="46" y="70">Montjuïc</text>
          <text class="lbl sm" x="150" y="44" transform="rotate(-24 150 44)">Jardins del Mirador</text>
          <g class="mk" transform="translate(262 226)"><rect x="-7" y="-7" width="14" height="14" rx="3"/><text x="12" y="4" class="lbl sm">Bicing</text></g>
          <g class="mk bus" transform="translate(612 392)"><rect x="-7" y="-7" width="14" height="14" rx="3"/><text x="0" y="22" class="lbl sm" text-anchor="middle">Bus V11</text></g>
          <g class="compass" transform="translate(652 52)"><circle r="20"/><path d="M0 -14 L5 4 L0 0 L-5 4 Z"/><text y="-24" text-anchor="middle" class="lbl sm">N</text></g>
          <g class="scale" transform="translate(560 482)"><path d="M0 0 H100 M0 -5 V5 M50 -3 V3 M100 -5 V5"/><text x="50" y="-9" text-anchor="middle" class="lbl sm">100 m</text></g>
          <path class="route" id="route" d="M418 420 L408 330 L399 238 Q396 222 380 224 L228 247"/>
          <g class="metro" transform="translate(418 420)"><circle r="11"/><text y="4" text-anchor="middle">M</text></g><text class="lbl" x="436" y="440">Poble Sec, L3</text>
          <g id="shop-pin"><circle cx="222" cy="248" r="16" fill="var(--accent)"/><circle cx="222" cy="248" r="5" fill="var(--ink)"/></g>
          <text class="lbl strong" x="104" y="290">Rincón 74, no. 31</text>
          <circle id="walker" r="6" fill="var(--ink)" cx="418" cy="420"/>
        </svg>
      </div>
      <div class="visit-side">
        <div data-r="up">
          <p class="status" id="status"><i></i><span>Checking hours</span></p>
          <address class="addr" style="margin-top:14px">${shop.street}<br>${shop.postcode}<br><a class="link-u" href="tel:+34934417208">${shop.phone}</a><br><a class="link-u" href="mailto:${shop.email}">${shop.email}</a></address>
        </div>
        <div class="hours" id="hours" data-r="up">${shop.hours.map((h, i) => `<div data-dow="${(i + 1) % 7}"><span>${h.d}</span><span>${h.open ? `${h.open}-${h.close}` : 'Closed'}</span></div>`).join('')}</div>
        <form class="form" id="news" novalidate data-r="up">
          <label for="news-email">La carta del jueves, by email</label>
          <p class="muted" style="font-size:15px;margin-bottom:6px">New arrivals and the session line-up, on Thursdays. Nothing else.</p>
          <div class="field"><input class="input" id="news-email" type="email" autocomplete="email" placeholder="you@example.com" aria-describedby="news-err"><button class="btn" type="submit">${roll('Sign up')}</button></div>
          <p class="err" id="news-err" aria-live="polite"></p>
        </form>
      </div>
    </div>
  </section>`;
}

export function footer() {
  return `
  <footer class="site-foot" id="foot">
    <div class="wrap">
      <div class="foot-grid">
        <div class="big"><p class="h3" style="max-width:22ch">Rincón means corner. 74 is how many minutes a CD was first made to hold.</p></div>
        <div><h4>Shop</h4><ul><li>${shop.street}</li><li>${shop.postcode}</li><li><a class="link-u" href="tel:+34934417208">${shop.phone}</a></li></ul></div>
        <div><h4>Elsewhere</h4><ul><li><a class="link-u" href="#revista" data-jump="revista">Pista Oculta</a></li><li><a class="link-u" href="#sesiones" data-jump="sesiones">Thursday sessions</a></li><li><a class="link-u" href="#/casa/la-caja" data-open="casa/la-caja">La Caja, monthly box</a></li></ul></div>
        <div style="grid-column:span 1"></div>
      </div>
      <div class="foot-word" id="foot-word" aria-hidden="true"><span class="fill" id="foot-fill">Rincón 74</span></div>
      <div class="foot-legal"><span>Rincón 74 S.L., ${shop.area}, Barcelona. Since ${shop.since}.</span><span>Prices include 21% VAT.</span></div>
    </div>
    <div class="foot-strip">${ph('shop-interior-at-dusk', '#4a3a3c', '16/9', { alt: 'Inside Rincón 74, racks of CDs under warm lamps' })}</div>
  </footer>`;
}

export function page() {
  return `${header()}
  <main id="main" tabindex="-1"><div class="invert-bg" aria-hidden="true"></div>
    ${hero()}${manifesto()}${collectionsSec()}${house()}${shopSec()}${numbersSec()}${sessionsSec()}${magazine()}${peopleSec()}${visit()}
  </main>
  ${footer()}
  <div class="scrim" id="scrim"></div>
  <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="bag-h" aria-hidden="true">
    <header><h2 class="h3" id="bag-h">Your bag</h2><button class="icon-btn" id="bag-close" aria-label="Close bag">${icon.x}</button></header>
    <div class="items" id="bag-items"></div>
    <footer><div class="sum"><span>Total</span><span id="bag-total">€0,00</span></div>
      <button class="btn" id="checkout" style="justify-content:center">${roll('Check out')}</button>
      <p class="note">Collect in the shop within seven days, or we post within Spain for €4.50.</p></footer>
  </aside>
  <section class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Details"><div class="sheet-scroll" id="sheet-scroll"><div id="sheet-content"></div></div></section>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <div class="cursor" id="cursor" aria-hidden="true"><div class="dot"></div><div class="disc"><span></span></div></div>
  <div class="grain" id="grain" aria-hidden="true"></div>
  <div class="loader" id="loader" aria-hidden="true"><div class="loader-in"><div class="loader-disc"></div><span class="mono" id="loader-t">Track 01</span><div class="loader-bar"><i id="loader-bar"></i></div></div></div>
  <p class="sr" id="announce" aria-live="polite"></p>`;
}
