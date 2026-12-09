import { shop, collections, albums, albumBy, heroCases, arrivals, alsoRacked, services, sessions, people, articles, nav } from './data';
import { ph, jewel, icon, brandMark, euro, roll, splitChars, esc } from './ui';

const heroPos = [
  { x: 5, y: 13, s: 12.5, rz: -11, front: false, mob: false },
  { x: 72, y: 10, s: 14.5, rz: 9, front: false, mob: true },
  { x: 15, y: 47, s: 16.5, rz: 7, front: true, mob: true },
  { x: 50, y: 22, s: 20, rz: -5, front: false, mob: true },
  { x: 79, y: 50, s: 14, rz: -13, front: true, mob: true },
  { x: 37, y: 66, s: 10.5, rz: 14, front: false, mob: false },
  { x: 60, y: 57, s: 12, rz: -4, front: true, mob: false },
];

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
  const cases = heroCases.map((slug, i) => {
    const p = heroPos[i];
    const a = albumBy(slug);
    return `<div class="hc${p.mob ? '' : ' nomob'}" data-i="${i}" data-depth="${(0.35 + i * 0.11).toFixed(2)}" data-rz="${p.rz}" data-front="${p.front}" style="--x:${p.x}%;--y:${p.y}%;--sz:clamp(${Math.round(p.s * 8.4)}px, ${p.s}vw, ${Math.round(p.s * 22)}px)">
      <button type="button" data-open="disco/${a.slug}" data-cursor="Open case" aria-label="${esc(a.title)} by ${esc(a.artist)}, open album">${jewel(a, { back: false })}</button>
    </div>`;
  });
  const back = cases.filter((_, i) => !heroPos[i].front).join('');
  const front = cases.filter((_, i) => heroPos[i].front).join('');
  return `
  <section class="hero" id="top" aria-label="Rincón 74">
    <div class="hero-bg" id="hero-bg">${ph('shop-interior-at-dusk', '#4a3a3c', '16/9', { over: true, eager: true, alt: 'Inside Rincón 74 at dusk, racks of CDs under warm lamps' })}</div>
    <div class="hero-light" id="hero-light"></div>
    <div class="hero-stage" id="hero-stage">
      <div class="hero-cases back">${back}</div>
      <div class="hero-word" id="hero-word">
        <span class="sub">Compact discs since ${shop.since}, ${shop.area}, Barcelona</span>
        <h1 aria-label="Rincón 74">${splitChars('Rincón 74')}</h1>
      </div>
      <div class="hero-cases front">${front}</div>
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
  <section class="sec wrap manifesto" aria-label="About the shop">
    <div class="grid">
      <p data-scrub>We opened in 1997, when everyone said the compact disc was the future ${pill('storefront-carrer-del-roser', '#7a5a48', 'The shop front on Carrer del Roser')} We stayed open when everyone said it was finished. Today we sell, play, fix and archive them for anyone who still likes holding the music ${pill('open-jewel-case-on-counter', '#b08a6a', 'An open jewel case on the counter')} from first-timers to people who own eleven thousand.</p>
      <div class="sign" data-r="up"><span class="mono">Montse Vidal and Quim Arrebola, founders</span></div>
    </div>
  </section>`;
}

export function collectionsSec() {
  return `
  <section class="sec" id="colecciones" aria-labelledby="coll-h" style="padding-bottom:0">
    <div class="wrap coll-head">
      <h2 class="display h2" id="coll-h" data-split>Five rooms we know <em>best</em></h2>
      <p class="lead" data-r="up">About 31,000 discs fill the shop, across every genre we can find. These five are where we go deepest, with a curator for each.</p>
    </div>
    <div class="coll-pin" id="coll-pin">
      <div class="coll-track" id="coll-track">
        ${collections.map((c, i) => {
          const minis = albums.filter((a) => a.coll === c.slug).slice(0, 3);
          return `<article class="coll-card" data-i="${i}">
            <a href="#/coleccion/${c.slug}" data-open="coleccion/${c.slug}" data-cursor="Enter" class="frame" aria-label="${esc(c.name)}, ${esc(c.sub)}">
              ${ph(c.img, c.tone, '4/5', { over: true, alt: c.sub })}
              <div class="stack">${minis.map((m) => `<div class="mini">${jewel(m, { back: false, title: false })}</div>`).join('')}</div>
              <div class="tag"><h3 class="h3">${esc(c.name)}</h3><span class="mono">${c.titles.toLocaleString('en')} titles</span></div>
            </a>
            <p>${esc(c.lead)}</p>
            <div class="coll-meta mono"><span>${esc(c.genres)}</span><span>${esc(c.rack.split(',')[0])}</span></div>
          </article>`;
        }).join('')}
      </div>
      <div class="coll-progress" aria-hidden="true">
        <span class="mono odo" id="coll-odo"><span>01</span></span><span class="mono">/ 05</span>
        <span class="rail"><i id="coll-rail"></i></span>
      </div>
    </div>
  </section>
  <section class="band" aria-label="Also in the racks">
    <span class="mono">Also in the racks</span>
    <div class="marquee" id="marquee">${[0, 1].map((k) => `<div style="display:flex" ${k ? 'aria-hidden="true"' : ''}>${alsoRacked.map((g) => `<span>${esc(g)}<i></i></span>`).join('')}</div>`).join('')}</div>
  </section>`;
}

