/* FLWSPORT storefront concept. Vanilla JS with hash routing so it works inside sandboxed previews. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const P = FLW.PRODUCTS, COL = FLW.COLORS, D = FLW.DATES, B = FLW.BRAND;
  const store = {
    get(k, d) { try { const v = localStorage.getItem('flw_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('flw_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const CONCEPT = !(window.FLW_CONFIG && FLW_CONFIG.concept === false);

  /* ---------- launch phase ---------- */
  const PHASES = {
    '1': { n: '01', t: 'Coming soon', d: 'Launch landing page and waitlist.' },
    '2m': { n: '02', t: 'Presale: members', d: 'Feb 19. Flowhouse members preorder first.' },
    '2p': { n: '02', t: 'Presale: public', d: 'Feb 22. Everyone can preorder.' },
    '3': { n: '03', t: 'Launch', d: 'Mar 5. Full store.' }
  };
  const qp = new URLSearchParams(location.search).get('phase');
  let phase = (qp && PHASES[qp]) ? qp : store.get('phase', (window.FLW_CONFIG && FLW_CONFIG.phase) || '3');
  if (!PHASES[phase]) phase = '3';
  if (window.FLW_SOON_ONLY) phase = '1';
  const isPre = () => phase === '2m' || phase === '2p';
  const isSoon = () => phase === '1';
  const memberOK = () => phase !== '2m' || store.get('member', false);

  /* ---------- state ---------- */
  let bag = store.get('bag', []);
  let wish = store.get('wish', []);
  let user = store.get('user', null);
  let orders = store.get('orders', []);
  const saveBag = () => { store.set('bag', bag); paintCount(); };
  const saveWish = () => store.set('wish', wish);

  /* ---------- icons ---------- */
  const I = {
    heart: '<svg viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M4.5 20c1.3-3.6 4.2-5.4 7.5-5.4s6.2 1.8 7.5 5.4"/></svg>',
    arrL: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    arrR: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    filter: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>'
  };
  const FH_LOGO = 'img/flowhouse-logo.png';
  const wm = (sub = true) => `<span class="wm"><span class="wm__t">FLWSPORT</span>${sub ? '<span class="wm__by">A label by Flowhouse</span>' : ''}</span>`;
  const tag = (dark) => CONCEPT ? `<span class="concept ${dark ? 'concept--d' : ''}">Concept</span>` : '';
  const im = (src, alt, opts = {}) => `<div class="im">${tag(opts.dark)}<img src="${src}" alt="${alt}" ${opts.eager ? 'fetchpriority="high"' : 'loading="lazy"'} ${opts.pos ? `style="object-position:${opts.pos}"` : ''}></div>`;

  /* ---------- helpers ---------- */
  const fmtDate = (iso, o) => new Date(iso).toLocaleDateString('en-US', o || { month: 'long', day: 'numeric' });
  const stockOf = (p, c, z) => (p.stock[c] || {})[z] || 0;
  const stockColor = (p, c) => FLW.SIZES.reduce((a, z) => a + stockOf(p, c, z), 0);
  const buyLabel = () => isPre() ? 'Preorder' : 'Add to bag';
  const inWish = (id) => wish.includes(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const drop = FLW.DROPS[0];

  function card(p, opts = {}) {
    const c = opts.color && FLW.hasPhoto(p, opts.color) ? opts.color : (opts.color || p.primary);
    const front = FLW.img(p, c), back = c === p.primary ? FLW.img(p, c, 'back') : FLW.img(p, p.primary);
    const t = isPre() ? '<span class="card__tag">Preorder</span>' : '';
    const sizes = FLW.SIZES.map(z => `<button data-quick="${p.id}" data-c="${c}" data-z="${z}" ${stockOf(p, c, z) ? '' : 'disabled'} aria-label="Add size ${z}">${z}</button>`).join('');
    return `<article class="card rv" data-card="${p.id}" data-c="${c}">
      <div class="card__fr"><a class="card__m" href="#/product/${p.id}?c=${c}" aria-label="${p.name} in ${COL[c].name}">
        ${t}${tag()}
        <img class="a" src="${front}" alt="${p.name} in ${COL[c].name}, front" loading="lazy">
        <img class="b" src="${back}" alt="" loading="lazy">
      </a>
      <button class="card__wish ${inWish(p.id) ? 'is-on' : ''}" data-wish="${p.id}" aria-label="Save ${p.name}">${I.heart}</button>
      <div class="card__quick"><p>Quick ${isPre() ? 'preorder' : 'add'} · ${COL[c].name}</p><div class="card__qs">${sizes}</div></div>
      <button class="card__plus" data-sheet="${p.id}" data-c="${c}" aria-label="Quick add ${p.name}">+</button></div>
      <div class="card__i">
        <a class="card__n" href="#/product/${p.id}?c=${c}">${p.name}</a><span class="card__p">${FLW.money(p.price)}</span>
        <span class="card__s">${p.type} · ${COL[c].name}</span>
      </div>
      ${opts.noSw ? '' : `<div class="sw">${FLW.COLOR_ORDER.map(k => `<button data-swc="${k}" class="${k === c ? 'is-on' : ''}" style="background:${COL[k].hex}" aria-label="${COL[k].name}"></button>`).join('')}</div>`}
    </article>`;
  }

  /* ---------- chrome ---------- */
  function annText() {
    if (isPre()) return phase === '2m'
      ? ['Flowhouse member presale is open', `Public presale opens ${fmtDate(D.publicPresale)}`, `Preorders ship the ${D.presaleShips}`]
      : ['The presale is open', `Preorders ship the ${D.presaleShips}`, 'Drop 001: The Uniform'];
    return ['Drop 001: The Uniform', B.tagline, 'Complimentary shipping over $150'];
  }
  let annTimer;
  function chrome() {
    const msgs = annText();
    $('#ann').innerHTML = msgs.map((s, i) => `<span class="${i ? '' : 'is-on'}">${s}</span>`).join('');
    clearInterval(annTimer); let ai = 0;
    annTimer = setInterval(() => { const s = $$('#ann span'); if (!s.length) return; s[ai].classList.remove('is-on'); ai = (ai + 1) % s.length; s[ai].classList.add('is-on'); }, 4200);
    const shopLinks = [['#/shop', 'Shop all'], ['#/shop/tops', 'Tops'], ['#/shop/bottoms', 'Bottoms'], ['#/shop/sets', 'Sets'], ['#/shop/layers', 'Layers']];
    $('#nav').innerHTML = `
      <div class="nav__l">
        <button class="nav__burger" data-mnav aria-label="Menu"><i></i><i></i></button>
        <div class="nav__shop"><a href="#/shop" data-nl="shop">Shop</a>
          <div class="mega">
            <div><h4>Shop</h4><ul>${shopLinks.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
            <div><h4>Shade</h4><ul>${FLW.COLOR_ORDER.map(k => `<li><a href="#/shop?color=${k}">${COL[k].name}</a></li>`).join('')}</ul></div>
            <div><h4>Help</h4><ul><li><a href="#/size-guide">Size guide</a></li><li><a href="#/care">Customer care</a></li><li><a href="#/shipping">Shipping &amp; returns</a></li></ul></div>
            <a class="mega__img" href="#/collections/the-uniform"><img src="img/e/c-hero-tall.jpg" alt="" loading="lazy"><span>Drop 001 · The Uniform</span></a>
            <a class="mega__img" href="#/journal"><img src="img/e/j-ritual.jpg" alt="" loading="lazy"><span>The Journal</span></a>
          </div>
        </div>
        <a href="#/collections" data-nl="collections">Collections</a>
        <a href="#/journal" data-nl="journal">Journal</a>
        <a href="#/about" data-nl="about">About</a>
        ${isPre() ? '<a href="#/presale" data-nl="presale">Presale</a>' : ''}
      </div>
      <a href="#/" aria-label="FLWSPORT home">${wm(false)}</a>
      <div class="nav__r">
        <a class="hide-m" href="#/account" aria-label="Account">Account</a>
        <a href="#/wishlist" aria-label="Wishlist">${I.heart}</a>
        <button data-bag aria-label="Bag">Bag <span class="nav__count" id="bagCount"></span></button>
      </div>`;
    $('#mnav').innerHTML = `
      <div class="mnav__top"><button data-mnav-x class="ey">Close</button>${wm(false)}<button data-bag class="ey">Bag</button></div>
      <ul class="mnav__list">
        <li><button data-sub="s1">Shop <span class="ey-s">+</span></button><ul class="mnav__sub" id="s1">${shopLinks.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></li>
        <li><a href="#/collections">Collections</a></li>
        <li><a href="#/journal">Journal</a></li>
        <li><a href="#/about">About</a></li>
        ${isPre() ? '<li><a href="#/presale">Presale</a></li>' : ''}
      </ul>
      <div class="mnav__foot"><a href="#/account">Account</a><a href="#/wishlist">Wishlist</a><a href="#/size-guide">Size guide</a><a href="#/shipping">Shipping &amp; returns</a><a href="#/care">Customer care</a><a href="${B.igUrl}" target="_blank" rel="noopener">Instagram ↗</a><a href="https://flowhouserb.com" target="_blank" rel="noopener">Flowhouse ↗</a></div>`;
    if (window.FLW_SOON_ONLY) {
      $('#foot').innerHTML = `
      <div class="foot__wm"><span class="t-xxl">FLWSPORT</span><div class="foot__end"><span class="s" style="font-size:clamp(20px,2vw,28px)">${B.endorse}</span><img src="${FH_LOGO}" alt="flowhouse"></div></div>
      <div class="foot__base"><span>© 2027 FLWSPORT · flwsport.com</span><span><a href="${B.igUrl}" target="_blank" rel="noopener">Instagram @${B.ig}</a> · <a href="https://flowhouserb.com" target="_blank" rel="noopener">Flowhouse ↗</a></span></div>`;
      paintCount(); return;
    }
    $('#foot').innerHTML = `
      <div class="foot__top">
        <div><p class="t-m" style="max-width:15em">${B.tagline}</p></div>
        <div><h5>Shop</h5><ul>${shopLinks.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="#/collections">Collections</a></li></ul></div>
        <div><h5>Help</h5><ul><li><a href="#/care">Customer care</a></li><li><a href="#/size-guide">Size guide</a></li><li><a href="#/shipping">Shipping &amp; returns</a></li><li><a href="#/account">Account</a></li></ul></div>
        <div><h5>FLWSPORT</h5><ul><li><a href="#/about">About</a></li><li><a href="#/journal">The Journal</a></li><li><a href="#/brand">Brand guidelines</a></li><li><a href="${B.igUrl}" target="_blank" rel="noopener">Instagram ↗</a></li><li><a href="https://flowhouserb.com" target="_blank" rel="noopener">Flowhouse ↗</a></li></ul></div>
      </div>
      <div class="foot__wm"><span class="t-xxl">FLWSPORT</span><div class="foot__end"><span class="s" style="font-size:clamp(20px,2vw,28px)">${B.endorse}</span><img src="${FH_LOGO}" alt="flowhouse"></div></div>
      <div class="foot__base"><span>© 2027 FLWSPORT · flwsport.com · <a href="${B.igUrl}" target="_blank" rel="noopener">@${B.ig}</a></span><span>Concept preview. Images marked Concept are not final product photography. Example prices. No payments taken.</span></div>`;
    paintCount();
  }
  function paintCount() { const n = bag.reduce((a, l) => a + l.q, 0); const el = $('#bagCount'); if (el) el.textContent = n ? `(${n})` : ''; }

  function signupForm(id, opts = {}) {
    return `<form class="form" data-signup="${id}" novalidate>
      <div class="field"><input type="email" name="email" placeholder="Email address" required aria-label="Email address"><button type="submit">Sign up</button></div>
      ${opts.sms ? `<label class="check"><input type="checkbox" name="sms" data-smscheck> <span>Text me launch alerts too.</span></label><div class="field" data-smsfield hidden><input type="tel" name="phone" placeholder="Mobile number" aria-label="Mobile number"></div>` : ''}
      ${opts.member ? `<label class="check"><input type="checkbox" name="member"> <span>I'm a Flowhouse member. Save me a place in the member presale.</span></label>` : ''}
      <p class="ey-s" style="margin:0;opacity:.6">New drops, presales and the Journal. Unsubscribe anytime.</p>
    </form>`;
  }
  const signBlock = () => `<section class="sign">
      <div class="sign__h rv"><span class="ey mute">Newsletter</span><h2 class="t-xl" style="margin-top:18px">Good things <em>are coming.</em></h2></div>
      <div class="sign__f rv"><p class="lede">Be the first to see new drops, get into the presale and read the Journal. We only write when there's something worth saying.</p>${signupForm('sign', { sms: true })}</div>
    </section>`;

  /* ---------- views ---------- */
  const V = {};

  V.home = () => {
    if (isSoon()) return V.soon();
    const featured = ['sculpt-bra', 'everyday-legging', 'ballet-wrap', 'biker-short', 'backless-tee', 'contour-tank', 'studio-capri', 'classic-capri'].map(FLW.product);
    return `
    <section class="hs" aria-label="Drop 001 campaign">
      <div class="hs__big">${tag()}<img src="img/e/c-sun-close.jpg" alt="A woman in a visor and headphones in a deep side lunge against a white brick wall, wearing the Studio Racerback in Oxblood and the Biker Short in Onyx" fetchpriority="high"></div>
      <div class="hs__small"><img src="img/e/c-sun-full.jpg" alt="The same woman holding a quad stretch, full length"></div>
      <div class="hs__c">
        <h1 class="t-xxl hs__h">Born from movement.<br><em>Designed for living.</em></h1>
        <div class="hs__meta"><span class="ey">Drop 001 · The Uniform</span><a class="btn" href="${isPre() ? '#/presale' : '#/collections/the-uniform'}">${isPre() ? 'Shop the presale' : 'Shop the drop'}</a></div>
      </div>
    </section>

    <section class="intro">
      <span class="ey intro__no rv">Drop 001</span>
      <h2 class="t-xxl intro__h rv">The <em>Uniform.</em></h2>
      <figure class="intro__img1 rv-img" style="margin:0">${im('img/e/c-uniform.jpg', 'A woman crossing a cobbled street at dusk in the Everyday Set in Onyx under a grey wool coat')}</figure>
      <div class="intro__txt rv">
        <p class="lede">${drop.lede}</p>
        <div class="facts">${[['Pieces', '10 styles'], ['Shades', 'Onyx, Bone, Oxblood, Ballet'], ['Run', 'Small first run']].map(([a, b]) => `<div><span class="ey-s mute">${a}</span><b>${b}</b></div>`).join('')}</div>
        <a class="arrow-link" href="#/collections/the-uniform">Discover the drop ${I.arrow}</a>
      </div>
      <figure class="intro__img2 rv-img" style="margin:0">${im('img/e/c-flats.jpg', 'Classic Capri in Ballet with satin ballet flats on marble steps')}</figure>
    </section>

    <section class="sec rule" style="padding-top:clamp(40px,5vw,70px)">
      <div class="sec__h"><h2 class="t-l">The pieces</h2><a class="arrow-link" href="#/shop">Shop all ${I.arrow}</a></div>
      <div class="grid">${featured.map(p => card(p)).join('')}</div>
    </section>

    <section class="bleed">${tag(true)}<img src="img/e/c-duo.jpg" alt="Two women walking arm in arm past a modernist colonnade" loading="lazy" style="object-position:50% 45%">
      <div class="bleed__c"><p class="t-l" style="max-width:12em">Wear it well. <em>Feel it all.</em></p><a class="btn btn--light hide-s" href="#/shop/sets">Shop sets</a></div></section>

    <section class="phil">
      <span class="ey phil__ey" style="opacity:.6">${B.philosophy}</span>
      <h2 class="t-xxl phil__h rv">In pursuit of <em>feeling good.</em></h2>
      <div class="phil__body rv">
        <p class="lede" style="color:rgba(244,242,238,.78)">We don't think of movement as something you fit in. It's how you get to work, how you stretch in the kitchen and how you dance at a wedding. FLWSPORT is made for all of that, so you can wear it from the first coffee to the last train home.</p>
        <a class="arrow-link" href="#/about">Our point of view ${I.arrow}</a>
      </div>
      <div class="phil__lines">${['Form follows feeling.', 'Sport is a state of mind.', 'The everyday uniform.'].map(l => `<p>${l}</p>`).join('')}</div>
    </section>

    <section class="ed">
      <figure class="ed__1 rv-img">${im('img/e/c-hero-tall.jpg', 'A woman in an oversized leather jacket over the Sculpt Bra, lit by flash against concrete', { dark: true })}<figcaption><span>Sculpt Bra · Onyx</span><a href="#/product/sculpt-bra?c=noir">Shop</a></figcaption></figure>
      <figure class="ed__2 rv-img">${im('img/e/c-flash-night.jpg', 'A woman leaning on a car at night under direct flash', { pos: '50% 40%' })}<figcaption><span>Backless Tee · Onyx</span><a href="#/product/backless-tee?c=noir">Shop</a></figcaption></figure>
      <div class="ed__t rv"><p class="t-l">The everyday uniform. <em>For the way you live.</em></p></div>
      <figure class="ed__3 rv-img">${im('img/e/c-arch.jpg', 'A woman on a white modernist wall in the Ballet Wrap in Onyx', { dark: true })}<figcaption><span>Ballet Wrap · Onyx</span><a href="#/product/ballet-wrap?c=noir">Shop</a></figcaption></figure>
      <figure class="ed__4 rv-img">${im('img/e/c-movement.jpg', 'A woman turning in an empty studio', { dark: true })}<figcaption><span>Studio Racerback</span><a href="#/product/studio-racerback">Shop</a></figcaption></figure>
    </section>

    <section class="sec rule" style="padding-top:clamp(40px,5vw,70px)">
      <div class="sec__h"><h2 class="t-l">The <em>Journal</em></h2><a class="arrow-link" href="#/journal">Read more ${I.arrow}</a></div>
      <div class="jgrid">${FLW.JOURNAL.slice(0, 3).map(a => jcard(a)).join('')}</div>
    </section>
    ${signBlock()}`;
  };

  function jcard(a, lead) {
    return `<a class="jcard rv ${lead ? 'jcard--lead' : ''}" href="#/journal/${a.id}">${im(a.img, a.title)}<div style="display:grid;gap:12px"><div class="jcard__m"><span>${a.cat}</span><span>${a.read} min read</span></div><h3>${a.title}</h3><p>${a.dek}</p></div></a>`;
  }

  /* --- shop --- */
  const CATS = { all: 'Shop all', tops: 'Tops', bottoms: 'Bottoms', sets: 'Sets', layers: 'Layers' };
  const CAT_SUB = { all: 'Drop 001 · The Uniform', tops: 'Bras, tanks, tees and wraps', bottoms: 'Leggings, capris and shorts', sets: 'Matched in one shade', layers: 'In development' };
  const chips = (on) => `<nav class="chips">${Object.keys(CATS).map(k => `<a href="#/shop${k === 'all' ? '' : '/' + k}" class="${k === on ? 'is-on' : ''}">${CATS[k]}</a>`).join('')}</nav>`;
  let F = { colors: [], sizes: [], sort: 'featured' };
  V.shop = (cat = 'all', q) => {
    if (isSoon()) return V.soon();
    if (cat === 'sets') return V.sets();
    if (cat === 'layers') return V.layers();
    if (cat === 'bras' || cat === 'new') cat = cat === 'bras' ? 'tops' : 'all';
    if (!CATS[cat]) return V.notfound();
    if (q.get('color')) F.colors = [q.get('color')];
    return `
    <header class="ph"><div><div class="crumbs"><a href="#/">Home</a>/<span>${CATS[cat]}</span></div><h1 class="t-xl">${CATS[cat]}</h1></div><span class="ey mute hide-s">${CAT_SUB[cat]}</span></header>
    <div class="tools">${chips(cat)}
      <div class="tools__r"><span class="hide-m mute" id="count"></span><button data-filters class="show-m">${I.filter} Filter</button>
        <select class="sortsel" id="sort" aria-label="Sort">${[['featured', 'Featured'], ['low', 'Price, low to high'], ['high', 'Price, high to low']].map(([v, l]) => `<option value="${v}" ${F.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    </div>
    <div class="shop" data-cat="${cat}">
      <aside class="filters" id="filters">${filterUI()}</aside>
      <div><div class="grid grid--3" id="grid"></div></div>
    </div>`;
  };
  function filterUI() {
    return `<div class="fgroup"><h6>Shade</h6><div class="fcolors">${FLW.COLOR_ORDER.map(k => `<button data-fc="${k}" class="${F.colors.includes(k) ? 'is-on' : ''}"><span style="background:${COL[k].hex}"></span>${COL[k].name}</button>`).join('')}</div></div>
      <div class="fgroup"><h6>Size</h6><div class="fsizes">${FLW.SIZES.map(z => `<button data-fz="${z}" class="${F.sizes.includes(z) ? 'is-on' : ''}">${z}</button>`).join('')}</div></div>
      <div class="fgroup"><h6>Style</h6><div class="fcolors">${P.map(p => `<a class="mute" style="font-size:13px" href="#/product/${p.id}">${p.type}</a>`).join('')}</div></div>
      <button class="fclear" data-fclear>Clear filters</button>`;
  }
  function paintGrid() {
    const wrap = $('.shop'); if (!wrap) return;
    const cat = wrap.dataset.cat;
    let list = P.filter(p => cat === 'all' || p.cat === cat);
    if (F.sizes.length) list = list.filter(p => (F.colors.length ? F.colors : FLW.COLOR_ORDER).some(c => F.sizes.some(z => stockOf(p, c, z) > 0)));
    const sorters = { featured: (a, b) => a.newRank - b.newRank, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price };
    list.sort(sorters[F.sort] || sorters.featured);
    let cards = [];
    if (F.colors.length) F.colors.forEach(c => list.forEach(p => cards.push(card(p, { color: c }))));
    else list.forEach(p => cards.push(card(p)));
    const n = cards.length;
    if (!F.colors.length && !F.sizes.length && cat === 'all' && F.sort === 'featured' && cards.length > 6) {
      cards.splice(3, 0, `<a class="grid-feature rv" href="#/collections/the-uniform">${tag(true)}<img src="img/e/c-duo.jpg" alt="Two women walking past a colonnade" loading="lazy" style="object-position:50% 45%"><div><span class="ey">Drop 001</span><span class="t-l">The <em>Uniform.</em></span></div></a>`);
    }
    $('#grid').innerHTML = cards.length ? cards.join('') : `<div class="empty" style="grid-column:1/-1"><p class="t-m"><em>Nothing in that combination.</em></p><button class="btn btn--line" data-fclear>Clear filters</button></div>`;
    const ct = $('#count'); if (ct) ct.textContent = `${n} ${n === 1 ? 'piece' : 'pieces'}`;
    observe();
  }

  V.sets = () => `
    <header class="ph"><div><div class="crumbs"><a href="#/">Home</a>/<span>Sets</span></div><h1 class="t-xl">Sets</h1></div><span class="ey mute hide-s">${CAT_SUB.sets}</span></header>
    <div class="tools">${chips('sets')}<span class="ey mute">${FLW.SETS.length} sets</span></div>
    <section class="sec sec--t"><div class="grid grid--3">${FLW.SETS.map(s => {
      const items = s.items.map(FLW.product); const total = items.reduce((a, p) => a + p.price, 0);
      return `<a class="card setcard rv" href="#/set/${s.id}"><div class="card__m">${tag()}<img src="${s.img}" alt="${s.name}" loading="lazy"></div><div class="card__i"><span class="card__n">${s.name}</span><span class="card__p">${FLW.money(total)}</span><span class="card__s">${items.map(p => p.name).join(' + ')}</span></div><div class="sw">${FLW.COLOR_ORDER.map(k => `<span style="background:${COL[k].hex}"></span>`).join('')}</div></a>`;
    }).join('')}</div></section>`;

  V.layers = () => `
    <header class="ph"><div><div class="crumbs"><a href="#/">Home</a>/<span>Layers</span></div><h1 class="t-xl">Layers</h1></div><span class="ey mute hide-s">${CAT_SUB.layers}</span></header>
    <div class="tools">${chips('layers')}<span class="ey mute">Coming later</span></div>
    <section class="lay" style="padding-top:30px">
      <figure class="lay__img rv-img" style="margin:0">${im('img/e/c-layers.jpg', 'A woman putting on an oversized brown leather jacket over the Contour Tank and Biker Short in Onyx')}</figure>
      <div class="lay__c rv">
        <span class="ey mute">Layers</span>
        <h2 class="t-l">In <em>development.</em></h2>
        <p class="lede">Drop 001 was made to go under the things you already own, like an old leather jacket, a borrowed shirt or a long wool coat. Our own layers are in the works now. Sign up and you'll hear about them first.</p>
        ${signupForm('layers')}
        <a class="arrow-link" href="#/journal/the-everyday-uniform">How we layer Drop 001 ${I.arrow}</a>
      </div>
    </section>`;

  V.set = (id, q) => {
    if (isSoon()) return V.soon();
    const s = FLW.SETS.find(x => x.id === id) || FLW.SETS[0];
    const c = COL[q.get('c')] ? q.get('c') : s.color;
    const items = s.items.map(FLW.product);
    const total = items.reduce((a, p) => a + p.price, 0);
    return `
    <header class="ph"><div><div class="crumbs"><a href="#/">Home</a>/<a href="#/shop/sets">Sets</a>/<span>${s.name}</span></div><h1 class="t-xl">${s.name.replace('The ', 'The <em>')}</em></h1></div><span class="ey">${FLW.money(total)} · ${items.length} pieces</span></header>
    <section class="ctl" style="border:0;padding-top:10px">
      <div class="ctl__img">${tag()}<img src="${c === s.color ? s.img : FLW.img(items[0], c)}" alt="${s.name}"></div>
      <div style="display:grid;gap:24px">
        <p class="buy__blurb">${s.line} Pick one shade so it all matches, or mix them.</p>
        <div><div class="buy__label"><span>Shade · ${COL[c].name}</span></div>
        <div class="colorpick">${FLW.COLOR_ORDER.map(k => `<a href="#/set/${s.id}?c=${k}" class="${k === c ? 'is-on' : ''}" aria-label="${COL[k].name}"><i style="background:${COL[k].hex}"></i>${COL[k].name}</a>`).join('')}</div></div>
        <div class="ctl__list" id="setlist">${items.map(p => `
          <div class="ctl__item" data-setitem="${p.id}"><img src="${FLW.img(p, c)}" alt="${p.name}"><div><a class="card__n" href="#/product/${p.id}?c=${c}">${p.name}</a><div class="line__m">${COL[c].name} · ${FLW.money(p.price)}</div></div>
          <select aria-label="Size for ${p.name}"><option value="">Size</option>${FLW.SIZES.map(z => `<option ${stockOf(p, c, z) ? '' : 'disabled'}>${z}</option>`).join('')}</select></div>`).join('')}</div>
        <button class="btn btn--block" data-addset="${s.id}" data-c="${c}">${isPre() ? 'Preorder the set' : 'Add the set to bag'} · ${FLW.money(total)}</button>
        ${isPre() ? `<p class="ey-s mute" style="margin:0">Ships the ${D.presaleShips}</p>` : ''}
      </div>
    </section>`;
  };

  /* --- product page --- */
  V.product = (id, q) => {
    if (isSoon()) return V.soon();
    const p = FLW.product(id); if (!p) return V.notfound();
    const c = COL[q.get('c')] ? q.get('c') : p.primary;
    const hasP = FLW.hasPhoto(p, c);
    const shots = [FLW.img(p, c), ...(c === p.primary ? [FLW.img(p, c, 'back')] : [FLW.img(p, p.primary, 'back')]), 'img/e/c-back.jpg'];
    const look = lookFor(p);
    const fab = FLW.FABRICS[p.fabric];
    const tot = stockColor(p, c);
    return `
    <section class="pdp" data-pdp="${p.id}" data-c="${c}">
      <div class="gal-wrap"><div class="gal" id="gal">${shots.map((s, i) => `<figure data-zoom="${s}">${tag(i === 2)}<img src="${s}" alt="${p.name} ${['front', 'back', 'logo detail'][i]}" ${i ? 'loading="lazy"' : ''}></figure>`).join('')}</div><div class="gal__dots">${shots.map((_, i) => `<i class="${i ? '' : 'is-on'}"></i>`).join('')}</div></div>
      <div class="buy">
        <div class="crumbs" style="margin:0"><a href="#/">Home</a>/<a href="#/shop/${p.cat}">${CATS[p.cat]}</a>/<span>${p.name}</span></div>
        <div class="buy__t"><h1>${p.name}</h1><span class="buy__price">${FLW.money(p.price)}</span></div>
        <p class="buy__blurb">${p.blurb}</p>
        <div><div class="buy__label"><span>Shade · ${COL[c].name}</span>${hasP ? '' : `<span class="mute">Pictured in ${COL[p.primary].name}</span>`}</div>
          <div class="colorpick">${FLW.COLOR_ORDER.map(k => `<a href="#/product/${p.id}?c=${k}" class="${k === c ? 'is-on' : ''}" aria-label="${COL[k].name}"><i style="background:${COL[k].hex}"></i>${COL[k].name}</a>`).join('')}</div></div>
        <div><div class="buy__label"><span>Size</span><button data-sizeguide>Size guide</button></div>
          <div class="sizes">${FLW.SIZES.map(z => { const n = stockOf(p, c, z); return `<button class="size-btn ${n ? '' : 'is-out'}" data-size="${z}" data-n="${n}" ${n ? '' : 'aria-disabled="true" title="Not offered in this size"'}>${z}</button>`; }).join('')}</div>
          <div class="buy__stock" id="stockmsg">${isPre() ? `Small first run · ${tot} made in ${COL[c].name}` : ''}</div></div>
        <div class="buy__row"><button class="btn" id="addbtn" data-add="${p.id}">${memberOK() ? 'Select a size' : 'Member access only'}</button><button class="buy__wish ${inWish(p.id) ? 'is-on' : ''}" data-wish="${p.id}" aria-label="Save to wishlist">${I.heart}</button></div>
        ${isPre() ? `<div class="note"><b>Preorder</b><span>Estimated to ship the ${D.presaleShips}. This is a concept, so no payment is taken.</span>${phase === '2m' ? `<span>Flowhouse members only until ${fmtDate(D.publicPresale)}. ${memberOK() ? 'Member access unlocked.' : '<button class="link" data-gate>Unlock member access</button>'}</span>` : ''}</div>` : ''}
        ${CONCEPT ? `<div class="concept-note"><b>Concept</b><span>These images are concepts based on supplier references. We'll replace them with real product photos once the samples are approved.</span></div>` : ''}
        <div class="acc">
          <details open><summary>Details</summary><div class="acc__b"><ul>${p.details.map(d => `<li>${d}</li>`).join('')}</ul></div></details>
          <details><summary>Fit</summary><div class="acc__b">${p.fit} <button class="link" data-sizeguide>Size guide</button></div></details>
          <details><summary>Fabric &amp; care</summary><div class="acc__b">${fab.comp}. ${fab.feel} We're still confirming the final fabric details with samples.<br><br>Wash cold, inside out, with similar colours. Lay flat to dry. Don't use fabric softener, because it dulls the reflective wordmark.</div></details>
          <details><summary>How to wear it</summary><div class="acc__b">${p.style}</div></details>
          <details><summary>Shipping &amp; returns</summary><div class="acc__b">${isPre() ? `Preorders ship the ${D.presaleShips}. ` : ''}See <a class="link" href="#/shipping">shipping and returns</a>. Our final policy will be confirmed before launch.</div></details>
        </div>
      </div>
    </section>
    <section class="ctl">
      <div class="ctl__img">${tag()}<img src="${look.img}" alt="${look.name}" loading="lazy"></div>
      <div style="display:grid;gap:22px"><span class="ey mute">Complete the set</span><h2 class="t-l">${look.name.replace('The ', 'The <em>')}</em></h2>
        <div class="ctl__list">${look.items.map(x => `
          <div class="ctl__item"><img src="${FLW.img(x, c)}" alt="${x.name}" loading="lazy"><div><a class="card__n" href="#/product/${x.id}?c=${c}">${x.name}</a><div class="line__m">${COL[c].name} · ${FLW.money(x.price)}</div></div>
          <div>${x.id === p.id ? '<span class="ey-s mute">Viewing</span>' : `<button class="btn btn--line" style="height:38px;padding:0 16px" data-sheet="${x.id}" data-c="${c}">${isPre() ? 'Preorder' : 'Add'}</button>`}</div></div>`).join('')}</div>
        <a class="arrow-link" style="justify-self:start" href="#/set/${look.id}?c=${c}">Shop the full set ${I.arrow}</a></div>
    </section>
    <section class="sec sec--t rule"><div class="sec__h"><h2 class="t-m">You may also like</h2><div class="rail-nav"><button data-rail="-1" aria-label="Previous">${I.arrL}</button><button data-rail="1" aria-label="Next">${I.arrR}</button></div></div>
      <div class="rail">${P.filter(x => x.id !== p.id).sort((a, b) => (a.cat === p.cat ? -1 : 1) - (b.cat === p.cat ? -1 : 1)).slice(0, 8).map(x => card(x, { color: c })).join('')}</div></section>`;
  };
  function lookFor(p) {
    const s = FLW.SETS.find(x => x.id === p.set && x.items.includes(p.id)) || FLW.SETS.find(x => x.items.includes(p.id)) || FLW.SETS[0];
    return { ...s, items: s.items.map(FLW.product) };
  }

  /* --- collections --- */
  V.collections = () => `
    <header class="ph"><div><div class="crumbs"><a href="#/">Home</a>/<span>Collections</span></div><h1 class="t-xl">Collections</h1></div><span class="ey mute hide-s">Drops, released in small runs</span></header>
    <section class="drops">${FLW.DROPS.map(d => d.status === 'current' ? `
      <a class="drop rv" href="#/collections/${d.id}"><span class="ey drop__no">Drop ${d.no}</span><div class="drop__img">${tag(true)}<img src="${d.heroTall}" alt="" loading="lazy" style="object-position:50% 30%"></div>
        <div class="drop__c"><h2 class="t-xl">The <em>Uniform.</em></h2><p class="mute" style="margin:0">${d.lede}</p><span class="arrow-link" style="justify-self:start">Discover ${I.arrow}</span></div></a>` : `
      <div class="drop drop--next rv"><span class="ey drop__no">Drop ${d.no}</span><div class="drop__img"><img src="${d.hero}" alt="" loading="lazy"></div>
        <div class="drop__c"><h2 class="t-l">${d.name.replace('development', '<em>development.</em>')}</h2><p class="mute" style="margin:0">${d.lede}</p>${signupForm('drop2')}</div></div>`).join('')}
    </section>`;

  V.drop = () => {
    if (isSoon()) return V.soon();
    const fig = (src, cls, col, cap, link, o = {}) => `<figure class="rv-img ${cls}" style="grid-column:${col};${o.mt ? `margin-top:${o.mt}` : ''}"><div class="im" style="aspect-ratio:${o.ar || '3/4'}">${tag(o.dark)}<img src="${src}" alt="${cap}" loading="lazy" style="object-position:${o.pos || '50% 50%'}"></div><figcaption><span>${cap}</span>${link ? `<a href="${link}">Shop</a>` : ''}</figcaption></figure>`;
    return `
    <section class="bleed" style="height:calc(100svh - var(--nav) - var(--ann))">${tag(true)}<img src="img/e/c-hero-wide.jpg" alt="A woman walking down concrete stairs in a leather jacket over the Sculpt Bra and Everyday Legging" style="object-position:50% 25%">
      <div class="bleed__c"><div><span class="ey">Drop 001 · ${drop.season}</span><h1 class="t-xxl" style="margin-top:14px">The <em>Uniform.</em></h1></div></div></section>
    <section class="ab" style="padding-bottom:0"><div class="ab__h"><p class="t-l">${drop.lede}</p></div></section>
    <section class="look">
      ${fig('img/e/c-hero-tall.jpg', '', '1 / 6', 'Look 01 · Sculpt Bra, Everyday Legging', '#/set/everyday?c=noir', { dark: true })}
      ${fig('img/e/c-uniform.jpg', '', '7 / 13', 'Look 02 · The Everyday Set, Onyx', '#/set/everyday?c=noir', { mt: '16vw' })}
      ${fig('img/e/c-duo.jpg', '', '1 / 13', 'Look 03 · Contour Tank and Biker Short', '#/set/contour', { ar: '16/9', dark: true })}
      ${fig('img/e/c-sun-close.jpg', 'half', '1 / 7', 'Look 04 · Studio Racerback, Oxblood', '#/product/studio-racerback?c=rouge')}
      ${fig('img/e/c-arch.jpg', 'half', '7 / 13', 'Look 05 · Ballet Wrap, Onyx', '#/product/ballet-wrap?c=noir', { dark: true, mt: '8vw' })}
      ${fig('img/e/c-flash-night.jpg', '', '2 / 8', 'Look 06 · Backless Tee, Onyx', '#/product/backless-tee?c=noir', { ar: '4/5' })}
      ${fig('img/e/c-flats.jpg', '', '9 / 13', 'Look 07 · Classic Capri, Ballet', '#/product/classic-capri?c=blush', { mt: '10vw' })}
      ${fig('img/e/c-movement.jpg', 'half', '1 / 6', 'Look 08 · Studio Racerback and Capri', '#/set/ballet', { dark: true })}
      ${fig('img/e/c-layers.jpg', 'half', '7 / 13', 'Look 09 · Contour Tank, Onyx', '#/product/contour-tank?c=noir', { mt: '6vw' })}
    </section>
    ${['tops', 'bottoms'].map(k => `
      <section class="sec sec--t rule"><div class="sec__h"><h2 class="t-l">${CATS[k]}</h2><a class="arrow-link" href="#/shop/${k}">Shop ${CATS[k].toLowerCase()} ${I.arrow}</a></div>
      <div class="grid">${P.filter(p => p.cat === k).map(p => card(p)).join('')}</div></section>`).join('')}
    ${signBlock()}`;
  };

  /* --- about --- */
  V.about = () => `
    <header class="ph ph--img" style="height:86vh"><img src="img/e/c-movement.jpg" alt="A woman turning in an empty studio" style="object-position:50% 30%">${tag(true)}<div><span class="ey">About</span><h1 class="t-xxl" style="margin-top:14px">FLWSPORT</h1></div></header>
    <section class="ab">
      <div class="ab__h rv"><p class="t-l">A fashion label that happens to make activewear. <em>Not the other way round.</em></p></div>
      <div class="ab__p rv">
        <p>FLWSPORT sits where fashion, movement and the rest of your life overlap. We make close, quiet pieces in a few good shades, and we cut them to be worn all day: to class, to lunch, on a plane, and under an old leather jacket on the way home.</p>
        <p>We're inspired by the women who seem to get dressed without trying: '90s minimalism, European editorials, and the kind of off-duty uniform you notice and can't quite explain.</p>
        <p>Our philosophy is simple. <em>Movement as a way of life.</em> We don't see it as a punishment or a performance. It's just part of how you live.</p>
      </div>
    </section>
    <section class="pill3">
      <div class="rv"><span class="ey mute">01</span><h3 class="t-m">Form follows feeling.</h3><p>We start with how a piece feels on, then work back to how it looks. If it doesn't feel good, it doesn't make the drop.</p></div>
      <div class="rv"><span class="ey mute">02</span><h3 class="t-m">The everyday uniform.</h3><p>Fewer pieces, made to match, so getting dressed takes one decision instead of ten.</p></div>
      <div class="rv"><span class="ey mute">03</span><h3 class="t-m">One quiet mark.</h3><p>The only branding on our clothes is a small reflective flowhouse wordmark at the center back. You'll only catch it when the light hits it.</p></div>
    </section>
    <section class="ed" style="padding-top:0">
      <figure class="ed__1 rv-img">${im('img/e/c-back.jpg', 'The reflective flowhouse wordmark at the center back waistband', { dark: true })}<figcaption><span>The mark</span></figcaption></figure>
      <div class="ed__t rv" style="grid-column:7/12"><span class="ey mute">A label by Flowhouse</span><p class="t-m" style="margin-top:14px">FLWSPORT is the retail and lifestyle side of Flowhouse, a movement house that began in Rehoboth Beach. The studio is where we test everything. The clothes are made for everywhere else.</p>
        <div class="eco" style="margin-top:30px">
          <a href="https://flowhouserb.com" target="_blank" rel="noopener"><b>Flowhouse ↗</b><span>Pilates and barre studio</span></a>
          <div><b>FLWSPORT</b><span>Fashion and lifestyle</span></div>
          <div><b>Flowhouse Education</b><span>Instructor training</span></div>
          <div><b>Flowhouse On Demand</b><span>Movement, streamed</span></div>
        </div></div>
    </section>
    ${signBlock()}`;

  /* --- journal --- */
  V.journal = (q) => {
    const cat = q.get('cat');
    const cats = [...new Set(FLW.JOURNAL.map(a => a.cat))];
    const list = cat ? FLW.JOURNAL.filter(a => a.cat === cat) : FLW.JOURNAL;
    return `
    <header class="ph" style="flex-wrap:wrap"><div><div class="crumbs"><a href="#/">Home</a>/<span>Journal</span></div><h1 class="t-xl">The <em>Journal</em></h1></div><p class="mute" style="max-width:26em;margin:0">Notes on movement, fashion, food, rituals, music and travel, and on living a little more on purpose.</p></header>
    <div class="tools"><nav class="jtabs"><a href="#/journal" class="${cat ? '' : 'is-on'}">All</a>${cats.map(c => `<a href="#/journal?cat=${encodeURIComponent(c)}" class="${c === cat ? 'is-on' : ''}">${c}</a>`).join('')}</nav><span class="ey mute hide-s">Issue 01</span></div>
    <section class="sec sec--t"><div class="jgrid">${list.map((a, i) => jcard(a, !cat && i === 0)).join('')}</div></section>
    ${signBlock()}`;
  };
  V.article = (id) => {
    const a = FLW.JOURNAL.find(x => x.id === id); if (!a) return V.notfound();
    const i = FLW.JOURNAL.indexOf(a), next = FLW.JOURNAL[(i + 1) % FLW.JOURNAL.length];
    return `
    <article class="art">
      <header class="art__head"><div class="crumbs" style="margin:0"><a href="#/journal">Journal</a>/<a href="#/journal?cat=${encodeURIComponent(a.cat)}">${a.cat}</a></div><h1 class="t-xl" style="max-width:12em">${a.title}</h1><p class="lede mute" style="text-align:center">${a.dek}</p><span class="ey-s mute">${a.read} min read</span></header>
      <figure class="art__img" style="margin-left:0;margin-right:0">${tag()}<img src="${a.img}" alt="${a.title}"></figure>
      <div class="art__body">${a.body.map(p => `<p>${p}</p>`).join('')}</div>
      <div class="art__foot"><span class="ey mute">Next</span><a class="arrow-link" href="#/journal/${next.id}">${next.title} ${I.arrow}</a></div>
    </article>`;
  };

  /* --- coming soon / launch landing (phase 01, and coming-soon.html) --- */
  V.soon = () => `
    <section class="cs" data-cs>
      <div class="cs__bg"><img src="img/e/c-soon.jpg" alt="A woman in profile caught by a single flash"></div>
      <div class="cs__top"><span>A label by Flowhouse</span><span>Drop 001 · The Uniform</span></div>
      <div class="cs__main">
        <div class="cs__wm"><span class="t-xxl">FLWSPORT</span></div>
        <div class="cs__panel">
          <h1 class="t-l">Good things <em>are coming.</em></h1>
          <p class="lede">${B.tagline} Drop 001: The Uniform arrives in March 2027. Sign up for first access, the presale and a look at the collection before anyone else.</p>
          <div class="count" data-count="${D.launch}"></div>
          <div class="tabs" data-tabs><button class="is-on" data-tab="email">Email</button><button data-tab="sms">Text</button></div>
          <form class="form" data-signup="soon" data-mode="email" novalidate>
            <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
            <div class="field" data-f="email"><input type="email" name="email" placeholder="Email address" aria-label="Email address"><button type="submit">Sign up</button></div>
            <div class="field" data-f="sms" hidden><input type="tel" name="phone" placeholder="Mobile number" aria-label="Mobile number"><button type="submit">Sign up</button></div>
            <label class="check"><input type="checkbox" name="member"> <span>I'm a Flowhouse member. Save me a place in the member presale.</span></label>
            <p class="ey-s" style="margin:0;opacity:.5">Launch news only. Unsubscribe anytime. Msg &amp; data rates may apply.</p>
          </form>
        </div>
      </div>
      <div class="cs__foot"><span>${B.philosophy}</span><span>Launch · ${fmtDate(D.launch, { month: 'long', day: 'numeric', year: 'numeric' })}</span><a href="${B.igUrl}" target="_blank" rel="noopener">@${B.ig}</a><a href="https://flowhouserb.com" target="_blank" rel="noopener">Flowhouse ↗</a></div>
    </section>
    <section class="cs2">
      <div class="cs2__h"><span class="ey mute">Drop 001</span><h2 class="t-xxl" style="margin-top:16px">The <em>Uniform.</em></h2></div>
      <div class="cs2__p"><p class="lede">Ten pieces in Onyx, Bone, Oxblood and Ballet. They're made to wear to class, to dinner and everywhere in between. It's a small first run, and Flowhouse members get the first window.</p></div>
      <div class="teasers">
        <figure>${tag(true)}<img src="img/e/c-back.jpg" alt="The reflective flowhouse wordmark at the center back"><figcaption>The mark</figcaption></figure>
        <figure>${tag()}<img src="img/e/c-flats.jpg" alt="Capri leggings and ballet flats"><figcaption>Ballet</figcaption></figure>
        <figure class="veil"><img src="img/e/c-hero-tall.jpg" alt="Hidden look"><figcaption>Revealed ${fmtDate(D.reveal, { month: 'short', day: 'numeric' })}</figcaption></figure>
        <figure class="veil"><img src="img/e/c-sun-close.jpg" alt="Hidden look"><figcaption>Revealed ${fmtDate(D.reveal, { month: 'short', day: 'numeric' })}</figcaption></figure>
      </div>
      <div class="dates">${[['Coming soon', 'Feb 1'], ['Waitlist', 'Feb 8'], ['Reveal', 'Feb 12'], ['Member presale', 'Feb 19'], ['Public presale', 'Feb 22'], ['Launch', 'Mar 5']].map(([l, d]) => `<div><b>${l}</b><span>${d}</span></div>`).join('')}</div>
    </section>`;

  /* --- presale --- */
  V.presale = () => {
    const now = phase === '2m' ? 1 : phase === '2p' ? 2 : phase === '3' ? 3 : 0;
    return `
    <section class="pre">
      <div class="pre__img">${tag(true)}<img src="img/e/c-hero-tall.jpg" alt="A woman in a leather jacket over the Sculpt Bra"></div>
      <div class="pre__c">
        <span class="ey" style="opacity:.6">${phase === '3' ? 'The presale has closed' : phase === '2m' ? 'Flowhouse member presale' : phase === '2p' ? 'Public presale' : 'Presale'}</span>
        <h1 class="t-xl">The Uniform, <em>first.</em></h1>
        <p class="lede">Preorder Drop 001 before launch day. It's a small first run, so once a size is gone, it's gone until we restock. Preorders ship the ${D.presaleShips}.</p>
        ${phase === '3' ? '' : `<div><span class="ey-s" style="opacity:.6">Launch in</span><div class="count" data-count="${D.launch}" style="margin-top:10px"></div></div>`}
        ${phase === '2m' ? (store.get('member', false) ? `<div class="gate"><span class="ey">Member access unlocked</span><a class="btn btn--light" href="#/shop">Shop the presale</a></div>` : `
          <form class="gate" data-gateform><span class="ey">Flowhouse members</span><p style="margin:0;font-size:13px;opacity:.7">Enter the email on your Flowhouse account or your member code. In this concept, the code is FLOWHOUSE.</p>
          <div class="field"><input name="code" placeholder="Member email or code" aria-label="Member email or code"><button type="submit">Unlock</button></div><span class="ey-s" data-gatemsg></span></form>`)
        : `<a class="btn btn--light" style="justify-self:start" href="#/shop">${phase === '3' ? 'Shop the drop' : 'Shop the presale'}</a>`}
        <div class="timeline">${[['Members', 'Feb 19'], ['Public', 'Feb 22'], ['Launch', 'Mar 5'], ['Ships', 'Mid March']].map(([b, s], i) => `<div class="${i + 1 === now ? 'is-now' : ''}"><b>${b}</b><span>${s}</span></div>`).join('')}</div>
      </div>
    </section>
    <section class="sec sec--t"><div class="sec__h"><h2 class="t-l">Small <em>first run</em></h2></div>
      <div class="grid">${P.map(p => { const left = FLW.COLOR_ORDER.reduce((a, c) => a + stockColor(p, c), 0); return card(p).replace('<div class="sw">', `<div class="ey-s mute">${left} made across four shades</div><div class="sw">`); }).join('')}</div></section>`;
  };

  /* --- bag / checkout / account / wishlist --- */
  V.bag = () => {
    if (!bag.length) return `<section class="sec"><div class="empty"><h1 class="t-l">Your bag <em>is empty.</em></h1><a class="btn" href="#/shop">Shop the drop</a></div></section>`;
    return `<header class="ph"><h1 class="t-xl">Bag</h1><span class="ey">${bag.reduce((a, l) => a + l.q, 0)} pieces</span></header>
      <section class="acct"><div>${bag.map((l, i) => lineHTML(l, i)).join('')}</div><div>${summaryHTML(true)}</div></section>`;
  };
  function lineHTML(l, i) {
    const p = FLW.product(l.id);
    return `<div class="line"><img src="${FLW.img(p, l.c)}" alt="${p.name}"><div><a class="line__n" href="#/product/${p.id}?c=${l.c}">${p.name}</a><div class="line__m">${COL[l.c].name} · ${l.z}</div>${l.pre ? `<span class="line__pre">Preorder · ships mid March</span>` : ''}<div><span class="line__q"><button data-q="${i}" data-d="-1" aria-label="Decrease">−</button><span>${l.q}</span><button data-q="${i}" data-d="1" aria-label="Increase">+</button></span></div><button class="line__x" data-rm="${i}">Remove</button></div><span class="line__p">${FLW.money(p.price * l.q)}</span></div>`;
  }
  const subtotal = () => bag.reduce((a, l) => a + FLW.product(l.id).price * l.q, 0);
  function summaryHTML(full) {
    const s = subtotal(), free = 150, left = Math.max(0, free - s);
    return `<div style="display:grid;gap:12px">
      <div class="ship-bar"><span>${left ? `${FLW.money(left)} away from complimentary shipping` : 'Complimentary shipping'}</span><i><b style="width:${Math.min(100, s / free * 100)}%"></b></i></div>
      <div class="tot"><span>Subtotal</span><span>${FLW.money(s)}</span></div>
      <div class="tot"><span>Shipping</span><span>${left ? 'Calculated at checkout' : 'Complimentary'}</span></div>
      <div class="tot tot--b"><span>Total</span><span>${FLW.money(s)}</span></div>
      <a class="btn btn--block" href="#/checkout">${isPre() ? 'Continue to preorder' : 'Checkout'}</a>
      ${full ? '' : '<a class="link ey" style="justify-self:center" href="#/bag">View bag</a>'}
      <p class="ey-s mute" style="margin:0;text-align:center">Concept preview · no payment is taken</p></div>`;
  }

  V.checkout = () => {
    if (!bag.length) return V.bag();
    const pre = bag.some(l => l.pre);
    return `<header class="ph"><div><div class="crumbs"><a href="#/bag">Bag</a>/<span>Checkout</span></div><h1 class="t-xl">${pre ? 'Preorder' : 'Checkout'}</h1></div><span class="ey mute">Demo checkout · no payment taken</span></header>
    <section class="acct">
      <form class="formgrid" data-checkout style="align-content:start">
        <div class="inp full"><label>Email</label><input name="email" type="email" required value="${user ? esc(user.email) : ''}"></div>
        <div class="full" style="margin-top:12px"><span class="ey-s mute">Delivery</span></div>
        <label class="note full" style="cursor:pointer;grid-template-columns:20px 1fr;align-items:start"><input type="radio" name="del" value="ship" checked style="accent-color:var(--onyx)"> <span><b>Ship to me</b><br>${pre ? `Ships the ${D.presaleShips}.` : '1 to 3 business days. Complimentary over $150.'}</span></label>
        <label class="note full" style="cursor:pointer;grid-template-columns:20px 1fr;align-items:start"><input type="radio" name="del" value="pickup" style="accent-color:var(--onyx)"> <span><b>Collect at Flowhouse</b><br>Rehoboth Beach. ${pre ? 'Ready from launch week.' : 'We text you when it’s ready.'} Free.</span></label>
        <div class="inp"><label>First name</label><input name="first" required value="${user ? esc(user.name.split(' ')[0]) : ''}"></div>
        <div class="inp"><label>Last name</label><input name="last"></div>
        <div class="inp full" data-addr><label>Address</label><input name="addr"></div>
        <div class="inp" data-addr><label>City</label><input name="city"></div>
        <div class="inp" data-addr><label>ZIP</label><input name="zip"></div>
        <div class="inp full"><label>Mobile (order texts)</label><input name="phone" type="tel"></div>
        <div class="note full"><b>Payment</b><span>Payments aren't switched on in this concept. If you place an order, it saves a sample order to your account so you can see how tracking works.</span></div>
        <button class="btn full" type="submit">${pre ? 'Place preorder (demo)' : 'Place order (demo)'}</button>
      </form>
      <div>${bag.map(l => { const p = FLW.product(l.id); return `<div class="line" style="grid-template-columns:64px 1fr auto"><img src="${FLW.img(p, l.c)}" alt="" style="width:64px"><div><span class="line__n">${p.name}</span><div class="line__m">${COL[l.c].name} · ${l.z} · Qty ${l.q}</div>${l.pre ? '<span class="line__pre">Preorder</span>' : ''}</div><span class="line__p">${FLW.money(p.price * l.q)}</span></div>`; }).join('')}
        <div style="margin-top:18px;display:grid;gap:10px"><div class="tot"><span>Subtotal</span><span>${FLW.money(subtotal())}</span></div><div class="tot"><span>Shipping</span><span>${subtotal() >= 150 ? 'Complimentary' : '$8'}</span></div><div class="tot tot--b"><span>Total</span><span>${FLW.money(subtotal() + (subtotal() >= 150 ? 0 : 8))}</span></div></div></div>
    </section>`;
  };

  V.account = () => {
    if (!user) return `<header class="ph"><h1 class="t-xl">Account</h1></header>
      <section class="acct">
        <form class="formgrid" data-login style="align-content:start;grid-template-columns:1fr"><h2 class="t-m">Sign in</h2><div class="inp"><label>Email</label><input name="email" type="email" required></div><div class="inp"><label>Password</label><input name="pw" type="password" required></div><button class="btn" type="submit">Sign in</button><p class="ey-s mute" style="margin:0">Demo account · any email and password works</p></form>
        <form class="formgrid" data-register style="align-content:start;grid-template-columns:1fr"><h2 class="t-m">Create an account</h2><div class="inp"><label>Full name</label><input name="name" required></div><div class="inp"><label>Email</label><input name="email" type="email" required></div><div class="inp"><label>Password</label><input name="pw" type="password" required></div><label class="check" style="opacity:1"><input type="checkbox" name="member"> <span>I'm a Flowhouse member</span></label><button class="btn btn--line" type="submit">Create account</button></form>
      </section>`;
    const steps = ['Placed', 'Packed', 'Shipped', 'Delivered'];
    return `<header class="ph"><div><span class="ey mute">Account</span><h1 class="t-xl" style="margin-top:8px">Hello, <em>${esc(user.name.split(' ')[0])}.</em></h1></div><button class="link ey" data-logout>Sign out</button></header>
      <section class="acct"><div style="display:grid;gap:14px;align-content:start"><h2 class="t-m">Orders</h2>
        ${orders.length ? orders.map(o => `<div class="order"><div style="display:flex;justify-content:space-between;gap:12px"><span class="ey">Order ${o.no}</span><span class="ey mute">${o.date}</span></div>
          <div style="display:flex;gap:6px">${o.lines.map(l => `<img src="${FLW.img(FLW.product(l.id), l.c)}" alt="" style="width:52px;aspect-ratio:3/4;object-fit:cover">`).join('')}</div>
          <span style="font-size:13px">${o.pre ? `Preorder · ships the ${D.presaleShips}` : o.del === 'pickup' ? 'Collect at Flowhouse, Rehoboth Beach' : 'Shipping'} · ${FLW.money(o.total)}</span>
          <div class="track">${(o.del === 'pickup' ? ['Placed', 'Preparing', 'Ready', 'Collected'] : steps).map((s, i) => `<div class="${i <= o.step ? 'is-done' : ''}"><i></i>${s}</div>`).join('')}</div></div>`).join('')
        : `<div class="order"><span class="t-m"><em>No orders yet.</em></span><a class="link ey" href="#/shop" style="justify-self:start">Start shopping</a></div>`}</div>
        <div style="display:grid;gap:18px;align-content:start"><h2 class="t-m">Details</h2><div class="order"><span>${esc(user.name)}</span><span class="mute">${esc(user.email)}</span><span class="ey-s">${user.member ? 'Flowhouse member · first presale window' : 'FLWSPORT account'}</span></div>
        <h2 class="t-m" style="margin-top:10px">Saved</h2><a class="link ey" href="#/wishlist" style="justify-self:start">${wish.length} pieces in your wishlist</a>
        <h2 class="t-m" style="margin-top:10px">Messages</h2><label class="check" style="opacity:1"><input type="checkbox" checked> Email: drops, presales, the Journal</label><label class="check" style="opacity:1"><input type="checkbox"> Text: launch alerts</label></div></section>`;
  };

  V.wishlist = () => `<header class="ph"><h1 class="t-xl">Wishlist</h1><span class="ey">${wish.length} saved</span></header>
    <section class="sec sec--t">${wish.length ? `<div class="grid">${wish.map(id => FLW.product(id)).filter(Boolean).map(p => card(p)).join('')}</div>` : `<div class="empty"><p class="t-m"><em>Nothing saved yet.</em></p><a class="btn" href="#/shop">Shop the drop</a></div>`}</section>`;

  /* --- help pages --- */
  const infoNav = (on) => `<nav class="page__side">${[['care', 'Customer care'], ['size-guide', 'Size guide'], ['shipping', 'Shipping & returns']].map(([k, l]) => `<a href="#/${k}" class="${k === on ? 'is-on' : ''}">${l}</a>`).join('')}</nav>`;
  function sizeTable(unit = 'in') {
    const cv = (r) => unit === 'in' ? r : r.split('–').map(x => Math.round(parseFloat(x) * 2.54)).join('–');
    return `<table class="sg"><thead><tr><th>Size</th><th>US</th><th>Bust</th><th>Waist</th><th>Hip</th></tr></thead><tbody>${FLW.SIZE_CHART.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${cv(r[2])}</td><td>${cv(r[3])}</td><td>${cv(r[4])}</td></tr>`).join('')}</tbody></table>`;
  }
  V.sizeguide = () => `<header class="ph"><h1 class="t-xl">Size guide</h1></header><section class="page">${infoNav('size-guide')}<div class="page__body">
    <span class="draft">Provisional · final charts follow sample fittings</span>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px"><h3 style="margin:0">Body measurements</h3><span class="unit" data-unit><button class="is-on" data-u="in">IN</button><button data-u="cm">CM</button></span></div>
    <div id="sgtable">${sizeTable()}</div>
    <h3>How to measure</h3><p><b>Bust:</b> around the fullest part of your chest. <b>Waist:</b> around your natural waist, at the narrowest point. <b>Hip:</b> around the fullest part of your hips, with your feet together.</p>
    <h3>Size range</h3><p>Every style comes in XS to XL, except the Sculpt Bra (S to XL) and the Backless Tee (XS to L).</p>
    <h3>Between sizes?</h3><p>Write to us through <a class="link" href="#/care">customer care</a> and we'll help you choose.</p></div></section>`;
  V.shipping = () => `<header class="ph"><h1 class="t-xl">Shipping <em>&amp; returns</em></h1></header><section class="page">${infoNav('shipping')}<div class="page__body">
    <span class="draft">Draft policy · to be confirmed before launch</span>
    <h3>Shipping</h3><p>Standard US shipping is $8, or free on orders over $150. Orders ship within 1 to 3 business days.</p>
    <h3>Preorders</h3><p>Presale orders are estimated to ship the ${D.presaleShips}. If you order preorder and in-stock pieces together, they ship together.</p>
    <h3>Collect at Flowhouse</h3><p>Choose collection at Flowhouse in Rehoboth Beach at checkout. It's free, and we'll text you when your order is ready.</p>
    <h3>Returns</h3><p>You can return or exchange unworn pieces with their tags on within 30 days.</p>
    <h3>International</h3><p>We ship within the US at launch.</p></div></section>`;
  V.care = () => `<header class="ph"><h1 class="t-xl">Customer <em>care</em></h1></header><section class="page">${infoNav('care')}<div class="page__body" style="max-width:820px">
    <div class="care-grid"><a href="#/size-guide"><span class="ey">Size guide</span><span class="mute">Measurements and fit</span></a><a href="#/shipping"><span class="ey">Shipping &amp; returns</span><span class="mute">Delivery, returns and exchanges</span></a><a href="#contact" data-jump="contact"><span class="ey">Write to us</span><span class="mute">Orders, sizing, press</span></a></div>
    <h3 style="margin-top:0">Questions</h3>
    <div class="acc">${FLW.FAQ.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${q}</summary><div class="acc__b">${a}</div></details>`).join('')}</div>
    <h3 id="contact" style="margin-top:44px">Write to us</h3><p>Questions about sizing, an order or the presale? Send us a note.</p>
    <form class="formgrid" data-contact style="margin-top:12px"><div class="inp"><label>Name</label><input name="name" required></div><div class="inp"><label>Email</label><input name="email" type="email" required></div>
      <div class="inp full"><label>Topic</label><select name="topic"><option>Sizing &amp; fit</option><option>An order</option><option>Presale</option><option>Returns</option><option>Press &amp; wholesale</option><option>Something else</option></select></div>
      <div class="inp full"><label>Order number (optional)</label><input name="order"></div><div class="inp full"><label>Message</label><textarea name="msg" required></textarea></div><button class="btn" type="submit">Send</button></form></div></section>`;

  /* --- brand guidelines --- */
  V.brand = () => {
    const sw = [['Onyx', '#151515', 'var(--onyx)', 'var(--bone)', 'Type, UI, footer'], ['Bone', '#F4F2EE', 'var(--bone)', 'var(--onyx)', 'Page ground'], ['Chrome', '#C5C7CA', 'var(--chrome)', 'var(--onyx)', 'Details, rules'], ['Optic White', '#FFFFFF', 'var(--white)', 'var(--onyx)', 'Cards, packaging'], ['Oxblood', '#941F2C', 'var(--oxblood)', 'var(--bone)', 'Collection accent'], ['Ballet', '#E5B8C1', 'var(--ballet)', 'var(--onyx)', 'Collection accent']];
    const sec = (n, t, body, dark) => `<section class="bk-sec ${dark ? 'bk-dark' : ''}"><div class="bk-ey"><span class="ey" style="opacity:.6">${n}</span><h2 class="t-m" style="margin-top:10px">${t}</h2></div><div class="bk-main">${body}</div></section>`;
    return `
    <header class="ph" style="padding-bottom:var(--sec)"><div><div class="crumbs"><a href="#/">Home</a>/<span>Brand guidelines</span></div><h1 class="t-xxl">Brand <em>system.</em></h1></div><span class="ey mute hide-s">FLWSPORT · v1 · Internal</span></header>
    ${sec('01', 'Position', `<p class="t-l">A fashion label that happens to make activewear.</p>
      <div class="bk-two"><div><span class="ey mute">We are</span><ul class="bk-list" style="margin-top:12px">${['Cool-girl, chic, understated', 'Edgy, sensual, editorial', 'Holistic without saying so', 'Fashion first, made for movement'].map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div><span class="ey mute">References</span><ul class="bk-list" style="margin-top:12px">${['Carolyn Bessette-Kennedy’s minimalism', 'Off-duty pop-star dressing', '’90s minimalist campaigns', 'European fashion editorials', 'Independent sportswear labels'].map(x => `<li>${x}</li>`).join('')}</ul></div></div>`)}
    ${sec('02', 'Wordmark', `<div class="bk-wm"><div style="background:var(--onyx);color:var(--bone)"><span class="t-xl">FLWSPORT</span><small>Primary · Bone on Onyx</small></div><div style="background:var(--white)">${wm()}<small>Endorsed lockup</small></div></div>
      <div class="bk-two"><p>One word, all caps, with tight tracking. The master artwork is in img/brand (Bone and Onyx SVGs): a grotesk at semibold weight with -4.6% tracking. For print, set it in Neue Haas Grotesk Display Medium. On the web, Switzer 600 stands in until that font is licensed. Leave clear space equal to the height of the F on every side, and don't set it smaller than 14px on screen or 18mm in print.</p><p>Don't stretch it, outline it, put it on busy photography, add a tagline inside the lockup, or split it into FLW SPORT. Use the endorsed line "A label by Flowhouse" under the wordmark only on packaging, swing tags and the footer.</p></div>`)}
    ${sec('03', 'Architecture', `<div class="bk-two"><div><span class="ey mute">FLWSPORT wordmark</span><p>Use it on the website, social, packaging, campaigns, swing tags and email. It's the label.</p></div><div><span class="ey mute">Flowhouse logo, reflective silver</span><p>This is the only mark on the garment: a 25mm reflective silver heat transfer at the center back, or at the center back waistband on bottoms. Never put it on the front.</p></div></div>
      <p class="mute">Keep the link to Flowhouse quiet. Use the line "A label by Flowhouse." in the footer, on packaging and in the About page, and no studio class language in shop copy.</p>`)}
    ${sec('04', 'Colour', `<div class="bk-sw">${sw.map(([n, h, bg, fg, u]) => `<div style="background:${bg};color:${fg};box-shadow:inset 0 0 0 1px var(--line)"><b>${n}</b><span>${h}</span><span style="opacity:.65">${u}</span></div>`).join('')}</div>
      <p>The website stays neutral, roughly 70% Bone, 20% Onyx and 10% white and chrome. Let the photography and the product bring the colour. Use Oxblood and Ballet only for product, campaign and drop moments, never for buttons or UI. Garment shades are Onyx, Bone, Oxblood and Ballet. The Oxblood dye still needs approval.</p>`)}
    ${sec('05', 'Typography', `<div class="bk-type">
      <div><span class="ey mute">Display · Switzer 500</span><span class="t-xl">Form follows feeling.</span></div>
      <div><span class="ey mute">Accent · Instrument Serif Italic</span><span class="t-xl"><em>feeling good.</em></span></div>
      <div><span class="ey mute">Body · Switzer 400 · 14–18px</span><span class="lede">Clean Swiss sans for everything you read. Use the italic serif for one or two words per headline, never for full sentences.</span></div>
      <div><span class="ey mute">Labels · 11px caps · +13%</span><span class="ey">Drop 001 · The Uniform</span></div></div>
      <p class="mute">Headlines are big, with tight negative tracking. Put no more than one italic accent in a headline. Body text is never smaller than 13px, and labels are never smaller than 10px.</p>`)}
    ${sec('06', 'Voice', `<div class="bk-two"><div><span class="ey mute">Tagline</span><p class="t-m" style="margin-top:8px">${B.tagline}</p><span class="ey mute" style="display:block;margin-top:24px">Philosophy</span><p class="t-m" style="margin-top:8px">${B.philosophy}</p></div><div><span class="ey mute">Lines</span><ul class="bk-list" style="margin-top:12px">${B.lines.map(l => `<li>${l}</li>`).join('')}</ul></div></div>
      <div class="bk-do"><div><span class="ey">Sounds like</span><p>Intelligent, confident and understated, and sometimes a little playful. Short sentences. It speaks to one woman, not to "our community". It notices small things, like the walk home, cold coffee or the light.</p><p class="mute">"A legging that can go to dinner."<br>"Fewer things, worn well."</p></div>
      <div><span class="ey">Never</span><p>No exclamation marks, and no motivational clichés like "crush it", "no excuses" or "best self". Skip wellness buzzwords such as "glow up", "detox" and "clean", and don't hype up claims or shame bodies.</p><p class="mute">Don't write "Unleash your inner athlete!" or "Elevate your workout!"</p></div></div>`)}
    ${sec('07', 'Photography', `<div class="bk-ph">${[['img/e/c-hero-tall.jpg', 'Direct flash'], ['img/e/c-arch.jpg', 'Architecture'], ['img/e/c-flats.jpg', 'Garment detail'], ['img/e/c-sun-close.jpg', 'Candid movement']].map(([s, c]) => `<figure>${tag(true)}<img src="${s}" alt="${c}" loading="lazy"><figcaption>${c}</figcaption></figure>`).join('')}</div>
      <div class="bk-two"><ul class="bk-list">${['Analog film grain. Black and white is welcome.', 'Direct flash, hard sun, real shadows', 'Concrete, colonnades, plaster walls, empty streets', 'Unexpected crops. Cut the frame.', 'Style it with leather jackets, vintage sneakers, ballet flats, sunglasses, a wool coat'].map(x => `<li>${x}</li>`).join('')}</ul>
      <ul class="bk-list">${['No gyms, mirrors or yoga mats on the beach', 'No posed "wellness" smiles or green smoothies', 'Models are individuals. Don\'t make them all match.', 'Only use concept images with a Concept label', 'Product pages show approved samples only'].map(x => `<li class="mute">${x}</li>`).join('')}</ul></div>`)}
    ${sec('08', 'Layout', `<div class="bk-two"><ul class="bk-list">${['12-column grid. Keep the gutter equal to the page margin.', 'Use asymmetry: offset images by a few columns and stagger the heights', 'One big idea per screen. Leave the rest empty.', 'Use thin 1px rules instead of boxes', 'Buttons are rectangles with square corners and 11px caps'].map(x => `<li>${x}</li>`).join('')}</ul>
      <div style="display:grid;gap:12px;align-content:start"><a class="btn" href="#/shop">Primary button</a><a class="btn btn--line" href="#/shop">Secondary button</a><a class="arrow-link" href="#/shop" style="justify-self:start">Text link ${I.arrow}</a></div></div>`)}
    ${sec('09', 'Packaging', `<div class="bk-pack">
      <div style="background:var(--stone)"><div class="mailer"><span class="t-l">FLWSPORT</span><span>A label by Flowhouse</span></div></div>
      <div style="background:var(--stone)"><div class="tag"><span class="ey-s">FLWSPORT</span><span style="align-self:center;font-family:var(--serif);font-style:italic;font-size:20px;line-height:1.05">Wear it well. Feel it all.</span><span class="ey-s" style="opacity:.6">Drop 001</span></div></div>
      <div style="background:var(--onyx)"><div class="card-note"><span class="ey-s">FLWSPORT</span><span style="font-size:15px;line-height:1.35">In pursuit of feeling good.<br><span class="mute" style="font-size:12px">Thank you for being here early. Wash cold, inside out, and lay flat to dry.</span></span><span class="ey-s mute">A label by Flowhouse</span></div></div></div>
      <p>Mailers are matte Onyx with the wordmark in Bone. Use Optic White tissue sealed with a small Onyx sticker. Swing tags are white card with the wordmark, a secondary line and the drop number. Keep the reflective silver for the garment only.</p>`)}
    ${sec('10', 'Social', `<div class="bk-social"><div style="display:grid;gap:14px;justify-items:start"><div class="avatar"><span style="font-weight:500;letter-spacing:-.04em;font-size:22px">FLWSPORT</span></div><div style="font-size:13px;line-height:1.6"><b>${B.ig}</b><br>FLWSPORT<br>in pursuit of feeling good.<br>a label by flowhouse.<br><span class="mute">flwsport.com</span></div></div>
      <div class="ig">${['img/e/c-hero-tall.jpg', null, 'img/e/c-flats.jpg', 'img/e/c-arch.jpg', 'img/e/c-sun-close.jpg', null, 'img/e/c-back.jpg', 'img/e/j-ritual.jpg', 'img/e/c-movement.jpg'].map((s, i) => s ? `<div><img src="${s}" alt="" loading="lazy"></div>` : `<div style="background:${i === 1 ? 'var(--onyx)' : 'var(--bone)'};color:${i === 1 ? 'var(--bone)' : 'var(--onyx)'};padding:14px;text-align:center"><span style="font-size:15px;font-weight:500;letter-spacing:-.02em;line-height:1.1">${i === 1 ? 'In pursuit of <em>feeling good.</em>' : 'Form follows <em>feeling.</em>'}</span></div>`).join('')}</div></div>
      <ul class="bk-list"><li>The avatar is the wordmark in Bone on Onyx.</li><li>Run the grid in sets of three: campaign, detail, then a type tile or a moment from life.</li><li>Captions should be one line, in lower case, with no emoji or hashtags in the copy.</li><li>Handle: <a class="link" href="${B.igUrl}" target="_blank" rel="noopener">@${B.ig}</a>. Bio, in lower case: FLWSPORT / in pursuit of feeling good. / a label by flowhouse. / flwsport.com</li></ul>`)}
    ${sec('11', 'Email', `<div class="bk-two"><div class="order" style="background:var(--white)"><span class="ey-s mute">Subject</span><span>Good things are coming.</span><span class="ey-s mute" style="margin-top:8px">Preheader</span><span>Drop 001: The Uniform. First look inside.</span><span class="ey-s mute" style="margin-top:8px">Structure</span><span>Wordmark → one campaign image → one headline → one or two sentences → one button → footer with "A label by Flowhouse."</span></div>
      <ul class="bk-list"><li>Send one idea per email.</li><li>Use the same palette and type as the site, with a Bone background.</li><li>Sign-offs stay simple. Never write "Hey babe!"</li><li>Send presale emails to Flowhouse members first.</li></ul></div>`)}`;
  };

  V.notfound = () => `<section class="sec"><div class="empty"><h1 class="t-l">Not <em>here.</em></h1><a class="btn" href="#/shop">Shop the drop</a></div></section>`;

  /* ---------- router ---------- */
  function parse() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    return { parts: path.split('/').filter(Boolean), q: new URLSearchParams(qs || '') };
  }
  function route() {
    const { parts, q } = parse();
    let [a, b] = parts;
    if (a === 'contact' || a === 'faq') a = 'care';
    if (a === 'lookbook' || a === 'collection') { a = 'collections'; b = 'the-uniform'; }
    if (a === 'early-access') { a = 'home'; }
    let html, key = a || 'home';
    const soonAllowed = ['about', 'care', 'shipping', 'size-guide', 'presale', 'journal', 'brand'];
    if (isSoon() && a && !soonAllowed.includes(a)) key = 'soon';
    if (window.FLW_SOON_ONLY) key = 'soon';
    if (key !== 'shop' && key !== 'product') F = { colors: [], sizes: [], sort: F.sort };
    switch (key) {
      case 'home': html = V.home(); break;
      case 'soon': html = V.soon(); break;
      case 'shop': F.colors = q.get('color') ? [q.get('color')] : (b ? [] : F.colors); html = V.shop(b || 'all', q); break;
      case 'set': html = V.set(b, q); break;
      case 'product': html = V.product(b, q); break;
      case 'collections': html = b ? V.drop(b) : V.collections(); break;
      case 'about': html = V.about(); break;
      case 'journal': html = b ? V.article(b) : V.journal(q); break;
      case 'presale': html = V.presale(); break;
      case 'bag': html = V.bag(); break;
      case 'checkout': html = V.checkout(); break;
      case 'account': html = V.account(); break;
      case 'wishlist': html = V.wishlist(); break;
      case 'size-guide': html = V.sizeguide(); break;
      case 'shipping': html = V.shipping(); break;
      case 'care': html = V.care(); break;
      case 'brand': html = V.brand(); break;
      default: html = V.notfound();
    }
    const soonView = html.includes('data-cs');
    document.body.classList.toggle('is-soon', soonView);
    $('#ann').hidden = soonView; $('#nav').hidden = soonView;
    $('#main').innerHTML = html;
    const navKey = key === 'set' ? 'shop' : key;
    $$('#nav [data-nl]').forEach(x => x.classList.toggle('is-on', x.dataset.nl === navKey));
    closeAll();
    window.scrollTo(0, 0);
    if (key === 'shop' && $('.shop')) paintGrid();
    afterRender();
  }

  /* ---------- after render ---------- */
  let io;
  function observe() {
    if (!('IntersectionObserver' in window)) { $$('.rv,.rv-img').forEach(e => e.classList.add('in')); return; }
    io = io || new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    $$('.rv:not(.in),.rv-img:not(.in)').forEach(e => io.observe(e));
  }
  let timer;
  function counters() {
    clearInterval(timer);
    const els = $$('[data-count]'); if (!els.length) return;
    const tick = () => els.forEach(el => {
      const t = new Date(el.dataset.count) - new Date();
      const v = Math.max(0, t), d = Math.floor(v / 864e5), h = Math.floor(v / 36e5) % 24, m = Math.floor(v / 6e4) % 60, s = Math.floor(v / 1e3) % 60;
      el.innerHTML = [[d, 'Days'], [h, 'Hrs'], [m, 'Min'], [s, 'Sec']].map(([n, l]) => `<div><b>${String(n).padStart(2, '0')}</b><span>${l}</span></div>`).join('');
    });
    tick(); timer = setInterval(tick, 1000);
  }
  function afterRender() {
    observe(); counters();
    const gal = $('#gal');
    if (gal) gal.addEventListener('scroll', () => { const i = Math.round(gal.scrollLeft / gal.clientWidth); $$('.gal__dots i').forEach((d, k) => d.classList.toggle('is-on', k === i)); }, { passive: true });
  }

  /* ---------- overlays ---------- */
  const scrim = $('#scrim');
  function openDrawer(html, side) {
    const d = $('#drawer'); d.className = 'drawer' + (side === 'l' ? ' drawer--l' : ''); d.innerHTML = html;
    requestAnimationFrame(() => { d.classList.add('is-on'); scrim.classList.add('is-on'); });
  }
  function closeAll() {
    ['#drawer', '#modal', '#sheet'].forEach(s => $(s) && $(s).classList.remove('is-on'));
    scrim.classList.remove('is-on'); $('#mnav').classList.remove('is-open'); $('#zoom').classList.remove('is-on');
    document.body.style.overflow = '';
  }
  function bagDrawer() {
    const ups = P.filter(p => !bag.some(l => l.id === p.id)).slice(0, 6);
    const c = bag.length ? bag[bag.length - 1].c : 'noir';
    openDrawer(`<div class="drawer__h"><span>Bag (${bag.reduce((a, l) => a + l.q, 0)})</span><button data-close>Close</button></div>
      <div class="drawer__b">${bag.length ? bag.map((l, i) => lineHTML(l, i)).join('') : `<div class="empty"><p class="t-m"><em>Your bag is empty.</em></p><a class="btn" href="#/shop">Shop the drop</a></div>`}
        ${bag.length ? `<div class="upsell"><span class="ey-s mute">Complete the set in ${COL[c].name}</span><div class="upsell__row">${ups.map(p => `<div class="card" style="gap:6px"><a class="card__m" href="#/product/${p.id}?c=${c}"><img src="${FLW.img(p, c)}" alt="${p.name}" loading="lazy"></a><div class="card__i"><span class="card__n">${p.name}</span><span class="card__p">${FLW.money(p.price)}</span></div><button class="link ey-s" style="justify-self:start" data-sheet="${p.id}" data-c="${c}">+ Add</button></div>`).join('')}</div></div>` : ''}</div>
      ${bag.length ? `<div class="drawer__f">${summaryHTML(false)}</div>` : ''}`);
  }
  function toast(msg) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('is-on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('is-on'), 2400); }
  function modal(html, one) { const m = $('#modal'); m.innerHTML = `<div class="modal__box ${one ? 'modal__box--one' : ''}"><button class="modal__x" data-close>Close</button>${html}</div>`; requestAnimationFrame(() => { m.classList.add('is-on'); scrim.classList.add('is-on'); }); }
  function sizeGuideModal() { modal(`<div style="display:grid;gap:18px"><div style="display:flex;justify-content:space-between;align-items:center;padding-right:60px"><h2 class="t-l" style="font-size:34px">Size guide</h2><span class="unit" data-unit><button class="is-on" data-u="in">IN</button><button data-u="cm">CM</button></span></div><span class="draft">Provisional</span><div id="sgtable">${sizeTable()}</div><p class="mute" style="margin:0;font-size:13px">Final charts follow sample fittings. <a class="link" href="#/size-guide">Full guide</a></p></div>`, true); }
  function gateModal() {
    modal(`<div class="modal__img"><img src="img/e/c-arch.jpg" alt=""></div><div class="modal__c"><span class="ey mute">Member presale</span><h2 class="t-l" style="font-size:38px">Flowhouse <em>members first.</em></h2><p class="mute" style="margin:0;font-size:13px">Enter the email on your Flowhouse account or your member code. In this concept, the code is FLOWHOUSE.</p><form class="form" data-gateform><div class="field"><input name="code" placeholder="Member email or code" aria-label="Member email or code"><button type="submit">Unlock</button></div><span class="ey-s" data-gatemsg style="color:var(--oxblood)"></span></form><p class="ey-s mute" style="margin:0">Public presale opens ${fmtDate(D.publicPresale)}.</p></div>`);
  }
  function sheet(id, c) {
    const p = FLW.product(id); const sh = $('#sheet');
    const sizes = FLW.SIZES.map(z => `<button class="size-btn ${stockOf(p, c, z) ? '' : 'is-out'}" data-quick="${p.id}" data-c="${c}" data-z="${z}" ${stockOf(p, c, z) ? '' : 'disabled'}>${z}</button>`).join('');
    if (innerWidth > 860) {
      modal(`<div class="modal__img"><img src="${FLW.img(p, c)}" alt="${p.name}"></div><div class="modal__c"><span class="ey-s mute">${isPre() ? 'Quick preorder' : 'Quick add'}</span><div class="buy__t"><h1 class="t-m">${p.name}</h1><span>${FLW.money(p.price)}</span></div><span class="ey">${COL[c].name}</span><div class="sizes">${sizes}</div><a class="link ey" href="#/product/${p.id}?c=${c}">View full details</a></div>`);
      return;
    }
    sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><span class="ey">${p.name} · ${COL[c].name}</span><button class="ey" data-close>Close</button></div><div style="display:grid;grid-template-columns:70px 1fr;gap:14px;align-items:center"><img src="${FLW.img(p, c)}" alt="" style="width:70px;aspect-ratio:3/4;object-fit:cover"><div><span class="card__p">${FLW.money(p.price)}</span><p class="mute" style="margin:4px 0 0;font-size:13px">Choose a size to ${isPre() ? 'preorder' : 'add'}</p></div></div><div class="sizes">${sizes}</div>`;
    requestAnimationFrame(() => { sh.classList.add('is-on'); scrim.classList.add('is-on'); });
  }
  function addToBag(id, c, z, quiet) {
    if (!memberOK()) { gateModal(); return false; }
    const ex = bag.find(l => l.id === id && l.c === c && l.z === z);
    if (ex) ex.q++; else bag.push({ id, c, z, q: 1, pre: isPre() });
    saveBag();
    if (!quiet) { closeAll(); bagDrawer(); }
    return true;
  }

  /* ---------- phase switcher (concept tool) ---------- */
  function phaseUI() {
    const el = $('#phase');
    if (window.FLW_SOON_ONLY) { el.remove(); return; }
    el.innerHTML = `<div class="phase__panel"><p>Concept tool. Preview each launch phase. Set the default in <code>js/config.js</code>.</p>${Object.entries(PHASES).map(([k, v]) => `<button data-phase="${k}" class="${k === phase ? 'is-on' : ''}"><span>${v.n}</span><span>${v.t}</span><small>${v.d}</small></button>`).join('')}<a href="coming-soon.html" target="_blank" rel="noopener"><span>↗</span><span>Standalone launch page</span></a><a href="#/brand"><span>→</span><span>Brand guidelines</span></a></div><button class="phase__btn" data-phasebtn><i></i>Phase ${PHASES[phase].n} · ${PHASES[phase].t}</button>`;
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a, figure[data-zoom]'); if (!t) { if (!e.target.closest('.phase')) $('#phase') && $('#phase').classList.remove('is-open'); return; }
    const ds = t.dataset;
    if (!t.closest('.phase') && $('#phase')) $('#phase').classList.remove('is-open');
    if ('phasebtn' in ds) { $('#phase').classList.toggle('is-open'); return; }
    if (ds.phase) { phase = ds.phase; store.set('phase', phase); chrome(); phaseUI(); route(); toast('Previewing phase ' + PHASES[phase].n); return; }
    if ('bag' in ds) { e.preventDefault(); closeAll(); bagDrawer(); return; }
    if ('close' in ds) { closeAll(); return; }
    if ('mnav' in ds) { $('#mnav').classList.add('is-open'); document.body.style.overflow = 'hidden'; return; }
    if ('mnavX' in ds) { closeAll(); return; }
    if (ds.jump) { e.preventDefault(); const el = document.getElementById(ds.jump); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (ds.sub) { $('#' + ds.sub).classList.toggle('is-open'); return; }
    if (ds.wish) { e.preventDefault(); const id = ds.wish; wish = inWish(id) ? wish.filter(x => x !== id) : [...wish, id]; saveWish(); $$(`[data-wish="${id}"]`).forEach(b => b.classList.toggle('is-on', inWish(id))); toast(inWish(id) ? 'Saved to wishlist' : 'Removed from wishlist'); return; }
    if (ds.swc) { e.preventDefault(); const cd = t.closest('[data-card]'); const p = FLW.product(cd.dataset.card); cd.outerHTML = card(p, { color: ds.swc }); observe(); $$('.card').forEach(x => x.classList.add('in')); return; }
    if (ds.quick) { e.preventDefault(); if (addToBag(ds.quick, ds.c, ds.z)) toast(`${FLW.product(ds.quick).name} · ${ds.z} ${isPre() ? 'preordered' : 'added'}`); return; }
    if (ds.sheet) { e.preventDefault(); if (!memberOK()) { gateModal(); return; } sheet(ds.sheet, ds.c); return; }
    if (ds.rail) { const r = t.closest('section').querySelector('.rail'); r.scrollBy({ left: r.clientWidth * 0.75 * +ds.rail, behavior: 'smooth' }); return; }
    if (ds.size) { if (ds.n === '0') { toast('Not offered in this size'); return; } $$('.size-btn[data-size]').forEach(b => b.classList.toggle('is-on', b === t)); const n = +ds.n; const btn = $('#addbtn'); btn.textContent = memberOK() ? buyLabel() : 'Member access only'; btn.dataset.z = ds.size; $('#stockmsg').textContent = n <= 5 ? `Only ${n} made in ${ds.size}` : ''; return; }
    if (ds.add) { const pd = $('[data-pdp]'); if (!memberOK()) { gateModal(); return; } if (!ds.z) { toast('Choose a size'); $('.sizes').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 260 }); return; } addToBag(ds.add, pd.dataset.c, ds.z); return; }
    if (ds.addset) { const sels = $$('#setlist [data-setitem]'); const miss = sels.filter(r => !r.querySelector('select').value); if (miss.length) { toast('Choose a size for each piece'); miss.forEach(r => r.querySelector('select').style.borderColor = 'var(--oxblood)'); return; } if (!memberOK()) { gateModal(); return; } sels.forEach(r => addToBag(r.dataset.setitem, ds.c, r.querySelector('select').value, true)); bagDrawer(); toast('Set added to bag'); return; }
    if (ds.q) { const l = bag[+ds.q]; l.q += +ds.d; if (l.q < 1) bag.splice(+ds.q, 1); saveBag(); refreshBagViews(); return; }
    if (ds.rm) { bag.splice(+ds.rm, 1); saveBag(); refreshBagViews(); return; }
    if ('sizeguide' in ds) { sizeGuideModal(); return; }
    if ('gate' in ds) { gateModal(); return; }
    if (ds.u) { const u = ds.u; $$('[data-unit] button').forEach(b => b.classList.toggle('is-on', b.dataset.u === u)); $$('#sgtable').forEach(x => x.innerHTML = sizeTable(u)); return; }
    if (ds.fc) { F.colors = F.colors.includes(ds.fc) ? F.colors.filter(x => x !== ds.fc) : [...F.colors, ds.fc]; syncFilters(); paintGrid(); return; }
    if (ds.fz) { F.sizes = F.sizes.includes(ds.fz) ? F.sizes.filter(x => x !== ds.fz) : [...F.sizes, ds.fz]; syncFilters(); paintGrid(); return; }
    if ('fclear' in ds) { F.colors = []; F.sizes = []; syncFilters(); paintGrid(); return; }
    if ('filters' in ds) { openDrawer(`<div class="drawer__h"><span>Filter</span><button data-close>Close</button></div><div class="drawer__b" style="padding-top:22px;display:grid;gap:26px;align-content:start">${filterUI()}</div><div class="drawer__f"><button class="btn btn--block" data-close>Show results</button></div>`, 'l'); return; }
    if (ds.tab) { const f = $('[data-signup="soon"]'); $$('[data-tab]').forEach(b => b.classList.toggle('is-on', b === t)); f.dataset.mode = ds.tab; $$('[data-f]', f).forEach(x => x.hidden = x.dataset.f !== ds.tab); return; }
    if ('logout' in ds) { user = null; store.set('user', null); route(); return; }
    if (ds.zoom && innerWidth > 860) { const z = $('#zoom'); z.innerHTML = `<button data-close>Close</button><img src="${ds.zoom}" alt="">`; z.classList.add('is-on'); return; }
    if (t.tagName === 'A' && t.getAttribute('href') && t.getAttribute('href').startsWith('#/') && t.getAttribute('href') === location.hash) { route(); }
  });
  function syncFilters() { $$('[data-fc]').forEach(b => b.classList.toggle('is-on', F.colors.includes(b.dataset.fc))); $$('[data-fz]').forEach(b => b.classList.toggle('is-on', F.sizes.includes(b.dataset.fz))); }
  function refreshBagViews() { if ($('#drawer').classList.contains('is-on')) bagDrawer(); const { parts } = parse(); if (parts[0] === 'bag' || parts[0] === 'checkout') route(); }
  scrim.addEventListener('click', closeAll);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'sort') { F.sort = e.target.value; paintGrid(); }
    if (e.target.matches('[data-smscheck]')) { const f = e.target.closest('form').querySelector('[data-smsfield]'); f.hidden = !e.target.checked; }
    if (e.target.name === 'del') $$('[data-addr]').forEach(x => x.style.display = e.target.value === 'pickup' ? 'none' : '');
    if (e.target.matches('#setlist select')) e.target.style.borderColor = '';
  });
  document.addEventListener('submit', (e) => {
    const f = e.target; e.preventDefault();
    if (f.dataset.signup) {
      const em = f.querySelector('[name=email]'), ph = f.querySelector('[name=phone]');
      const mode = f.dataset.mode || 'email';
      const val = mode === 'sms' ? (ph && ph.value.trim()) : (em && em.value.trim());
      const ok = mode === 'sms' ? /[\d]{7,}/.test((val || '').replace(/\D/g, '')) : /.+@.+\..+/.test(val || '');
      if (!ok) { toast(mode === 'sms' ? 'Enter a mobile number' : 'Enter a valid email'); return; }
      const member = !!(f.member && f.member.checked);
      const done = () => { f.innerHTML = `<p class="form__ok">You're on the list.</p><p class="ey-s" style="margin:0;opacity:.7">We'll be in touch before anyone else hears.</p>`; };
      const endpoint = window.FLW_CONFIG && FLW_CONFIG.formEndpoint;
      if (!endpoint) { const list = store.get('waitlist', []); list.push({ v: val, mode, at: Date.now(), member, src: f.dataset.signup }); store.set('waitlist', list); done(); return; }
      if (f.dataset.busy) return; f.dataset.busy = '1';
      const btn = f.querySelector('[type=submit]:not([hidden])'); if (btn) btn.textContent = 'Sending';
      const fd = new FormData();
      fd.append(mode === 'sms' ? 'phone' : 'email', val);
      if (mode !== 'sms') fd.append('_replyto', val);
      fd.append('signup', mode === 'sms' ? 'Text alerts' : 'Email list');
      if (f.querySelector('[name=sms]') && f.querySelector('[name=sms]').checked && ph && ph.value.trim()) fd.append('phone', ph.value.trim());
      fd.append('flowhouse_member', member ? 'Yes' : 'No');
      fd.append('source', 'FLWSPORT launch page (flwsport.com)');
      fd.append('_subject', 'New FLWSPORT launch signup');
      const hp = f.querySelector('[name=_gotcha]'); if (hp && hp.value) { done(); return; }
      fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
        .then(r => { if (!r.ok) throw new Error(r.status); done(); })
        .catch(() => { delete f.dataset.busy; if (btn) btn.textContent = 'Sign up'; toast('That didn’t go through. Please try again.'); });
      return;
    }
    if ('gateform' in f.dataset) {
      const v = f.code.value.trim();
      if (/^flowhouse$/i.test(v) || /.+@.+\..+/.test(v)) { store.set('member', true); closeAll(); toast('Member access unlocked'); route(); }
      else f.querySelector('[data-gatemsg]').textContent = 'That code isn’t recognised. Try FLOWHOUSE.';
      return;
    }
    if ('checkout' in f.dataset) {
      if (!f.email.value || !f.first.value) { toast('Add your email and name'); return; }
      const del = f.del.value;
      const o = { no: 'FLW' + (1001 + orders.length), date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), lines: bag.map(l => ({ ...l })), total: subtotal() + (subtotal() >= 150 ? 0 : 8), del, pre: bag.some(l => l.pre), step: 0 };
      orders.unshift(o); store.set('orders', orders);
      if (!user) { user = { name: f.first.value + ' ' + (f.last.value || ''), email: f.email.value }; store.set('user', user); }
      bag = []; saveBag();
      $('#main').innerHTML = `<section class="pre"><div class="pre__img">${tag(true)}<img src="img/e/c-duo.jpg" alt="" style="object-position:40% 50%"></div><div class="pre__c"><span class="ey" style="opacity:.6">Order ${o.no}</span><h1 class="t-xl">Thank <em>you.</em></h1><p class="lede">${o.pre ? `Your preorder is reserved. It should ship the ${D.presaleShips}.` : del === 'pickup' ? "We'll text you when your order is ready to collect at Flowhouse." : "We'll email you tracking as soon as it ships."} This is a demo order, so no payment was taken.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn--light" href="#/account">Track your order</a><a class="btn btn--light" style="background:transparent;color:var(--bone)" href="#/shop">Keep shopping</a></div></div></section>`;
      scrollTo(0, 0); return;
    }
    if ('login' in f.dataset || 'register' in f.dataset) {
      const name = f.name ? f.name.value : f.email.value.split('@')[0].replace(/\W/g, ' ');
      user = { name: name.replace(/\b\w/g, m => m.toUpperCase()), email: f.email.value, member: !!(f.member && f.member.checked) };
      store.set('user', user); if (user.member) store.set('member', true); route(); toast('Signed in'); return;
    }
    if ('contact' in f.dataset) { f.innerHTML = `<p class="form__ok full">Thank you. We'll be in touch soon.</p>`; return; }
  });

  /* ---------- boot ---------- */
  chrome(); phaseUI();
  addEventListener('hashchange', route);
  route();
})();
