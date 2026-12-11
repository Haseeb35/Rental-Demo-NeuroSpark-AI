/* Driveza interactive demo: hash router and screens for the four apps. All data is fictional. */
(function () {
  const $app = document.getElementById('app');
  const S = () => DB.state;
  const COMPANY = 'ipr'; // the business app is signed in as Islamabad Prime Rentals
  const DRIVER = 'bilal';

  // ---------- formatting ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rs = (n) => 'Rs ' + Math.round(n).toLocaleString('en-PK');
  const fmtDate = (t) => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtDT = (t) => fmtDate(t) + ', ' + new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; const h = Math.round(m / 60); if (h < 24) return h + ' h ago'; return Math.round(h / 24) + ' d ago'; };
  const toLocal = (t) => { const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
  const fromLocal = (v) => new Date(v).getTime();
  const carName = (c) => `${c.make} ${c.model} ${c.variant} ${c.year}`;
  const typeLabel = (t) => (t === 'chauffeur' ? 'With driver' : 'Self-drive');
  const STATUS = {
    pending: ['Awaiting approval', 'amber'], confirmed: ['Confirmed', 'blue'], ready: ['Ready for pickup', 'teal'],
    on_rent: ['On rent', 'green'], completed: ['Completed', ''], declined: ['Declined', 'red'], cancelled: ['Cancelled', 'red'],
  };
  const badge = (st) => `<span class="badge ${STATUS[st][1]}">${STATUS[st][0]}</span>`;
  const TRIP = { assigned: 'Assigned', on_way: 'On the way', arrived: 'At pickup', in_progress: 'Trip in progress', done: 'Completed' };
  const icon = {
    bell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    shield: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4-6 6z"/></svg>',
  };

  // ---------- car illustration (SVG, same style as the Driveza seed photos) ----------
  const SHAPES = {
    hatchback: { bt: 262, bl: 170, br: 640, rt: 178, rl: 215, rr: 500, al: 200, ar: 600, w: [265, 545], r: 50 },
    sedan: { bt: 268, bl: 110, br: 690, rt: 185, rl: 300, rr: 520, al: 225, ar: 600, w: [225, 575], r: 56 },
    suv: { bt: 245, bl: 115, br: 685, rt: 150, rl: 160, rr: 590, al: 150, ar: 660, w: [235, 570], r: 56 },
    van: { bt: 240, bl: 110, br: 690, rt: 130, rl: 120, rr: 610, al: 115, ar: 686, w: [220, 585], r: 56 },
  };
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - f))); return `rgb(${c.join(',')})`; }
  function carSvg(car) {
    const g = SHAPES[car.shape], body = car.hex, dark = shade(body, 0.35), uid = car.id;
    const midT = g.rt + 14, midB = g.bt - 6;
    const lx = (y) => g.rl + (g.al - g.rl) * ((y - g.rt) / (g.bt - g.rt)) + 14;
    const rx = (y) => g.rr + (g.ar - g.rr) * ((y - g.rt) / (g.bt - g.rt)) - 14;
    const pillar = (lx(midT) + rx(midT)) / 2 + 20;
    const wheel = (x) => `<circle cx="${x}" cy="372" r="${g.r}" fill="#22262e"/><circle cx="${x}" cy="372" r="${g.r * 0.45}" fill="#b0b8c2"/><circle cx="${x}" cy="372" r="${g.r * 0.15}" fill="#22262e"/>`;
    return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(car.colour + ' ' + car.make + ' ' + car.model)}">
      <defs><linearGradient id="sky-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecf6f5"/><stop offset="1" stop-color="#d6e8e6"/></linearGradient></defs>
      <rect width="800" height="418" fill="url(#sky-${uid})"/><rect y="418" width="800" height="82" fill="#c6ced6"/>
      <ellipse cx="400" cy="420" rx="330" ry="16" fill="#78808c" opacity=".45"/>
      <polygon points="${g.rl},${g.rt} ${g.rr},${g.rt} ${g.ar},${g.bt + 4} ${g.al},${g.bt + 4}" fill="${body}" stroke="${dark}" stroke-width="3"/>
      <polygon points="${lx(midT)},${midT} ${pillar - 8},${midT} ${pillar - 8},${midB} ${lx(midB)},${midB}" fill="#c4deec"/>
      <polygon points="${pillar + 8},${midT} ${rx(midT)},${midT} ${rx(midB)},${midB} ${pillar + 8},${midB}" fill="#c4deec"/>
      <rect x="${g.bl}" y="${g.bt}" width="${g.br - g.bl}" height="${372 - g.bt}" rx="22" fill="${body}" stroke="${dark}" stroke-width="3"/>
      <line x1="${g.bl + 10}" y1="${g.bt + 40}" x2="${g.br - 10}" y2="${g.bt + 40}" stroke="${dark}" stroke-width="3" opacity=".6"/>
      <rect x="${g.br - 16}" y="${g.bt + 14}" width="14" height="12" rx="3" fill="#fde68a"/><rect x="${g.bl + 2}" y="${g.bt + 14}" width="12" height="12" rx="3" fill="#dc2626"/>
      ${wheel(g.w[0])}${wheel(g.w[1])}</svg>`;
  }

  // ---------- routing ----------
  function parse() {
    const h = location.hash.replace(/^#\/?/, '') || 'customer';
    const [path, qs] = h.split('?');
    return { parts: path.split('/').filter(Boolean), q: new URLSearchParams(qs || '') };
  }
  const go = (h) => { location.hash = h; };
  let toastTimer;
  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800); }

  function demoBar(app) {
    const tab = (id, label) => `<a href="#/${id}" class="${app === id ? 'on' : ''}">${label}</a>`;
    return `<div class="demo-bar"><div class="inner">
      <a class="brand" href="index.html"><img src="assets/img/neurospark-logo.png" alt="">NeuroSpark <span class="ns-ai">AI</span></a>
      <div class="tabs">${tab('customer', 'Customer app')}${tab('business', 'Business ERP')}${tab('driver', 'Driver app')}${tab('admin', 'Super Admin')}</div>
      <span class="spacer"></span><span class="note">Interactive demo · dummy data</span>
      <button data-act="reset" title="Restore the original demo data">Reset demo</button></div></div>`;
  }

  // ---------- guided tips ----------
  const TIPS = {
    customer: ['Customer app', 'Search for a car, open it, check the price and book it. Sign-in uses a demo code, shown on screen.'],
    business: ['Business ERP', 'You are signed in as Ali Khan, owner of Islamabad Prime Rentals. Open a booking request and approve it.'],
    driver: ['Driver app', 'This is Bilal\'s phone. Open a trip and move it along: on the way, arrived, started, completed.'],
    admin: ['Super Admin', 'The Driveza team reviews new rental companies. Open Margalla Drive Co. and approve it.'],
  };
  function tipBox(app) {
    if (sessionStorage.getItem('tip-' + app) === 'off') return '';
    const [title, text] = TIPS[app];
    const next = { customer: ['Next: Business ERP', '#/business'], business: ['Next: Driver app', '#/driver'], driver: ['Next: Super Admin', '#/admin'], admin: ['Back to start', 'index.html'] }[app];
    return `<div class="tour"><div class="inner"><b>Demo guide · ${title}</b><p>${text}</p><a class="btn sm secondary" href="${next[1]}">${next[0]} →</a><button class="x" data-act="tip-off" data-app="${app}" aria-label="Hide the guide">×</button></div></div>`;
  }

  // ================= CUSTOMER APP =================
  function cHeader() {
    const u = S().user, n = DB.unread('customer');
    return `<header class="c-header"><div class="container inner"><a class="logo-word" href="#/customer">Driveza</a>
      <nav><a href="#/customer/search">Find a car</a>${u ? `<a href="#/customer/bookings">My bookings</a><a class="bell" href="#/customer/notifications" aria-label="Notifications">${icon.bell}${n ? `<span class="dot">${n}</span>` : ''}</a><span class="bold">${esc(u.name)}</span>` : `<a class="btn sm" href="#/customer/login">Sign in</a>`}</nav></div></header>`;
  }
  const cFooter = () => `<footer class="c-footer"><div class="container row between wrap"><span>© 2026 Driveza. Verified rental companies across Pakistan. Demo by <a href="https://neurosparkai.co" target="_blank" rel="noopener">NeuroSpark AI</a>.</span><span class="row"><a href="#/customer/search">Find a car</a><a href="#/customer/bookings">My bookings</a></span></div></footer>`;

  function trip(q) {
    const p = q.get('p') ? fromLocal(q.get('p')) : DB.at(3);
    const r = q.get('r') ? fromLocal(q.get('r')) : DB.at(6);
    return { p, r: r > p ? r : p + DB.DAY, t: q.get('t') || 'self_drive', d: q.get('d') === '1', city: q.get('city') || '' };
  }
  const tripQS = (t, extra) => { const u = new URLSearchParams({ p: toLocal(t.p), r: toLocal(t.r), t: t.t }); if (t.d) u.set('d', '1'); if (t.city) u.set('city', t.city); Object.entries(extra || {}).forEach(([k, v]) => u.set(k, v)); return '?' + u.toString(); };

  function searchForm(t, compact) {
    return `<form class="searchbox" data-form="search" ${compact ? 'style="margin-top:0"' : ''}>
      <label class="field"><span>Pickup city</span><input class="input" name="city" list="cities" placeholder="e.g. Islamabad" value="${esc(t.city)}"><datalist id="cities"><option>Islamabad</option><option>Rawalpindi</option></datalist></label>
      <label class="field"><span>Pickup</span><input class="input" type="datetime-local" name="p" value="${toLocal(t.p)}"></label>
      <label class="field"><span>Return</span><input class="input" type="datetime-local" name="r" value="${toLocal(t.r)}"></label>
      <label class="field"><span>Rental type</span><select class="input" name="t"><option value="self_drive" ${t.t === 'self_drive' ? 'selected' : ''}>Self-drive</option><option value="chauffeur" ${t.t === 'chauffeur' ? 'selected' : ''}>With driver</option></select></label>
      <div class="deliv"><label class="check"><input type="checkbox" name="d" ${t.d ? 'checked' : ''}> Deliver to me</label><button class="btn">Search cars</button></div></form>`;
  }

  function carCard(c, t) {
    const co = DB.company(c.company), q = t ? DB.quote(c, t.p, t.r, t.t, t.d) : null;
    const chips = [c.transmission, c.seats + ' seats', c.types.includes('chauffeur') ? 'Driver available' : '', c.delivery ? 'Delivery' : ''].filter(Boolean);
    return `<a class="car-card" href="#/customer/car/${c.id}${t ? tripQS(t) : ''}"><div class="pic">${carSvg(c)}</div><div class="body">
      <h3>${c.make} ${c.model} ${c.variant}</h3><div class="muted small">${c.year} · ${c.category} · ${DB.BRANCHES[c.branch].city}</div>
      <div class="chips">${chips.map((x) => `<span class="chip">${x}</span>`).join('')}</div>
      <div class="row small" style="gap:8px">${co.name} <span class="verified">${icon.shield} Verified</span></div>
      <div class="price"><div>${q ? `<b>${rs(q.total)}</b><div class="muted xs">total for ${q.days} day${q.days > 1 ? 's' : ''}</div>` : `<b>${rs(c.daily)}</b><div class="muted xs">per day</div>`}</div><div class="right xs muted">Deposit<div class="bold" style="color:var(--ink-900);font-size:.85rem">${rs(c.deposit)}</div></div></div></div></a>`;
  }

  function cHome() {
    const t = trip(new URLSearchParams());
    const counts = { Islamabad: DB.CARS.filter((c) => DB.BRANCHES[c.branch].city === 'Islamabad').length, Rawalpindi: DB.CARS.filter((c) => DB.BRANCHES[c.branch].city === 'Rawalpindi').length };
    return `${cHeader()}<section class="hero"><div class="container"><div class="eyebrow">Verified rental companies · Transparent prices</div>
      <h1>Rent a car in Pakistan, with every charge shown upfront</h1>
      <p class="lead">Compare cars from trusted rental companies. See the trip total, driver and delivery charges and the refundable deposit before you book.</p>
      ${searchForm(t)}<div class="popular">Popular: ${Object.entries(counts).map(([c, n]) => `<button data-act="city" data-city="${c}">${c} (${n})</button>`).join('')}</div></div></section>
      <section class="container" style="margin-top:40px"><div class="row between" style="margin-bottom:16px"><h2 style="font-size:1.4rem">Recently listed cars</h2><a href="#/customer/search" class="small bold">See all cars</a></div>
      <div class="cars">${DB.CARS.slice(0, 6).map((c) => carCard(c)).join('')}</div>
      <div class="features3" style="margin-top:48px">
        <div class="card"><h3>Verified providers</h3><p class="muted small">Every rental company is reviewed by Driveza before it can list cars, and every listed car has valid registration and insurance.</p></div>
        <div class="card"><h3>No hidden charges</h3><p class="muted small">Rental, driver, delivery and the refundable deposit are shown separately for your exact dates.</p></div>
        <div class="card"><h3>Documented handover</h3><p class="muted small">Photos, fuel and mileage are recorded at pickup and return, so there are no surprises.</p></div></div></section>${cFooter()}`;
  }

  function cSearch(q) {
    const t = trip(q);
    const f = { sort: q.get('sort') || 'price', cat: q.get('cat') || '', tr: q.get('tr') || '', budget: Number(q.get('budget') || 0) };
    let cars = DB.CARS.filter((c) => DB.company(c.company).status === 'active');
    if (t.city) cars = cars.filter((c) => DB.BRANCHES[c.branch].city.toLowerCase() === t.city.toLowerCase().trim());
    cars = cars.filter((c) => c.types.includes(t.t));
    if (t.d) cars = cars.filter((c) => c.delivery);
    if (f.cat) cars = cars.filter((c) => c.category === f.cat);
    if (f.tr) cars = cars.filter((c) => c.transmission === f.tr);
    if (f.budget) cars = cars.filter((c) => c.daily <= f.budget);
    const avail = cars.filter((c) => DB.available(c.id, t.p, t.r));
    avail.sort((a, b) => (f.sort === 'price' ? a.daily - b.daily : f.sort === 'price_desc' ? b.daily - a.daily : b.year - a.year));
    const opt = (v, cur, label) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${label}</option>`;
    return `${cHeader()}<div class="container" style="margin-top:24px">${searchForm(t, true)}
      <div class="search-layout" style="margin-top:24px"><form class="card stack" data-form="filters">
        <label class="field"><span>Sort by</span><select class="input" name="sort">${opt('price', f.sort, 'Price: low to high')}${opt('price_desc', f.sort, 'Price: high to low')}${opt('new', f.sort, 'Newest first')}</select></label>
        <label class="field"><span>Budget per day (Rs)</span><input class="input" name="budget" type="number" min="0" step="500" placeholder="Any" value="${f.budget || ''}"></label>
        <label class="field"><span>Category</span><select class="input" name="cat">${opt('', f.cat, 'Any')}${['Hatchback', 'Sedan', 'SUV', 'Van'].map((c) => opt(c, f.cat, c)).join('')}</select></label>
        <label class="field"><span>Transmission</span><select class="input" name="tr">${opt('', f.tr, 'Any')}${opt('Automatic', f.tr, 'Automatic')}${opt('Manual', f.tr, 'Manual')}</select></label>
        <button class="btn dark block">Apply filters</button></form>
        <div><div class="row between wrap" style="margin-bottom:14px"><h2 style="font-size:1.3rem">${avail.length} car${avail.length === 1 ? '' : 's'} available${t.city ? ' in ' + esc(t.city) : ''}</h2><span class="muted small">${fmtDT(t.p)} → ${fmtDT(t.r)} · ${typeLabel(t.t)}</span></div>
        ${avail.length ? `<div class="cars">${avail.map((c) => carCard(c, t)).join('')}</div>` : `<div class="card"><h3>No cars match</h3><p class="muted">Try other dates, a different rental type or fewer filters.</p></div>`}</div></div></div>${cFooter()}`;
  }

  function cCar(id, q) {
    const c = DB.car(id); if (!c) return notFound();
    const t = trip(q); if (!c.types.includes(t.t)) t.t = c.types[0];
    const co = DB.company(c.company), qt = DB.quote(c, t.p, t.r, t.t, t.d), free = DB.available(c.id, t.p, t.r);
    const checkout = `#/customer/book/${c.id}${tripQS(t)}`;
    const spec = (k, v) => `<div class="spec"><div class="k">${k}</div><div class="v">${v}</div></div>`;
    return `${cHeader()}<div class="container" style="margin-top:20px"><div class="small muted" style="margin-bottom:14px"><a href="#/customer/search${tripQS(t)}">← Back to results</a></div>
      <div class="detail-layout"><div class="stack"><div class="detail-pic">${carSvg(c)}</div>
        <div><h1 style="font-size:1.8rem">${carName(c)}</h1><div class="row small" style="margin-top:6px;gap:8px">${c.branch}, ${DB.BRANCHES[c.branch].city} · <b>${co.name}</b> <span class="verified">${icon.shield} Verified</span> <span class="muted">★ ${co.rating} (${co.reviews} reviews)</span></div></div>
        <h3>Key specs</h3><div class="specs">${spec('Category', c.category)}${spec('Transmission', c.transmission)}${spec('Fuel', c.fuel)}${spec('Seats', c.seats)}${spec('Year', c.year)}${spec('Colour', c.colour)}${spec('Rental types', c.types.map(typeLabel).join(', '))}${spec('Registration', c.reg.slice(0, 3) + '-•••')}${spec('Mileage', c.km + ' km/day')}</div>
        <div class="row wrap" style="gap:8px">${c.features.map((f) => `<span class="badge teal">${f}</span>`).join('')}</div><p class="muted">${c.description}</p>
        <h3>Policies</h3><div class="card flush"><table class="tbl policy"><tr><td>Booking</td><td>${co.policy === 'instant' ? 'Instant booking: confirmed as soon as you book.' : 'The rental company confirms your request, usually within 2 hours. You are not charged until it is accepted.'}</td></tr>
          <tr><td>Deposit</td><td>${rs(c.deposit)}, refundable after the car is returned and inspected.</td></tr><tr><td>Fuel</td><td>Same to same: return the car with the fuel level you received it with.</td></tr>
          <tr><td>Mileage</td><td>${c.km} km per day included; extra kilometres are charged at Rs ${c.excess} per km.</td></tr><tr><td>Cancellation</td><td>Free cancellation until 24 hours before pickup; after that, 50% of what you paid is refunded.</td></tr></table></div></div>
      <aside class="card sticky"><h3>Your trip</h3><form class="stack" data-form="quote" data-car="${c.id}">
        <label class="field"><span>Pickup</span><input class="input" type="datetime-local" name="p" value="${toLocal(t.p)}"></label>
        <label class="field"><span>Return</span><input class="input" type="datetime-local" name="r" value="${toLocal(t.r)}"></label>
        ${c.types.length > 1 ? `<label class="field"><span>Rental type</span><select class="input" name="t"><option value="self_drive" ${t.t === 'self_drive' ? 'selected' : ''}>Self-drive</option><option value="chauffeur" ${t.t === 'chauffeur' ? 'selected' : ''}>With driver</option></select></label>` : `<input type="hidden" name="t" value="${t.t}">`}
        ${c.delivery ? `<label class="check"><input type="checkbox" name="d" ${t.d ? 'checked' : ''}> Deliver to me (+${rs(c.delivery)})</label>` : ''}
        <button class="btn secondary block">Update price</button></form>
        <div class="money-rows" style="margin-top:16px"><div class="muted small" style="margin-bottom:6px">${fmtDT(t.p)} → ${fmtDT(t.r)} · ${qt.days} day${qt.days > 1 ? 's' : ''}</div>
          <div class="r"><span>Daily rate · ${qt.days} × ${rs(c.daily)}</span><span>${rs(qt.rental)}</span></div>
          ${qt.driver ? `<div class="r"><span>Driver · ${qt.days} × ${rs(c.chauffeur)}</span><span>${rs(qt.driver)}</span></div>` : ''}
          ${qt.delivery ? `<div class="r"><span>Delivery</span><span>${rs(qt.delivery)}</span></div>` : ''}
          <div class="r total"><span>Total</span><span>${rs(qt.total)}</span></div><div class="r muted small"><span>Refundable deposit (separate)</span><span>${rs(qt.deposit)}</span></div></div>
        ${free ? `<a class="btn block" style="margin-top:14px" href="${S().user ? checkout : '#/customer/login?next=' + encodeURIComponent(checkout)}">${S().user ? 'Continue to book' : 'Sign in to book'}</a>` : `<div class="alert amber" style="margin-top:14px"><strong>Not available for these dates</strong>Try different dates, or pick another car.</div>`}
      </aside></div></div>${cFooter()}`;
  }

  function cLogin(q) {
    const step = q.get('step') || 'phone', phone = q.get('phone') || '';
    const next = q.get('next') || '#/customer/bookings';
    const code = '482913';
    return `${cHeader()}<div class="auth card"><div class="stack"><div><div class="logo-word">Driveza</div><h1 style="font-size:1.4rem;margin-top:10px">Sign in or create an account</h1><p class="muted small">Use your mobile number. No password needed.</p></div>
      ${step === 'phone' ? `<form class="stack" data-form="login-phone" data-next="${esc(next)}"><label class="field"><span>Mobile number</span><input class="input" name="phone" inputmode="tel" placeholder="0300 1234567" value="0300 0000501" required></label><p class="muted xs">We'll send you a 6-digit code by SMS.</p><button class="btn block">Continue</button></form>`
        : `<form class="stack" data-form="login-code" data-next="${esc(next)}" data-phone="${esc(phone)}"><p class="small">Enter the code sent to <b>${esc(phone)}</b>. <a href="#/customer/login?next=${encodeURIComponent(next)}">Change number</a></p>
          <label class="field"><span>Verification code</span><input class="input otp-input" name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></label>
          <div class="otp-hint"><span>Demo mode: no SMS is sent. Your code is <code>${code}</code></span><button type="button" class="btn sm secondary" data-act="fill-otp" data-code="${code}">Fill in</button></div>
          <button class="btn block">Sign in</button></form>`}
      </div></div>${cFooter()}`;
  }

  function requireUser(h) { if (!S().user) { go('/customer/login?next=' + encodeURIComponent('#/' + h)); return false; } return true; }

  function cBook(id, q) {
    const c = DB.car(id); if (!c) return notFound();
    const t = trip(q), qt = DB.quote(c, t.p, t.r, t.t, t.d), co = DB.company(c.company);
    return `${cHeader()}<div class="container" style="max-width:760px;margin-top:24px"><div class="small" style="margin-bottom:12px"><a href="#/customer/car/${c.id}${tripQS(t)}">← Back to the car</a></div>
      <h1 style="font-size:1.6rem;margin-bottom:18px">Confirm your booking</h1><div class="stack">
      <div class="card row" style="gap:16px;align-items:flex-start"><div class="thumb" style="width:120px;height:75px">${carSvg(c)}</div><div><b>${carName(c)}</b><div class="small">${co.name} <span class="verified">${icon.shield} Verified</span></div><div class="muted small">${fmtDT(t.p)} → ${fmtDT(t.r)} · ${typeLabel(t.t)} · ${c.branch}, ${DB.BRANCHES[c.branch].city}</div></div></div>
      <div class="card"><h3>Price</h3><div class="money-rows"><div class="r"><span>Daily rate · ${qt.days} × ${rs(c.daily)}</span><span>${rs(qt.rental)}</span></div>${qt.driver ? `<div class="r"><span>Driver · ${qt.days} × ${rs(c.chauffeur)}</span><span>${rs(qt.driver)}</span></div>` : ''}${qt.delivery ? `<div class="r"><span>Delivery</span><span>${rs(qt.delivery)}</span></div>` : ''}<div class="r total"><span>Total</span><span>${rs(qt.total)}</span></div><div class="r muted small"><span>Refundable deposit, paid at pickup</span><span>${rs(qt.deposit)}</span></div></div></div>
      <div class="card"><h3>What happens next</h3><ul class="small muted" style="margin:0;padding-left:18px;line-height:1.8"><li>${co.policy === 'instant' ? `${co.name} uses instant booking: your car is confirmed immediately.` : `${co.name} confirms your request, usually within 2 hours. The car is held for you meanwhile.`}</li><li>Payment: cash or bank transfer, recorded by the rental company. Nothing is charged online.</li><li>Cancellation: free until 24 hours before pickup.</li><li>Fuel: same to same.</li></ul></div>
      <form class="card stack" data-form="book" data-car="${c.id}" data-p="${t.p}" data-r="${t.r}" data-t="${t.t}" data-d="${t.d ? 1 : 0}">
        ${t.d ? `<label class="field"><span>Delivery address</span><input class="input" name="address" required placeholder="House, street, sector/area and city"></label>` : ''}
        <label class="field"><span>Notes for the rental company (optional)</span><textarea class="input" name="notes" rows="2" maxlength="300" placeholder="e.g. Please pick me up from F-7 Markaz at 10 AM."></textarea></label>
        <button class="btn block">Confirm booking</button><p class="center xs muted" style="text-align:center">By confirming you agree to the rental company's terms above.</p></form></div></div>${cFooter()}`;
  }

  function cBookings() {
    const mine = S().bookings.filter((b) => b.mine);
    return `${cHeader()}<div class="container" style="max-width:860px;margin-top:28px"><h1 style="font-size:1.6rem;margin-bottom:18px">My bookings</h1>
      ${mine.length ? `<div class="stack">${mine.map((b) => { const c = DB.car(b.car); return `<a class="card row" style="gap:16px;color:inherit;text-decoration:none" href="#/customer/booking/${b.id}"><div class="thumb" style="width:110px;height:68px">${carSvg(c)}</div><div style="flex:1"><b>${c.make} ${c.model} ${c.year}</b><div class="muted small">${b.id} · ${fmtDT(b.pickup)} → ${fmtDT(b.return)}</div></div><div class="right">${badge(b.status)}<div class="bold" style="margin-top:6px">${rs(b.quote.total)}</div></div></a>`; }).join('')}</div>`
        : `<div class="card"><h3>No bookings yet</h3><p class="muted">Find a car and book it. It will appear here, and in the rental company's Business ERP.</p><a class="btn" style="margin-top:14px" href="#/customer/search">Find a car</a></div>`}</div>${cFooter()}`;
  }

  function cBooking(id, q) {
    const b = DB.booking(id); if (!b) return notFound();
    const c = DB.car(b.car), co = DB.company(c.company), d = b.driver ? DB.driver(b.driver) : null;
    const steps = [['Request sent', true], ['Confirmed by ' + co.name, ['confirmed', 'ready', 'on_rent', 'completed'].includes(b.status)], ['Car ready for pickup', ['ready', 'on_rent', 'completed'].includes(b.status)], ['On rent', ['on_rent', 'completed'].includes(b.status)], ['Returned and closed', b.status === 'completed']];
    return `${cHeader()}<div class="container" style="max-width:860px;margin-top:24px"><div class="small" style="margin-bottom:12px"><a href="#/customer/bookings">← My bookings</a></div><div class="stack">
      ${q.get('new') ? `<div class="alert green"><strong>Booking received</strong>Your booking reference is ${b.id}. Open the Business ERP tab to see it arrive at ${co.name}.</div>` : ''}
      <div class="row between wrap"><div><h1 style="font-size:1.6rem">${c.make} ${c.model} ${c.year}</h1><div class="muted small">${b.id} · ${co.name} · ${typeLabel(b.type)}</div></div>${badge(b.status)}</div>
      ${b.status === 'pending' ? `<div class="alert amber"><strong>Waiting for the rental company</strong>${co.name} will confirm your request soon. The car is held for you until then.</div>` : ''}
      ${b.status === 'declined' ? `<div class="alert amber"><strong>Request declined</strong>${esc(b.reason || 'The car is not available.')}</div>` : ''}
      <div class="grid g2"><div class="card"><h3>Trip</h3><div class="small stack-sm"><div><span class="muted">Pickup</span><br><b>${fmtDT(b.pickup)}</b><br>${c.branch}, ${DB.BRANCHES[c.branch].city}</div><div><span class="muted">Return</span><br><b>${fmtDT(b.return)}</b></div>${d ? `<div><span class="muted">Your driver</span><br><b>${d.name}</b> · ${d.phone}</div>` : ''}${b.notes ? `<div><span class="muted">Your note</span><br>${esc(b.notes)}</div>` : ''}</div></div>
      <div class="card"><h3>Progress</h3><ul class="timeline">${steps.map(([s, done]) => `<li class="${done ? 'done' : ''}">${s}</li>`).join('')}</ul></div></div>
      <div class="card"><h3>Charges</h3><div class="money-rows"><div class="r"><span>Daily rate · ${b.quote.days} × ${rs(c.daily)}</span><span>${rs(b.quote.rental)}</span></div>${b.quote.driver ? `<div class="r"><span>Driver</span><span>${rs(b.quote.driver)}</span></div>` : ''}${b.quote.delivery ? `<div class="r"><span>Delivery</span><span>${rs(b.quote.delivery)}</span></div>` : ''}<div class="r total"><span>Total</span><span>${rs(b.quote.total)}</span></div><div class="r"><span>Paid</span><span>${rs(b.paid)}</span></div><div class="r muted small"><span>Refundable deposit (paid at pickup)</span><span>${rs(b.quote.deposit)}</span></div></div></div>
      ${['pending', 'confirmed'].includes(b.status) ? `<div><button class="btn secondary" data-act="c-cancel" data-id="${b.id}">Cancel booking</button></div>` : ''}</div></div>${cFooter()}`;
  }

  function notesList(role) {
    const list = S().notes[role];
    return list.length ? `<div class="card flush">${list.map((n) => `<div style="padding:14px 18px;border-bottom:1px solid var(--ink-200);${n.read ? '' : 'background:var(--brand-50)'}"><div class="small">${esc(n.text)}</div><div class="xs muted">${ago(n.t)}</div></div>`).join('')}</div>` : `<div class="card muted">No notifications yet.</div>`;
  }
  function cNotifications() { const html = `${cHeader()}<div class="container" style="max-width:760px;margin-top:28px"><h1 style="font-size:1.6rem;margin-bottom:18px">Notifications</h1>${notesList('customer')}</div>${cFooter()}`; DB.markRead('customer'); return html; }

  // ================= BUSINESS ERP =================
  const myBookings = () => S().bookings.filter((b) => DB.car(b.car).company === COMPANY);
  function erp(active, body) {
    const pending = myBookings().filter((b) => b.status === 'pending').length, n = DB.unread('business');
    const link = (id, label, extra = '') => `<a href="#/business${id ? '/' + id : ''}" class="${active === id ? 'on' : ''}">${label}${extra}</a>`;
    return `<div class="erp"><aside><div class="prod">Driveza Business</div><div class="co"><b>Islamabad Prime Rentals</b><span class="badge green">Active</span></div>
      ${link('', 'Dashboard')}${link('bookings', 'Bookings', pending ? `<span class="count">${pending}</span>` : '')}${link('fleet', 'Fleet')}${link('calendar', 'Calendar')}${link('drivers', 'Drivers')}${link('finance', 'Finance')}${link('reports', 'Reports')}${link('notifications', 'Notifications', n ? `<span class="count">${n}</span>` : '')}</aside>
      <div><div class="top"><a class="bell" href="#/business/notifications" aria-label="Notifications">${icon.bell}${n ? `<span class="dot">${n}</span>` : ''}</a><span><b>Ali Khan</b> <span class="muted">· Owner</span></span></div><main>${body}</main></div></div>`;
  }

  function bDashboard() {
    const bs = myBookings(), today0 = DB.dayStart(Date.now()).getTime(), today1 = today0 + DB.DAY;
    const pending = bs.filter((b) => b.status === 'pending');
    const pickups = bs.filter((b) => ['confirmed', 'ready'].includes(b.status) && b.pickup >= today0 && b.pickup < today1);
    const returns = bs.filter((b) => b.status === 'on_rent' && b.return >= today0 && b.return < today1 + DB.DAY * 2);
    const onRent = bs.filter((b) => b.status === 'on_rent');
    const fleet = DB.CARS.filter((c) => c.company === COMPANY);
    const st = (k, v, sub, hl) => `<div class="stat ${hl ? 'hl' : ''}"><div class="k">${k}</div><div class="v">${v}</div>${sub ? `<div class="muted xs">${sub}</div>` : ''}</div>`;
    const row = (b) => { const c = DB.car(b.car); return `<tr class="click" data-href="#/business/booking/${b.id}"><td><b>${b.id}</b><div class="xs muted">${esc(b.customer)}</div></td><td>${c.make} ${c.model}<div class="xs muted">${c.reg}</div></td><td class="hide-sm">${fmtDT(b.pickup)}</td><td>${badge(b.status)}</td></tr>`; };
    return erp('', `<div class="page-title"><div><h1>Welcome, Ali</h1><div class="muted">Islamabad Prime Rentals</div></div><a class="btn" href="#/business/bookings">View bookings</a></div>
      <div class="alert green" style="margin-bottom:20px"><strong>Your company is verified</strong>Vehicles you list (with pricing, photos and valid documents) appear on the Driveza marketplace.</div>
      <h3 style="margin-bottom:12px">Today</h3><div class="grid g4">${st('Requests waiting', pending.length, pending.length ? 'Needs your decision' : 'All caught up', pending.length > 0)}${st('Pickups today', pickups.length)}${st('Returns soon', returns.length)}${st('On rent', onRent.length)}</div>
      <div class="grid g4" style="margin-top:16px">${st('Vehicles', fleet.length, fleet.length + ' listed')}${st('Available now', fleet.filter((c) => DB.available(c.id, Date.now(), Date.now() + 3600000)).length, 'ready to rent')}${st('In maintenance', S().maintenance.filter((m) => DB.car(m.car).company === COMPANY).length, 'scheduled')}${st('Drivers', DB.DRIVERS.filter((d) => d.company === COMPANY).length, '2 branches')}</div>
      <div class="card flush" style="margin-top:20px"><div style="padding:16px 20px"><h3 style="margin:0">${pending.length ? 'Needs your decision' : 'Upcoming bookings'}</h3></div><table class="tbl"><tr><th>Booking</th><th>Vehicle</th><th class="hide-sm">Pickup</th><th>Status</th></tr>${(pending.length ? pending : bs.filter((b) => ['confirmed', 'ready', 'on_rent'].includes(b.status))).slice(0, 5).map(row).join('')}</table></div>`);
  }

  function bBookings(q) {
    const filter = q.get('f') || 'all';
    let bs = myBookings();
    if (filter !== 'all') bs = bs.filter((b) => (filter === 'active' ? ['confirmed', 'ready', 'on_rent'].includes(b.status) : b.status === filter));
    const seg = (v, l) => `<button data-act="nav" data-href="#/business/bookings?f=${v}" class="${filter === v ? 'on' : ''}">${l}</button>`;
    return erp('bookings', `<div class="page-title"><div><h1>Bookings</h1><div class="muted">${myBookings().length} bookings · marketplace and walk-in</div></div><div class="seg">${seg('all', 'All')}${seg('pending', 'Requests')}${seg('active', 'Active')}${seg('completed', 'Completed')}</div></div>
      <div class="card flush"><table class="tbl"><tr><th>Booking</th><th>Customer</th><th>Vehicle</th><th class="hide-sm">Dates</th><th class="hide-sm">Total</th><th>Status</th></tr>
      ${bs.map((b) => { const c = DB.car(b.car); return `<tr class="click" data-href="#/business/booking/${b.id}"><td><b>${b.id}</b><div class="xs muted">${b.source === 'walk_in' ? 'Walk-in' : 'Marketplace'} · ${ago(b.created)}</div></td><td>${esc(b.customer)}</td><td>${c.make} ${c.model}<div class="xs muted">${c.reg}</div></td><td class="hide-sm small">${fmtDate(b.pickup)} → ${fmtDate(b.return)}</td><td class="hide-sm">${rs(b.quote.total)}</td><td>${badge(b.status)}</td></tr>`; }).join('') || `<tr><td colspan="6" class="muted">No bookings in this view.</td></tr>`}</table></div>`);
  }

  function bBooking(id) {
    const b = DB.booking(id); if (!b) return erp('bookings', '<div class="card">Booking not found.</div>');
    const c = DB.car(b.car), d = b.driver ? DB.driver(b.driver) : null, balance = b.quote.total - b.paid;
    const freeDrivers = DB.DRIVERS.filter((x) => x.company === COMPANY && (x.id === b.driver || DB.driverFree(x.id, b.pickup, b.return, b.id)));
    const actions = [];
    if (b.status === 'pending') actions.push(`<div class="card"><h3>Booking request</h3><p class="small muted" style="margin-bottom:12px">The car is held for this customer until you decide.</p><div class="row"><button class="btn" data-act="b-approve" data-id="${b.id}">Approve</button><button class="btn secondary" data-act="b-decline" data-id="${b.id}">Decline</button></div></div>`);
    if (['confirmed', 'ready', 'on_rent'].includes(b.status) && balance > 0) actions.push(`<form class="card stack" data-form="pay" data-id="${b.id}"><h3 style="margin:0">Record payment</h3><label class="field"><span>Amount (Rs)</span><input class="input" name="amount" type="number" min="1" max="${balance}" value="${balance}"></label><label class="field"><span>Method</span><select class="input" name="method"><option>Cash</option><option>Bank transfer</option></select></label><button class="btn">Record payment</button></form>`);
    if (b.status === 'confirmed') actions.push(`<div class="card"><h3>Vehicle</h3><button class="btn block" data-act="b-ready" data-id="${b.id}">Mark ready for pickup</button></div>`);
    if (b.status === 'ready') actions.push(`<div class="card"><h3>Pickup</h3><p class="small muted" style="margin-bottom:12px">Collects the ${rs(b.quote.deposit)} deposit and records the handover inspection.</p><button class="btn block" data-act="b-start" data-id="${b.id}">Hand over car · start rental</button></div>`);
    if (b.status === 'on_rent') actions.push(`<div class="card"><h3>Return</h3><p class="small muted" style="margin-bottom:12px">Records the return inspection, refunds the deposit and closes the booking.</p><button class="btn block" data-act="b-complete" data-id="${b.id}" ${balance > 0 ? 'disabled title="Collect the balance first"' : ''}>Car returned · close booking</button>${balance > 0 ? `<p class="xs muted" style="margin-top:8px">Collect the balance of ${rs(balance)} first.</p>` : ''}</div>`);
    if (b.type === 'chauffeur' && ['pending', 'confirmed', 'ready'].includes(b.status)) actions.push(`<form class="card stack" data-form="driver" data-id="${b.id}"><h3 style="margin:0">Driver</h3><label class="field"><span>Free drivers for this trip</span><select class="input" name="driver">${freeDrivers.map((x) => `<option value="${x.id}" ${x.id === b.driver ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label><button class="btn secondary">${b.driver ? 'Change driver' : 'Assign driver'}</button></form>`);
    if (!actions.length) actions.push(`<div class="card"><h3>Next steps</h3><p class="small muted">Nothing to do for this booking right now.</p></div>`);
    return erp('bookings', `<div class="small" style="margin-bottom:10px"><a href="#/business/bookings">← Bookings</a></div>
      <div class="page-title"><div><h1>${b.id} ${badge(b.status)}</h1><div class="muted small">${b.source === 'walk_in' ? 'Walk-in' : 'Marketplace'} booking · ${typeLabel(b.type)} · created ${ago(b.created)}</div></div></div>
      ${b.status === 'pending' ? `<div class="alert amber" style="margin-bottom:18px"><strong>Waiting for your decision</strong>The car is held until you approve or decline. Unanswered requests expire automatically.</div>` : ''}
      <div class="detail-layout"><div class="stack"><div class="card"><h3>Trip</h3><div class="row" style="gap:16px;align-items:flex-start"><div class="thumb" style="width:120px;height:75px">${carSvg(c)}</div><div class="grid g2 small" style="flex:1"><div><span class="muted">Vehicle</span><br><b>${c.make} ${c.model} ${c.year}</b> · ${c.reg}</div><div><span class="muted">Branch</span><br>${c.branch}</div><div><span class="muted">Pickup</span><br>${fmtDT(b.pickup)}</div><div><span class="muted">Return</span><br>${fmtDT(b.return)}</div>${b.type === 'chauffeur' ? `<div><span class="muted">Driver</span><br>${d ? `${d.name} · ${d.phone}` : '<span style="color:var(--warning)">Not assigned</span>'}</div>` : ''}${b.notes ? `<div><span class="muted">Customer notes</span><br>${esc(b.notes)}</div>` : ''}${b.address ? `<div><span class="muted">Delivery address</span><br>${esc(b.address)}</div>` : ''}</div></div></div>
        <div class="card"><div class="row between"><h3 style="margin:0">Customer</h3><span class="badge green">CNIC verified</span></div><div style="margin-top:10px"><b>${esc(b.customer)}</b><div class="muted small">${esc(b.phone)}</div></div></div>
        <div class="card"><h3>Charges and payments</h3><div class="money-rows"><div class="r"><span>Daily rate · ${b.quote.days} × ${rs(c.daily)}</span><span>${rs(b.quote.rental)}</span></div>${b.quote.driver ? `<div class="r"><span>Driver · ${b.quote.days} × ${rs(c.chauffeur)}</span><span>${rs(b.quote.driver)}</span></div>` : ''}${b.quote.delivery ? `<div class="r"><span>Delivery</span><span>${rs(b.quote.delivery)}</span></div>` : ''}<div class="r total"><span>Total</span><span>${rs(b.quote.total)}</span></div><div class="r"><span>Paid</span><span>${rs(b.paid)}</span></div><div class="r" style="color:${balance > 0 ? 'var(--warning)' : 'var(--success)'};font-weight:600"><span>Balance due</span><span>${rs(Math.max(0, balance))}</span></div><div class="r muted small"><span>Security deposit ${b.depositHeld ? 'held' : 'due at pickup'}</span><span>${rs(b.quote.deposit)}</span></div></div></div></div>
      <div class="stack">${actions.join('')}</div></div>`);
  }

  function bFleet() {
    const fleet = DB.CARS.filter((c) => c.company === COMPANY);
    return erp('fleet', `<div class="page-title"><div><h1>Fleet</h1><div class="muted">${fleet.length} vehicles across 2 branches</div></div><button class="btn" data-act="toast" data-msg="Adding vehicles is disabled in this demo.">Add vehicle</button></div>
      <div class="card flush"><table class="tbl"><tr><th>Vehicle</th><th class="hide-sm">Branch</th><th>Daily rate</th><th>Status</th><th class="hide-sm">Marketplace</th></tr>
      ${fleet.map((c) => { const onRent = S().bookings.some((b) => b.car === c.id && b.status === 'on_rent'); const maint = S().maintenance.some((m) => m.car === c.id && m.from <= Date.now() + 5 * DB.DAY && m.to >= Date.now()); return `<tr><td><div class="row"><div class="thumb">${carSvg(c)}</div><div><b style="color:var(--brand-600)">${c.make} ${c.model} ${c.year}</b><div class="xs muted">${c.reg} · ${c.category}</div></div></div></td><td class="hide-sm">${c.branch}</td><td>${rs(c.daily)}</td><td>${onRent ? '<span class="badge blue">On rent</span>' : maint ? '<span class="badge amber">Service due</span>' : '<span class="badge green">Available</span>'}</td><td class="hide-sm"><span class="badge green">Listed</span></td></tr>`; }).join('')}</table></div>`);
  }

  function bCalendar(q) {
    const off = Number(q.get('o') || 0), start = DB.dayStart(Date.now()).getTime() + off * DB.DAY;
    const days = Array.from({ length: 14 }, (_, i) => start + i * DB.DAY), today = DB.dayStart(Date.now()).getTime();
    const fleet = DB.CARS.filter((c) => c.company === COMPANY);
    const cell = (c, d) => {
      const b = S().bookings.find((x) => x.car === c.id && ['pending', 'confirmed', 'ready', 'on_rent'].includes(x.status) && x.pickup < d + DB.DAY && d < x.return);
      const m = S().maintenance.find((x) => x.car === c.id && x.from < d + DB.DAY && d < x.to);
      const cls = b ? 'b-' + b.status : m ? 'b-maint' : '';
      const tip = b ? `${b.id} · ${b.customer}` : m ? m.note : 'Free';
      return `<td class="${cls}" title="${esc(tip)}" ${b ? `data-href="#/business/booking/${b.id}" style="cursor:pointer"` : ''}></td>`;
    };
    return erp('calendar', `<div class="page-title"><div><h1>Availability calendar</h1><div class="muted">Bookings and downtime over the next two weeks. Click a booking to open it.</div></div>
      <div class="row"><button class="btn sm secondary" data-act="nav" data-href="#/business/calendar?o=${off - 7}">← Earlier</button><button class="btn sm secondary" data-act="nav" data-href="#/business/calendar">Today</button><button class="btn sm secondary" data-act="nav" data-href="#/business/calendar?o=${off + 7}">Later →</button></div></div>
      <div class="card" style="overflow-x:auto"><table class="cal"><tr><th style="min-width:150px">Vehicle</th>${days.map((d) => `<th class="${d === today ? 'today' : ''}">${new Date(d).toLocaleDateString('en-GB', { weekday: 'short' })}<br>${new Date(d).getDate()}</th>`).join('')}</tr>
      ${fleet.map((c) => `<tr><td class="name"><b style="color:var(--brand-600)">${c.make} ${c.model}</b><div class="muted xs">${c.reg}</div></td>${days.map((d) => cell(c, d)).join('')}</tr>`).join('')}</table>
      <div class="legend"><span><i style="background:#ecfdf5"></i>Free</span><span><i style="background:#0f9488"></i>Booked</span><span><i style="background:#fde68a"></i>Request (held)</span><span><i style="background:#fcd34d"></i>Maintenance</span></div></div>`);
  }

  function bDrivers() {
    const ds = DB.DRIVERS.filter((d) => d.company === COMPANY);
    return erp('drivers', `<div class="page-title"><div><h1>Drivers</h1><div class="muted">Licences, availability and assigned trips</div></div></div>
      <div class="card flush"><table class="tbl"><tr><th>Driver</th><th class="hide-sm">Licence</th><th>Expires</th><th>Now</th><th class="hide-sm">Upcoming trips</th></tr>
      ${ds.map((d) => { const trips = S().bookings.filter((b) => b.driver === d.id && ['pending', 'confirmed', 'ready', 'on_rent'].includes(b.status)); const busy = trips.some((b) => b.status === 'on_rent'); return `<tr><td><b>${d.name}</b><div class="xs muted">${d.phone} · ${d.branch}</div></td><td class="hide-sm">${d.licence}</td><td><span class="badge green">${d.expires}</span></td><td>${busy ? '<span class="badge blue">On a trip</span>' : '<span class="badge green">Available</span>'}</td><td class="hide-sm">${trips.length}</td></tr>`; }).join('')}</table></div>`);
  }

  function bFinance() {
    const L = DB.ledger(COMPANY);
    const st = (k, v) => `<div class="stat"><div class="k">${k}</div><div class="v" style="font-size:1.5rem">${rs(v)}</div></div>`;
    return erp('finance', `<div class="page-title"><div><h1>Finance</h1><div class="muted">Double-entry ledger. Rental payments are advances until the booking is closed; deposits are held, never income.</div></div></div>
      <div class="grid g3">${st('Cash / bank', L.cash)}${st('Deposits held', L.deposits)}${st('Advances (unearned)', L.advances)}${st('Rental income', L.income)}${st('Commission owed to Driveza', L.commission)}${st('Refunds owed', L.refunds)}</div>
      <div class="card flush" style="margin-top:20px"><div style="padding:16px 20px"><h3 style="margin:0">Journal</h3></div><table class="tbl ledger"><tr><th>Date</th><th>Entry</th><th class="hide-sm">Debit</th><th class="hide-sm">Credit</th><th class="right">Amount</th></tr>
      ${L.entries.map((e) => `<tr><td class="small">${fmtDate(e.t)}</td><td>${esc(e.text)}</td><td class="hide-sm small muted">${e.dr}</td><td class="hide-sm small muted">${e.cr}</td><td class="right bold">${rs(e.amount)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">No entries yet.</td></tr>'}</table></div>`);
  }

  function bReports() {
    const bs = myBookings(), fleet = DB.CARS.filter((c) => c.company === COMPANY);
    const revenue = [42, 58, 51, 66, 73, 61, 80, 92, 85, 97, 104, Math.round(bs.reduce((s, b) => s + b.paid, 0) / 1000)];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const max = Math.max(...revenue);
    const util = fleet.map((c) => ({ c, u: Math.min(96, 35 + ((c.daily / 1000) * 7 + c.year) % 55) }));
    return erp('reports', `<div class="page-title"><div><h1>Reports</h1><div class="muted">Revenue, utilisation and booking performance</div></div><button class="btn secondary" data-act="toast" data-msg="CSV export is disabled in this demo.">Export CSV</button></div>
      <div class="grid g2"><div class="card"><h3>Revenue by month (Rs thousands)</h3><div class="bar-chart">${revenue.map((v) => `<div class="b" style="height:${(v / max) * 100}%"><span>${v}</span></div>`).join('')}</div><div class="bar-labels">${months.map((m) => `<span>${m}</span>`).join('')}</div></div>
      <div class="card"><h3>Fleet utilisation (last 30 days)</h3><div class="stack-sm">${util.map(({ c, u }) => `<div><div class="row between small"><span>${c.make} ${c.model}</span><b>${Math.round(u)}%</b></div><div class="meter"><i style="width:${u}%"></i></div></div>`).join('')}</div></div></div>
      <div class="grid g4" style="margin-top:16px"><div class="stat"><div class="k">Bookings (30 days)</div><div class="v">${bs.length + 41}</div></div><div class="stat"><div class="k">Acceptance rate</div><div class="v">94%</div></div><div class="stat"><div class="k">Avg. response time</div><div class="v">38m</div></div><div class="stat"><div class="k">Customer rating</div><div class="v">4.8★</div></div></div>`);
  }
  function bNotifications() { const html = erp('notifications', `<div class="page-title"><h1>Notifications</h1></div>${notesList('business')}`); DB.markRead('business'); return html; }

  // ================= DRIVER APP =================
  function phone(active, body) {
    const n = DB.unread('driver');
    const nav = (id, l, extra = '') => `<a href="#/driver${id ? '/' + id : ''}" class="${active === id ? 'on' : ''}">${l}${extra}</a>`;
    return `<div class="phone-stage"><div class="phone-copy"><div class="eyebrow" style="color:#99f6e4">Driver PWA</div><h2>Bilal's phone</h2><ul><li>Trips assigned in the Business ERP appear instantly</li><li>Pickup and return with one-tap Maps</li><li>Customer notes and car details</li><li>Trip status updates, even offline</li></ul><p style="opacity:.75;margin-top:16px;font-size:.9rem">Tip: approve a "with driver" booking in the Business ERP, then come back here.</p></div>
      <div class="phone"><div class="screen"><div class="p-top"><b>Driveza Driver</b><span class="small muted">Bilal</span></div><div class="p-body">${body}</div>
      <nav class="p-nav">${nav('', 'Today')}${nav('trips', 'Trips')}${nav('alerts', 'Alerts', n ? `<span class="dot">${n}</span>` : '')}</nav></div></div></div>`;
  }
  const myTrips = () => S().bookings.filter((b) => b.driver === DRIVER && b.status !== 'declined' && b.status !== 'cancelled');
  const tripCard = (b) => { const c = DB.car(b.car); return `<a class="card" style="display:block;color:inherit;text-decoration:none;margin-top:10px" href="#/driver/trip/${b.id}"><div class="row between"><b>${fmtDT(b.pickup)}</b><span class="badge ${b.trip === 'done' ? '' : 'teal'}">${TRIP[b.trip]}</span></div><div class="small">${c.branch} branch · ${esc(b.customer.split(' ')[0])}</div><div class="xs muted">${c.make} ${c.model} · ${c.reg}</div></a>`; };
  function dToday() {
    const t0 = DB.dayStart(Date.now()).getTime(), list = myTrips().filter((b) => b.trip !== 'done' && b.pickup < t0 + DB.DAY && b.return > t0);
    return phone('', `<h2 style="font-size:1.6rem;margin:6px 0 14px">Hi Bilal</h2><h3 style="font-size:1rem">Today's trips</h3>${list.length ? list.map(tripCard).join('') : `<div class="card" style="margin-top:10px"><b>No trips today</b><p class="small muted">Driving for Islamabad Prime Rentals. Upcoming trips are on the Trips tab.</p></div>`}`);
  }
  function dTrips(q) {
    const past = q.get('v') === 'past', list = myTrips().filter((b) => (past ? b.trip === 'done' : b.trip !== 'done'));
    return phone('trips', `<h2 style="font-size:1.4rem;margin:6px 0 12px">Trips</h2><div class="seg" style="width:100%"><button style="flex:1" class="${past ? '' : 'on'}" data-act="nav" data-href="#/driver/trips">Upcoming</button><button style="flex:1" class="${past ? 'on' : ''}" data-act="nav" data-href="#/driver/trips?v=past">Past</button></div>${list.length ? list.map(tripCard).join('') : `<div class="card muted small" style="margin-top:10px">No ${past ? 'past' : 'upcoming'} trips.</div>`}`);
  }
  function dTrip(id) {
    const b = DB.booking(id); if (!b) return phone('trips', 'Trip not found.');
    const c = DB.car(b.car), br = DB.BRANCHES[c.branch];
    const next = { assigned: ["I'm on my way", 'on_way'], on_way: ["I've arrived", 'arrived'], arrived: ['Start trip', 'in_progress'], in_progress: ['Complete trip', 'done'] }[b.trip];
    const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(br.address)}`;
    return phone('trips', `<div class="small" style="margin:4px 0 10px"><a href="#/driver/trips">← Trips</a></div>
      <div class="card"><div class="row between"><span class="xs muted">${b.id} · Islamabad Prime Rentals</span><span class="badge teal">${TRIP[b.trip]}</span></div><div style="font-size:1.25rem;font-weight:800;margin-top:6px">${fmtDT(b.pickup)}</div><div class="small muted">until ${fmtDT(b.return)}</div>
      ${next ? `<button class="btn big-btn" style="margin-top:12px" data-act="trip" data-id="${b.id}" data-to="${next[1]}">${next[0]}</button>` : `<div class="alert green" style="margin-top:12px">Trip completed. Thank you!</div>`}</div>
      <div class="card" style="margin-top:10px"><b>Customer</b><div>${esc(b.customer.split(' ')[0])}</div><div class="xs muted">Phone •••• ${esc(b.phone.slice(-4))} (shown in full 24 hours before the trip)</div></div>
      <div class="card" style="margin-top:10px"><b>Pickup</b><div class="xs muted">${c.branch} branch</div><div class="small">${br.address}</div><a class="btn secondary block sm" style="margin-top:8px" href="${maps}" target="_blank" rel="noopener">Open in Maps</a></div>
      <div class="card" style="margin-top:10px"><b>Car</b><div class="small">${c.make} ${c.model} · ${c.colour}</div><div class="bold">${c.reg}</div>${b.notes ? `<div class="small" style="background:var(--ink-50);padding:8px 10px;border-radius:8px;margin-top:8px">Customer note: ${esc(b.notes)}</div>` : ''}</div>`);
  }
  function dAlerts() { const html = phone('alerts', `<h2 style="font-size:1.4rem;margin:6px 0 12px">Alerts</h2>${S().notes.driver.map((n) => `<div class="card" style="margin-top:8px;${n.read ? '' : 'border-color:var(--brand-500)'}"><div class="small">${esc(n.text)}</div><div class="xs muted">${ago(n.t)}</div></div>`).join('') || '<div class="card muted small">No alerts.</div>'}`); DB.markRead('driver'); return html; }

  // ================= SUPER ADMIN =================
  function admin(active, body) {
    const link = (id, l) => `<a href="#/admin${id ? '/' + id : ''}" class="${active === id ? 'on' : ''}">${l}</a>`;
    return `<div class="admin-top"><div class="container inner"><span class="b">Driveza Admin</span>${link('', 'Businesses')}${link('dashboard', 'Dashboard')}<span class="spacer" style="flex:1"></span><span class="hide-sm" style="color:#cbd5e1">Platform team</span></div></div><div class="container" style="margin-top:28px;margin-bottom:60px">${body}</div>`;
  }
  function aList(q) {
    const f = q.get('f') || 'pending';
    const cos = DB.COMPANIES.map((c) => DB.company(c.id)).filter((c) => (f === 'all' ? true : c.status === f));
    const seg = (v, l) => `<button data-act="nav" data-href="#/admin?f=${v}" class="${f === v ? 'on' : ''}">${l}</button>`;
    return admin('', `<div class="page-title"><div><h1>Rental businesses</h1><div class="muted">Review applications and manage verified providers.</div></div><div class="seg">${seg('pending', 'Awaiting review')}${seg('active', 'Active')}${seg('all', 'All')}</div></div>
      <div class="card flush"><table class="tbl"><tr><th>Business</th><th class="hide-sm">Owner</th><th class="hide-sm">Docs</th><th>Status</th></tr>
      ${cos.map((c) => `<tr class="click" data-href="#/admin/tenant/${c.id}"><td><b style="color:var(--brand-600)">${c.name}</b><div class="xs muted">${c.city}</div></td><td class="hide-sm">${c.owner}<div class="xs muted">${c.ownerPhone}</div></td><td class="hide-sm">${c.docs}</td><td>${c.status === 'active' ? '<span class="badge green">Active</span>' : c.status === 'pending' ? '<span class="badge amber">Awaiting verification</span>' : '<span class="badge red">Changes requested</span>'}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Nothing here. All applications are reviewed.</td></tr>'}</table></div>`);
  }
  function aTenant(id) {
    const c = DB.company(id); if (!c.name) return admin('', 'Not found');
    const cars = DB.CARS.filter((x) => x.company === id).length;
    const docs = ['Owner CNIC', 'Business registration', 'Office lease agreement'].slice(0, c.docs);
    return admin('', `<div class="small" style="margin-bottom:10px"><a href="#/admin">← All businesses</a></div><div class="page-title"><h1>${c.name}</h1>${c.status === 'active' ? '<span class="badge green">Active</span>' : '<span class="badge amber">Awaiting verification</span>'}</div>
      <div class="detail-layout"><div class="stack"><div class="card"><h3>Business details</h3><div class="grid g2 small"><div><span class="muted">City</span><br>${c.city}</div><div><span class="muted">Owner</span><br>${c.owner} · ${c.ownerPhone}</div><div><span class="muted">On Driveza since</span><br>${c.since}</div><div><span class="muted">Vehicles listed</span><br>${cars}</div><div><span class="muted">Booking policy</span><br>${c.policy === 'instant' ? 'Instant booking' : 'Request to book'}</div><div><span class="muted">Rating</span><br>${c.rating ? c.rating + '★ (' + c.reviews + ')' : 'No reviews yet'}</div></div></div>
        <div class="card flush"><div style="padding:16px 20px"><h3 style="margin:0">Verification documents</h3><p class="xs muted">Opening a document is recorded in the audit log.</p></div><table class="tbl">${docs.map((d) => `<tr><td><b>${d}</b><div class="xs muted">${d.toLowerCase().replace(/ /g, '_')}.pdf</div></td><td class="right"><button class="btn sm secondary" data-act="toast" data-msg="Documents are placeholders in this demo.">Open</button></td></tr>`).join('')}</table></div></div>
      <div class="card"><h3>Decision</h3>${c.status === 'pending' ? `<p class="small muted" style="margin-bottom:12px">Approve once the documents match the business details.</p><button class="btn block" data-act="a-approve" data-id="${c.id}">Approve business</button><button class="btn secondary block" style="margin-top:8px" data-act="a-reject" data-id="${c.id}">Request changes</button>` : `<p class="small muted" style="margin-bottom:12px">This business is verified and can list cars on the marketplace.</p><button class="btn danger block" data-act="toast" data-msg="Suspending is disabled in this demo.">Suspend business</button>`}</div></div>`);
  }
  function aDashboard() {
    const bs = S().bookings, done = bs.filter((b) => b.status === 'completed');
    const gmv = done.reduce((s, b) => s + b.quote.total, 0);
    const st = (k, v, sub) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div><div class="xs muted">${sub}</div></div>`;
    const active = DB.COMPANIES.filter((c) => DB.company(c.id).status === 'active');
    return admin('dashboard', `<div class="page-title"><div><h1>Platform dashboard</h1><div class="muted">GMV is the value of completed marketplace bookings.</div></div></div>
      <div class="grid g4">${st('Businesses', DB.COMPANIES.length, DB.COMPANIES.length - active.length + ' awaiting review')}${st('Vehicles listed', DB.CARS.length, 'in ' + active.length + ' fleets')}${st('Customers', DB.CUSTOMERS.length + (S().user ? 0 : 0), 'with at least one booking')}${st('Bookings', bs.length, bs.filter((b) => b.status === 'on_rent').length + ' on rent now')}</div>
      <div class="grid g4" style="margin-top:16px">${st('GMV (30 days)', rs(gmv), 'completed bookings')}${st('Commission (30 days)', rs(Math.round(done.reduce((s, b) => s + b.quote.rental, 0) * 0.1)), '10% of rental')}${st('Cancellations', bs.filter((b) => b.status === 'cancelled').length, 'of all bookings')}${st('Open disputes', 0, 'none waiting')}</div>
      <div class="card flush" style="margin-top:20px"><div style="padding:16px 20px"><h3 style="margin:0">Top companies</h3></div><table class="tbl"><tr><th>Company</th><th>Bookings</th><th>Rating</th></tr>${active.map((c) => `<tr><td>${c.name}</td><td>${bs.filter((b) => DB.car(b.car).company === c.id).length}</td><td>${c.rating}★</td></tr>`).join('')}</table></div>`);
  }

  function notFound() { return `<div class="container" style="padding:80px 24px;text-align:center"><h1>Page not found</h1><p class="muted" style="margin:10px 0 20px">This demo page doesn't exist.</p><a class="btn" href="#/customer">Go to the customer app</a></div>`; }

  // ---------- render ----------
  function render() {
    const { parts, q } = parse();
    const app = ['customer', 'business', 'driver', 'admin'].includes(parts[0]) ? parts[0] : 'customer';
    const [, a, b] = parts;
    let html;
    if (app === 'customer') {
      if (!a) html = cHome();
      else if (a === 'search') html = cSearch(q);
      else if (a === 'car') html = cCar(b, q);
      else if (a === 'login') html = cLogin(q);
      else if (a === 'book') { if (!requireUser(parts.join('/') + '?' + q.toString())) return; html = cBook(b, q); }
      else if (a === 'bookings') { if (!requireUser('customer/bookings')) return; html = cBookings(); }
      else if (a === 'booking') html = cBooking(b, q);
      else if (a === 'notifications') html = cNotifications();
      else html = notFound();
    } else if (app === 'business') {
      html = !a ? bDashboard() : a === 'bookings' ? bBookings(q) : a === 'booking' ? bBooking(b) : a === 'fleet' ? bFleet() : a === 'calendar' ? bCalendar(q) : a === 'drivers' ? bDrivers() : a === 'finance' ? bFinance() : a === 'reports' ? bReports() : a === 'notifications' ? bNotifications() : notFound();
    } else if (app === 'driver') {
      html = !a ? dToday() : a === 'trips' ? dTrips(q) : a === 'trip' ? dTrip(b) : a === 'alerts' ? dAlerts() : notFound();
    } else {
      html = !a ? aList(q) : a === 'tenant' ? aTenant(b) : a === 'dashboard' ? aDashboard() : notFound();
    }
    document.title = { customer: 'Driveza', business: 'Driveza Business', driver: 'Driveza Driver', admin: 'Driveza Admin' }[app] + ' · Interactive demo by NeuroSpark AI';
    $app.innerHTML = demoBar(app) + tipBox(app) + html;
    window.scrollTo(0, 0);
  }

  // ---------- actions ----------
  const formData = (f) => Object.fromEntries(new FormData(f).entries());
  document.addEventListener('submit', (e) => {
    const f = e.target, kind = f.dataset.form; if (!kind) return;
    e.preventDefault();
    const v = formData(f);
    if (kind === 'search') {
      const t = { p: fromLocal(v.p), r: fromLocal(v.r), t: v.t, d: !!v.d, city: v.city || '' };
      if (t.r <= t.p) return toast('Return must be after pickup.');
      go('/customer/search' + tripQS(t));
    } else if (kind === 'filters') {
      const { q } = parse(); ['sort', 'budget', 'cat', 'tr'].forEach((k) => (v[k] ? q.set(k, v[k]) : q.delete(k)));
      go('/customer/search?' + q.toString());
    } else if (kind === 'quote') {
      const t = { p: fromLocal(v.p), r: fromLocal(v.r), t: v.t, d: !!v.d };
      if (t.r <= t.p) return toast('Return must be after pickup.');
      go('/customer/car/' + f.dataset.car + tripQS(t));
    } else if (kind === 'login-phone') {
      if (!/^0?3\d{2}\s?\d{7}$/.test(v.phone.replace(/[\s-]/g, '').replace(/^\+92/, '0'))) return toast('Enter a Pakistani mobile number, e.g. 0300 1234567.');
      go('/customer/login?step=code&phone=' + encodeURIComponent(v.phone) + '&next=' + encodeURIComponent(f.dataset.next));
      toast('Code sent (demo: shown on screen).');
    } else if (kind === 'login-code') {
      if (v.code !== '482913') return toast('That code is not right. Use the demo code shown.');
      const phone = f.dataset.phone, known = DB.CUSTOMERS.find((c) => c.phone.replace(/\s/g, '') === phone.replace(/\s/g, ''));
      S().user = { name: known ? known.name : 'Demo Customer', phone }; DB.save();
      toast('Signed in.');
      location.hash = f.dataset.next.replace(/^#/, '');
    } else if (kind === 'book') {
      const d = f.dataset, car = DB.car(d.car), p = Number(d.p), r = Number(d.r);
      if (!DB.available(car.id, p, r)) return toast('Sorry, this car was just booked for these dates.');
      const b = DB.createBooking({ car: car.id, customer: S().user.name, phone: S().user.phone, pickup: p, return: r, type: d.t, delivery: d.d === '1', address: v.address, notes: v.notes });
      go('/customer/booking/' + b.id + '?new=1');
    } else if (kind === 'pay') {
      const b = DB.booking(f.dataset.id), amt = Math.min(Number(v.amount), b.quote.total - b.paid);
      if (!(amt > 0)) return toast('Enter an amount.');
      b.paid += amt; DB.notify('customer', `Payment of ${rs(amt)} received for ${b.id}. Thank you!`); DB.save(); render(); toast(`Payment of ${rs(amt)} recorded in the ledger.`);
    } else if (kind === 'driver') {
      const b = DB.booking(f.dataset.id); b.driver = v.driver; b.trip = 'assigned';
      if (v.driver === DRIVER) DB.notify('driver', `Trip assigned: ${DB.car(b.car).make} ${DB.car(b.car).model} with ${b.customer}.`);
      DB.save(); render(); toast('Driver assigned. They see the trip in the Driver app.');
    }
  });

  document.addEventListener('click', (e) => {
    const row = e.target.closest('[data-href]');
    const el = e.target.closest('[data-act]');
    if (!el && row) { location.hash = row.dataset.href.replace(/^#/, ''); return; }
    if (!el) return;
    const act = el.dataset.act, id = el.dataset.id, b = id ? DB.booking(id) : null;
    const move = (status, msgCustomer, toastMsg) => { b.status = status; if (msgCustomer) DB.notify('customer', msgCustomer); DB.save(); render(); if (toastMsg) toast(toastMsg); };
    switch (act) {
      case 'nav': location.hash = el.dataset.href.replace(/^#/, ''); break;
      case 'toast': toast(el.dataset.msg); break;
      case 'reset': if (confirm('Reset the demo to its original data?')) { DB.reset(); sessionStorage.clear(); location.hash = '/customer'; render(); toast('Demo data restored.'); } break;
      case 'tip-off': sessionStorage.setItem('tip-' + el.dataset.app, 'off'); render(); break;
      case 'city': { const t = trip(new URLSearchParams()); t.city = el.dataset.city; go('/customer/search' + tripQS(t)); break; }
      case 'fill-otp': { const i = document.querySelector('input[name=code]'); i.value = ''; let k = 0; const code = el.dataset.code; const tick = setInterval(() => { i.value += code[k++]; if (k >= code.length) clearInterval(tick); }, 90); break; }
      case 'c-cancel': if (confirm('Cancel this booking? It is free until 24 hours before pickup.')) { b.status = 'cancelled'; DB.notify('business', `${b.customer} cancelled booking ${b.id}.`); DB.save(); render(); toast('Booking cancelled.'); } break;
      case 'b-approve': move('confirmed', `Islamabad Prime Rentals confirmed your booking ${b.id}.`, 'Approved. The customer has been notified.'); break;
      case 'b-decline': { const reason = prompt('Reason (shown to the customer):', 'The car is booked for a private event on these dates.'); if (reason !== null) { b.reason = reason; move('declined', `Your request ${b.id} was declined: ${reason}`, 'Request declined.'); } break; }
      case 'b-ready': move('ready', `Your car for ${b.id} is ready for pickup.`, 'Marked ready for pickup.'); break;
      case 'b-start': b.depositHeld = b.quote.deposit; move('on_rent', `Your rental ${b.id} has started. Drive safe!`, `Rental started. Deposit of ${rs(b.quote.deposit)} held.`); break;
      case 'b-complete': b.depositHeld = 0; b.trip = 'done'; move('completed', `Booking ${b.id} is closed. Your deposit has been returned.`, 'Booking closed. Income recognised, deposit returned.'); break;
      case 'trip': { b.trip = el.dataset.to; if (b.trip === 'in_progress' && ['confirmed', 'ready'].includes(b.status)) { b.status = 'on_rent'; b.depositHeld = b.quote.deposit; } DB.notify('business', `Driver Bilal: ${b.id} is now "${TRIP[b.trip]}".`); DB.save(); render(); toast('Status sent to the rental company.'); break; }
      case 'a-approve': { const c = S().companies.find((x) => x.id === id); c.status = 'active'; DB.notify('admin', `${DB.company(id).name} approved.`); DB.save(); render(); toast(`${DB.company(id).name} is verified and can now list cars.`); break; }
      case 'a-reject': { const reason = prompt('What should the business fix?', 'The CNIC image is unreadable. Please upload a clearer copy.'); if (reason !== null) toast('Change request sent to the business.'); break; }
    }
  });

  window.addEventListener('hashchange', render);
  render();
})();