export function house() {
  return `
  <section class="sec wrap" id="la-casa" aria-labelledby="house-h">
    <div class="house">
      <div class="house-head"><h2 class="display h2" id="house-h" data-split>What else happens at <em>number 31</em></h2></div>
      <div class="house-media" aria-hidden="true"><div class="sticky">
        ${services.map((s, i) => `<div class="shot${i === 0 ? ' on' : ''}" data-shot="${i}">${ph(s.img, s.tone, '4/5', { over: true })}<span class="cap mono">${esc(s.en)}</span></div>`).join('')}
      </div></div>
      <div class="house-list">
        ${services.map((s, i) => `<article class="house-item${i === 0 ? ' on' : ''}" data-item="${i}">
          <div class="mob">${ph(s.img, s.tone, '3/2', { alt: s.en })}</div>
          <span class="es">${esc(s.en)}</span>
          <h3>${esc(s.name)}</h3>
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
    <a class="open-link" href="#/disco/${a.slug}" data-open="disco/${a.slug}" data-cursor="Open case" aria-label="${esc(a.title)} by ${esc(a.artist)}">${jewel(a)}</a>
    <div>
      <div class="t">${esc(a.title)}${a.used ? '<span class="used">Used</span>' : ''}</div>
      <div class="a">${esc(a.artist)}, ${a.year}</div>
      <div class="row"><span class="p">${euro(a.price)}</span><button class="add" data-add="${a.slug}" aria-label="Add ${esc(a.title)} to bag">Add to bag</button></div>
    </div>
  </article>`;
}

export function shopSec() {
  return `
  <section class="sec wrap" id="tienda" aria-labelledby="shop-h">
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
  <section class="sec wrap sessions" id="sesiones" aria-labelledby="ses-h" data-invert>
    <div class="head"><h2 class="display h2" id="ses-h" data-split>On Thursdays the racks move to the <em>walls</em></h2>
    <p class="lead" data-r="up" style="color:inherit">Concerts and listening clubs for about 60 people, between 20:00 and 22:30. Reserve at the counter or by phone.</p></div>
    <div class="stack" id="stack">
      ${sessions.map((s) => `<article class="stack-card">
        <div class="media">${ph(s.img, s.tone, '4/3', { over: true, alt: s.kind })}</div>
        <div class="body">
          <div class="date">${s.day}<small>${s.month}, Thursday</small></div>
          <div><h3>${esc(s.title)}</h3><p class="who">${esc(s.who)}</p></div>
          <dl><dt>Format</dt><dd>${esc(s.kind)}</dd><dt>Starts</dt><dd>${s.time}, doors 20:00</dd><dt>Entry</dt><dd>${esc(s.price)}</dd></dl>
        </div>
        <div class="veil"></div>
      </article>`).join('')}
    </div>
  </section>`;
}

export function magazine() {
  const [f, ...rest] = articles;
  return `
  <section class="sec wrap" id="revista" aria-labelledby="mag-h">
    <div class="mag-top">
      <div class="mag-title"><h2 class="display h2" id="mag-h" data-split>Pista <em>Oculta</em></h2><span class="mono muted" data-r="up">The shop magazine, every other Wednesday</span></div>
      <a class="mag-feature" href="#/revista/${f.slug}" data-open="revista/${f.slug}" data-cursor="Read">
        <div class="frame" data-r="clipUp">${ph(f.img, f.tone, '3/2', { over: true, alt: f.title })}</div>
      </a>
      <div class="mag-feature-text">
        <span class="mono muted">${f.kind}, ${f.read}</span>
        <h3>${esc(f.title)}</h3>
        <p>${esc(f.dek)}</p>
        <a class="btn ghost" style="margin-top:24px" href="#/revista/${f.slug}" data-open="revista/${f.slug}" data-magnetic>${roll('Read the story')}</a>
      </div>
    </div>
    <div class="mag-list" id="mag-list">
      ${rest.map((a, i) => `<a class="mag-row" href="#/revista/${a.slug}" data-open="revista/${a.slug}" data-prev="${i}" data-r="up">
        <span class="mono">${a.kind}</span><h3>${esc(a.title)}</h3><span class="who muted">${esc(a.by)}</span><span class="mono rt">${a.read}</span>
      </a>`).join('')}
    </div>
    <div class="mag-float" id="mag-float" aria-hidden="true">
      <div class="ph" style="--r:4/5;--c:transparent">${rest.map((a, i) => `<div class="slot" data-slot="${i}">${ph(a.img, a.tone, '4/5')}</div>`).join('')}</div>
    </div>
  </section>`;
}

export function peopleSec() {
  return `
  <section class="sec wrap" id="gente" aria-labelledby="ppl-h">
    <h2 class="display h2" id="ppl-h" data-split>Five people, one <em>counter</em></h2>
    <div class="people" id="people">
      ${people.map((p, i) => {
        const pick = albumBy(p.pick);
        return `<div class="person${i === 0 ? ' on' : ''}" data-person="${i}" tabindex="0" role="button" aria-expanded="${i === 0}">
          ${ph(p.img, p.tone, '3/4', { over: true, alt: p.role })}
          <span class="vert mono">${p.since}</span>
          <div class="in">
            <div class="nm">${esc(p.name)}</div>
            <div class="role mono">${esc(p.role)}, since ${p.since}</div>
            <div class="more"><div>
              <p>${esc(p.bio)}</p>
              <a class="pick" href="#/disco/${pick.slug}" data-open="disco/${pick.slug}" tabindex="-1">${jewel(pick, { back: false, title: false })}<span><span class="mono" style="opacity:.7">This month</span><br>${esc(pick.title)}</span></a>
            </div></div>
          </div>
        </div>`;
      }).join('')}
    </div>
  </section>`;
}

export function visit() {
  return `
  <section class="sec wrap" id="visita" aria-labelledby="vis-h">
    <div class="visit">
      <div class="visit-head">
        <h2 class="display h2" id="vis-h" data-split>Find us below <em>Montjuïc</em></h2>
        <p class="lead" data-r="up" style="margin-top:18px">Six minutes uphill from Poble Sec metro, on the corner with Carrer de Margarit.</p>
      </div>
      <div class="visit-map" data-r="clipUp">
        <svg viewBox="0 0 700 500" role="img" aria-label="Map: from Poble Sec metro on Avinguda del Paral·lel, up Carrer de Blai, left on Carrer de Margarit, to Carrer del Roser 31">
          <path class="park" d="M-10 -10 L330 -10 C300 60 210 90 150 140 C100 180 40 170 -10 200 Z"/>
          <text class="lbl" x="40" y="60">Montjuïc</text>
          <g class="street" stroke-width="10">
            <path class="street main" stroke-width="22" d="M-20 470 L720 360"/>
            <path d="M420 440 L380 40"/><path d="M250 470 L200 120"/><path d="M560 410 L540 60"/>
            <path d="M60 300 L700 210"/><path d="M80 210 L700 120"/><path d="M120 380 L700 290"/>
          </g>
          <text class="lbl" x="470" y="395" transform="rotate(-8.5 470 395)">Av. del Paral·lel</text>
          <text class="lbl" x="398" y="150" transform="rotate(-84 398 150)">Carrer de Blai</text>
          <text class="lbl" x="520" y="172" transform="rotate(-8 520 172)">C. de Margarit</text>
          <text class="lbl" x="214" y="170" transform="rotate(-82 214 170)">C. del Roser</text>
          <path class="route" id="route" d="M418 420 L408 330 L399 238 Q396 222 380 224 L228 247"/>
          <circle class="pin" cx="418" cy="420" r="7"/><text class="lbl" x="432" y="440">Metro L3</text>
          <g id="shop-pin"><circle cx="222" cy="248" r="16" fill="var(--accent)"/><circle cx="222" cy="248" r="5" fill="var(--ink)"/></g>
          <text class="lbl" x="120" y="285" style="fill:var(--ink);font-weight:600">Rincón 74, no. 31</text>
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
  </footer>`;
}

export function page() {
  return `${header()}
  <main id="main" tabindex="-1">
    ${hero()}${manifesto()}${collectionsSec()}${house()}${shopSec()}${sessionsSec()}${magazine()}${peopleSec()}${visit()}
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
