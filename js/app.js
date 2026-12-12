(() => {
  'use strict';
  const { STR, CATS, VIBES, TAGS, TAG_PRIORITY, MUST, CUISINES, DISTRICTS, PRICE, BRAND_PRICE } = window.I18N;
  const PICKS_RAW = window.PLACES || [];
  const PICKS_AR = window.PLACES_AR || {};
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PAGE = 40;

  // Editor's picks → category (for styling & vibe matching)
  const PICK_CAT = {
    turaif: 'heritage', bujairi: 'restaurant', masmak: 'heritage', museum: 'museum', murabba: 'heritage', zal: 'heritage', skybridge: 'viewpoint',
    globe: 'restaurant', edge: 'viewpoint', wadihanifa: 'park', namar: 'park', kapark: 'park', salam: 'park', boulevard: 'themepark', bworld: 'themepark',
    viariyadh: 'mall', kafd: 'attraction', riyadhfront: 'mall', dq: 'park', kfnl: 'library', kapl: 'library', brew92: 'cafe', elixir: 'cafe',
    camelstep: 'cafe', halfmillion: 'cafe', overdose: 'cafe', barns: 'cafe', arabica: 'cafe', najd: 'restaurant', lusin: 'restaurant', myazu: 'restaurant',
    mamanoura: 'restaurant', romansiah: 'restaurant', albaik: 'fastfood', burgerboutique: 'restaurant', burjalhamam: 'restaurant', takya: 'restaurant',
    villamamas: 'restaurant', saadeddin: 'dessert', mado: 'dessert', riyadhpark: 'mall', snowcity: 'icerink', jax: 'gallery', tahlia: 'attraction',
    camelmarket: 'heritage', thumamah: 'park', redsand: 'viewpoint'
  };
  const OLD_VIBE = { study: 'study', family: 'family', hangout: 'hangout', new: 'new', tourist: 'culture', food: 'food', outdoors: 'outdoors' };
  const COVERS = [['#FFD8B8', '#F29D6B'], ['#FCE3A7', '#E7B84A'], ['#CFE8DC', '#71B39A'], ['#D9E4FF', '#8EA6F0'], ['#F6D3E1', '#DE8AAE'], ['#E9DCCB', '#BF9A6E'], ['#D5EEF0', '#6DB8C0'], ['#E6DBF7', '#A68AD8']];

  // ---------- Storage & state ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('mashwar:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('mashwar:' + k, JSON.stringify(v)); } catch { } }
  };
  const migrateSaved = ids => ids.map(id => /^(pick:|[nwr]\d)/.test(id) ? id : 'pick:' + id);
  const S = {
    lang: store.get('lang', (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en'),
    vibe: store.get('vibe2', 'cafes'), genre: null, openNow: false, prices: new Set(), maxKm: 0, kind: 'all', must: new Set(),
    q: '', sort: 'near', view: 'explore', shown: PAGE,
    saved: new Set(migrateSaved(store.get('saved', []))),
    loc: store.get('loc', null), loaded: false, loadFailed: false
  };
  if (!VIBES.some(v => v.id === S.vibe)) S.vibe = 'cafes';
  if (!S.loc) S.loc = { lat: 24.6950, lng: 46.6850, label: 'Al Olaya', src: 'default' };
  if (S.loc.label === 'Olaya') S.loc.label = 'Al Olaya';

  // ---------- i18n helpers ----------
  const isAr = () => S.lang === 'ar';
  const t = (k, ...a) => { const v = STR[S.lang][k] ?? STR.en[k]; return typeof v === 'function' ? v(...a) : v; };
  const hasAr = s => /[؀-ۿ]/.test(s || '');
  const catName = c => (CATS[c] || CATS.attraction)[isAr() ? 'ar' : 'en'];
  const tagTxt = k => TAGS[k] ? TAGS[k][isAr() ? 2 : 1] : k;
  const priceTxt = v => PRICE[v][S.lang] || PRICE[v].en;
  const districtName = key => { const d = DISTRICTS.find(x => x[0] === key); return d ? (isAr() ? d[1] : d[0]) : key; };
  const locName = () => S.loc.src === 'gps' ? t('nearYou') : districtName(S.loc.label);
  const vibeTxt = v => v[S.lang] || v.en;
  const pickAr = (p, f) => isAr() && PICKS_AR[p.pick.id] && PICKS_AR[p.pick.id][f] != null ? PICKS_AR[p.pick.id][f] : p.pick[f];
  const dispName = p => isAr() ? (p.ar || p.name) : (p.en || p.name);
  const altName = p => { const a = isAr() ? (p.en || (hasAr(p.name) ? null : p.name)) : (p.ar || (hasAr(p.name) ? p.name : null)); return a && a !== dispName(p) ? a : ''; };
  const norm = s => (' ' + (s || '').toLowerCase()).replace(/(\s)(al[\s-]|el[\s-]|ال)/g, '$1').replace(/[ً-ٰٟـ]/g, '').replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]/gu, '').replace(/^(al|ال)/, '');
  const normQ = s => (s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/-/g, '');

  // ---------- Places model ----------
  let ALL = [];          // every place (picks + OSM)
  let BY_ID = new Map();
  const brandCount = new Map();

  function fromPick(r) {
    const c = PICK_CAT[r.id] || 'attraction';
    const vibes = new Set(r.vibes.map(v => OLD_VIBE[v] || v));
    if (c === 'cafe') vibes.add('cafes');
    if (c === 'icerink' || c === 'themepark') vibes.add('fun');
    if (c === 'dessert') vibes.add('desserts');
    if ((r.tags || []).includes('late')) vibes.add('late');
    return {
      id: 'pick:' + r.id, src: 'pick', pick: r, name: r.name, en: r.name, ar: r.ar, c, lat: r.lat, lng: r.lng,
      tags: [...(r.tags || [])], price: r.price, est: false, gem: !!r.gem, chain: !!r.chain, emoji: r.emoji, cuisine: r.cuisine || '',
      vibes, hoursRaw: null, branches: null
    };
  }
  // Many listings pack both names into one: "Dunkin' - دانكن", "Al Ghadeer walking area ممشى الغدير".
  const AR_RUN = /^([؀-ۿ][؀-ۿ\s\d.'’()]*)$/;
  function splitName(n) {
    const parts = n.split(/\s+[-|–—·:]\s+|\s*\|\s*|\s{2,}/).map(s => s.trim()).filter(Boolean);
    if (parts.length === 2 && hasAr(parts[0]) !== hasAr(parts[1])) return hasAr(parts[0]) ? { ar: parts[0], en: parts[1] } : { ar: parts[1], en: parts[0] };
    const m = n.match(/^([^؀-ۿ]*[A-Za-z][^؀-ۿ]*?)\s*([؀-ۿ].*)$/);
    if (m && AR_RUN.test(m[2].trim()) && !hasAr(m[1])) return { en: m[1].trim().replace(/[-|–:]$/, '').trim(), ar: m[2].trim() };
    return hasAr(n) ? { ar: n, en: null } : { en: n, ar: null };
  }
  function fromOsm(o) {
    const cat = CATS[o.c] ? o.c : 'attraction';
    const sp = o.en || o.ar ? { en: o.en || (hasAr(o.n) ? null : o.n), ar: o.ar || (hasAr(o.n) ? o.n : null) } : splitName(o.n);
    const p = {
      id: o.id, src: o.id[0] === 'o' ? 'ov' : 'osm', q: o.q || 0, name: o.n, en: sp.en, ar: sp.ar, c: cat,
      lat: o.y, lng: o.x, tags: [...(o.t || [])], hoursRaw: o.h || null, cuisine: o.cu || '', brand: o.b || null,
      web: o.w || null, phone: o.ph || null, ig: o.ig || null, suburb: o.s || null, emoji: CATS[cat].e, chain: !!o.b, gem: false,
      vibes: new Set(CATS[cat].v)
    };
    p.brandKey = p.brand ? norm(p.brand) : null;
    const bp = BRAND_PRICE[p.brandKey] ?? BRAND_PRICE[norm(p.en || '')] ?? BRAND_PRICE[norm(p.name)];
    p.price = bp != null ? bp : CATS[cat].p; p.est = true;
    if (cat === 'cafe' && p.tags.includes('wifi')) p.vibes.add('study');
    return p;
  }
  function finishPlace(p) {
    p.hours = window.Hours.parse(p.hoursRaw);
    if (window.Hours.isLate(p.hours)) { p.vibes.add('late'); if (!p.tags.includes('late') && !p.tags.includes('h24')) p.tags.push('late'); }
    if (p.tags.includes('h24')) p.vibes.add('late');
    p.search = null;
  }

  // Merge editor's picks with the matching OpenStreetMap entries (same place) or brand branches (chains).
  const GENERIC = new Set(['palace', 'fort', 'fortress', 'castle', 'park', 'garden', 'cafe', 'coffee', 'restaurant', 'museum', 'centre', 'center', 'mall', 'tower', 'district', 'street', 'national', 'king', 'riyadh', 'library', 'public',
    'قصر', 'قلعة', 'حديقة', 'منتزه', 'مقهى', 'كافيه', 'مطعم', 'متحف', 'مركز', 'مول', 'برج', 'حي', 'شارع', 'الوطني', 'الملك', 'الرياض', 'مكتبة', 'العامة'].map(w => norm(w)));
  const wordKeys = p => [p.name, p.en, p.ar].filter(Boolean).flatMap(s => s.toLowerCase().split(/[\s\-–·,|]+/)).map(w => norm(w)).filter(w => w.length >= 4 && !GENERIC.has(w));
  function mergePicks(picks, osm) {
    const nameKeys = p => [p.name, p.en, p.ar].filter(Boolean).map(norm).filter(k => k.length >= 3);
    const keysOf = o => o._keys || (o._keys = nameKeys(o));
    for (const pk of picks) {
      const keys = nameKeys(pk);
      if (pk.chain) {
        const branches = osm.filter(o => !o.hidden && (keys.includes(o.brandKey) || keysOf(o).some(k => keys.includes(k))));
        if (branches.length) {
          pk.brandKey = branches[0].brandKey || norm(branches[0].name);
          pk.branches = branches;
          branches.forEach(b => { b.hidden = true; b.owner = pk; });
        }
        continue;
      }
      const toks = wordKeys(pk);
      let best = null, bestD = 0.4;
      for (const o of osm) {
        if (o.hidden || Math.abs(o.lat - pk.lat) > 0.005 || Math.abs(o.lng - pk.lng) > 0.005) continue;
        const ok = keysOf(o).some(a => keys.some(b => a.includes(b) || b.includes(a))) || wordKeys(o).some(w => toks.includes(w));
        if (!ok) continue;
        const d = km(pk, o); if (d < bestD) { best = o; bestD = d; }
      }
      if (best) {
        best.hidden = true; pk.osm = best;
        pk.web = best.web; pk.phone = best.phone; pk.ig = best.ig;
        if (best.c === pk.c) {   // same kind of place → its hours & amenities apply
          pk.hoursRaw = best.hoursRaw;
          pk.osmTags = best.tags.filter(x => !pk.tags.includes(x));
          pk.tags.push(...pk.osmTags);
        }
      }
    }
  }

  function buildIndex() {
    BY_ID = new Map(ALL.map(p => [p.id, p]));
    brandCount.clear();
    for (const p of ALL) {
      const k = p.brandKey; if (!k) continue;
      brandCount.set(k, (brandCount.get(k) || 0) + (p.branches ? p.branches.length : 1));
    }
    computeDistances();
  }

  // ---------- Geo helpers ----------
  function km(a, b) {
    const R = 6371, r = x => x * Math.PI / 180;
    const dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng);
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function computeDistances() {
    for (const p of ALL) {
      if (p.branches && p.branches.length) {
        let best = null; for (const b of p.branches) { b.d = km(S.loc, b); if (!best || b.d < best.d) best = b; }
        p.d = best.d; p.near = best;
      } else p.d = p.chain && p.src === 'pick' ? null : km(S.loc, p);
    }
  }
  const coords = p => p.near || p;
  const fmtKm = d => d == null ? t('branches') : d < 1 ? `${Math.round(d * 1000)} ${t('m')}` : `${d < 10 ? d.toFixed(1) : Math.round(d)} ${t('km')}`;
  const driveMin = d => d == null ? null : Math.round(d * 1.35 / (d > 30 ? 85 : 40) * 60 + 4);
  const fmtDrive = d => { const m = driveMin(d); if (m == null) return t('nearestBranch'); return m < 60 ? t('driveMin', m) : t('driveHr', (m / 60).toFixed(m < 120 ? 1 : 0)); };

  // ---------- Hours helpers ----------
  const fmtTime = min => {
    min = ((min % 1440) + 1440) % 1440;
    let h = Math.floor(min / 60); const m = min % 60; const ap = h < 12 ? t('am') : t('pm'); h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, '0')} ${ap}`;
  };
  function hoursStatus(p) {
    const st = window.Hours.status(p.hours, NOW);
    if (!st) return null;
    if (st.always) return { open: true, text: t('open24'), short: t('open24') };
    if (st.open) return { open: true, text: t('openUntil', fmtTime(st.closes)), short: t('openUntil', fmtTime(st.closes)) };
    if (st.never) return { open: false, text: t('closedToday'), short: t('closedShort') };
    const time = fmtTime(st.opensMin);
    const text = st.opensDay === 0 ? t('closedOpens', time) : t('closedOpensDay', st.opensDay === 1 ? t('tomorrow') : t('dayNames')[(NOW.day + st.opensDay) % 7], time);
    return { open: false, text, short: text };
  }
  let NOW = window.Hours.riyadhNow();
  setInterval(() => { NOW = window.Hours.riyadhNow(); }, 60000);

  // ---------- Search, price, cuisine ----------
  function searchText(p) {
    if (p.search) return p.search;
    const parts = [p.name, p.en, p.ar, p.brand, p.suburb, p.cuisine, CATS[p.c]?.en, CATS[p.c]?.ar, ...p.tags.flatMap(k => [k, TAGS[k]?.[1], TAGS[k]?.[2]])];
    if (p.pick) { const a = PICKS_AR[p.pick.id] || {}; parts.push(p.pick.cat, p.pick.district, ...(p.pick.best || []), a.cat, a.district, a.cuisine, ...(a.best || [])); }
    for (const c of CUISINES) if (c[3].test(p.cuisine)) parts.push(c[1], c[2]);
    return (p.search = normQ(parts.filter(Boolean).join(' ')));
  }
  const cuisineLabel = p => {
    if (p.pick) return pickAr(p, 'cuisine') || '';
    if (!p.cuisine) return '';
    const out = [];
    for (const tok of p.cuisine.split(/[;,]/).map(s => s.trim()).filter(Boolean)) {
      const g = CUISINES.find(c => c[3].test(tok));
      const label = g ? (isAr() ? g[2] : g[1]) : tok.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());
      if (!out.includes(label)) out.push(label);
    }
    return out.slice(0, 3).join(' · ');
  };
  const coverOf = p => { const [a, b] = COVERS[(CATS[p.c] || CATS.attraction).g % COVERS.length]; return `linear-gradient(140deg,${a},${b})`; };
  const priceHTML = p => p.price === 0 ? `<b>${priceTxt(0)[0]}</b>` : `<b>${'$'.repeat(p.price)}</b><i>${'$'.repeat(4 - p.price)}</i>`;

  // ---------- Genres (contextual chips per mood) ----------
  const G = {
    cat: (keys, en, ar) => ({ key: 'c:' + keys.join('+'), en, ar, test: p => keys.includes(p.c) }),
    tag: k => ({ key: 't:' + k, en: `${TAGS[k][0]} ${TAGS[k][1]}`, ar: `${TAGS[k][0]} ${TAGS[k][2]}`, test: p => p.tags.includes(k) }),
    one: c => ({ key: 'c:' + c, en: `${CATS[c].e} ${CATS[c].en}`, ar: `${CATS[c].e} ${CATS[c].ar}`, test: p => p.c === c }),
    cu: c => ({ key: 'cu:' + c[0], en: c[1], ar: c[2], test: p => c[3].test(p.cuisine || '') })
  };
  const FUN = ['cinema', 'bowling', 'padel', 'arcade', 'escape', 'karting', 'trampoline', 'icerink', 'billiards', 'minigolf', 'climbing', 'themepark', 'waterpark', 'golf', 'tennis', 'theatre', 'archery'];
  const GENRES = {
    cafes: [G.tag('specialty'), G.tag('wifi'), G.tag('outdoor'), G.tag('drive'), G.tag('h24'), G.tag('late')],
    hangout: [G.one('cafe'), G.one('mall'), G.cat(['dessert', 'icecream'], '🍨 Desserts', '🍨 حلويات'), G.cat(FUN, '🎳 Games & activities', '🎳 ألعاب وأنشطة'), G.one('shisha'), G.cat(['viewpoint', 'attraction'], '🌆 Views & landmarks', '🌆 إطلالات ومعالم')],
    late: [G.one('cafe'), G.cat(['restaurant', 'fastfood', 'foodcourt'], '🍽️ Food', '🍽️ أكل'), G.cat(['dessert', 'icecream', 'bakery'], '🍨 Sweets', '🍨 حلويات'), G.one('shisha'), G.tag('h24')],
    study: [G.one('library'), G.one('cowork'), G.cat(['cafe'], '📶 Wi-Fi cafés', '📶 مقاهي فيها واي فاي'), G.one('books')],
    food: [G.one('fastfood'), ...CUISINES.map(G.cu)],
    desserts: [G.one('dessert'), G.one('icecream'), G.one('bakery'), G.one('juice')],
    fun: FUN.map(G.one),
    family: [G.one('park'), G.one('mall'), G.cat(['museum', 'heritage'], '🏛️ Museums & heritage', '🏛️ متاحف وتراث'), G.cat(['themepark', 'waterpark', 'zoo'], '🎢 Theme parks & zoos', '🎢 ملاهي وحدائق حيوان'), G.cat(['cinema', 'arcade', 'trampoline', 'minigolf', 'icerink', 'bowling'], '🕹️ Indoor fun', '🕹️ ألعاب داخلية')],
    outdoors: [G.one('park'), G.one('viewpoint'), G.cat(['golf', 'equestrian', 'padel', 'tennis'], '🏃 Active', '🏃 رياضة')],
    culture: [G.one('museum'), G.one('heritage'), G.one('gallery'), G.one('attraction'), G.one('theatre')],
    new: [G.cat(['escape', 'karting', 'climbing', 'archery', 'equestrian', 'icerink'], '⚡ Adventures', '⚡ مغامرات'), G.cat(['gallery', 'heritage', 'books'], '🎨 Art & heritage', '🎨 فن وتراث')],
    all: [G.one('cafe'), G.one('restaurant'), G.one('fastfood'), G.one('park'), G.one('mall'), G.cat(['dessert', 'icecream', 'bakery'], '🍨 Sweets', '🍨 حلويات'), G.cat(FUN, '🎳 Fun', '🎳 وناسة'), G.cat(['museum', 'heritage', 'gallery', 'attraction'], '🏛️ Culture', '🏛️ ثقافة')]
  };
  const genreDefs = () => GENRES[S.vibe] || [];

  // ---------- Filtering ----------
  function baseList() {
    let L = ALL.filter(p => !p.hidden);
    if (S.view === 'saved') return L.filter(p => S.saved.has(p.id));
    if (S.vibe !== 'all') L = L.filter(p => p.vibes.has(S.vibe));
    return L;
  }
  function applyFilters(L, { skipGenre } = {}) {
    if (!skipGenre && S.genre) { const g = genreDefs().find(x => x.key === S.genre); if (g) L = L.filter(g.test); }
    if (S.openNow) L = L.filter(p => hoursStatus(p)?.open);
    if (S.prices.size) L = L.filter(p => S.prices.has(p.price));
    if (S.maxKm) L = L.filter(p => p.d == null || p.d <= S.maxKm);
    if (S.kind === 'pop') L = L.filter(p => p.chain || (p.pick && !p.gem));
    if (S.kind === 'indie') L = L.filter(p => !p.chain && (p.src !== 'pick' || p.gem));
    if (S.must.size) L = L.filter(p => [...S.must].every(k => p.tags.includes(k)));
    const q = normQ(S.q.trim());
    if (q) { const words = q.split(/\s+/); L = L.filter(p => { const s = searchText(p); return words.every(w => s.includes(w)); }); }
    return L;
  }
  const richness = p => p.tags.length + (p.hours ? 2 : 0) + (p.web || p.phone ? 1 : 0) + (p.tags.includes('specialty') ? 3 : 0) + (altName(p) ? 0.5 : 0) + (p.q || 0) / 4;
  function sortList(L) {
    const dist = p => p.d == null ? 3.5 : p.d;
    if (S.sort === 'near') return L.sort((a, b) => dist(a) - dist(b) || (b.src === 'pick') - (a.src === 'pick'));
    const score = p => (p.src === 'pick' ? -12 : 0) - richness(p) + Math.min(dist(p), 40) / 4;
    return L.sort((a, b) => score(a) - score(b));
  }
  function groupChains(L) {
    const out = [], seen = new Map();
    for (const p of L) {
      const k = p.brandKey;
      if (!k) { out.push({ p, more: p.branches ? p.branches.length - 1 : 0 }); continue; }
      if (seen.has(k)) { seen.get(k).more++; continue; }
      const e = { p, more: p.branches ? p.branches.length - 1 : 0 }; seen.set(k, e); out.push(e);
    }
    return out;
  }
  // When searching, places whose *name* matches come before ones that only match in their details.
  function rankByName(L) {
    const q = normQ(S.q.trim()); if (!q) return L;
    const hit = p => { const n = normQ([p.name, p.en, p.ar, p.brand].filter(Boolean).join(' ')); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : q.split(/\s+/).every(w => n.includes(w)) ? 2 : 3; };
    return L.map((p, i) => [hit(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  }
  const results = () => groupChains(rankByName(sortList(applyFilters(baseList()))));
  const activeFilterCount = () => S.prices.size + (S.maxKm ? 1 : 0) + (S.kind !== 'all' ? 1 : 0) + S.must.size + (S.sort !== 'near' ? 1 : 0);

  // ---------- Rendering ----------
  let toastT;
  const toast = msg => { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); };
  const tick = () => { try { if (navigator.userActivation?.hasBeenActive && navigator.vibrate) navigator.vibrate(8); } catch { } };
  const icon = {
    bookmark: on => `<svg viewBox="0 0 24 24"><path fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/></svg>`,
    share: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    gmaps: '<svg class="gm-mark" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Z"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>',
    filter: '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 6h16M7 12h10M10 18h4"/></svg>'
  };

  function applyLang() {
    const html = document.documentElement;
    html.lang = S.lang; html.dir = isAr() ? 'rtl' : 'ltr';
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $('#locLabel').textContent = locName();
  }
  function renderVibes() {
    $('#vibes').innerHTML = VIBES.map(v => {
      const [title, sub] = vibeTxt(v);
      return `<button class="vibe${S.vibe === v.id && S.view !== 'saved' ? ' on' : ''}" role="tab" aria-selected="${S.vibe === v.id}" data-vibe="${v.id}">
        <span class="ve">${v.e}</span><span><div class="vt">${esc(title)}</div><div class="vs">${esc(sub)}</div></span></button>`;
    }).join('');
    const v = vibeTxt(VIBES.find(x => x.id === S.vibe) || VIBES[0]);
    $('#heroTitle').textContent = S.view === 'saved' ? t('savedH') : v[2];
    $('#heroSub').textContent = S.view === 'saved' ? t('savedSub') : v[3];
  }
  const chip = (label, on, attrs, cls = '') => `<button class="chip${on ? ' on' : ''}${cls ? ' ' + cls : ''}" ${attrs}>${label}</button>`;
  function renderChips() {
    const n = activeFilterCount();
    let html = `<button class="chip filter-chip${n ? ' on' : ''}" id="openFilters">${icon.filter}<span>${t('filters')}</span>${n ? `<b>${n}</b>` : ''}</button>`;
    html += chip(`<span class="dot-live"></span>${t('openNow')}`, S.openNow, 'data-open="1"', 'open-chip');
    if (S.view !== 'saved') {
      const base = applyFilters(baseList(), { skipGenre: true });
      const defs = genreDefs().filter(g => base.some(g.test) || g.key === S.genre);
      if (defs.length) html += '<span class="chip-sep"></span>' + defs.map(g => chip(esc(isAr() ? g.ar : g.en), S.genre === g.key, `data-genre="${esc(g.key)}"`)).join('');
    }
    $('#chipRow').innerHTML = html;
  }
  function renderPicks() {
    const show = S.view === 'explore' && !S.q.trim() && !S.genre && !S.openNow && !activeFilterCount();
    const picks = show ? sortList(baseList().filter(p => p.src === 'pick')).slice(0, 12) : [];
    $('#picksWrap').hidden = !picks.length;
    if (!picks.length) return;
    $('#picks').innerHTML = picks.map(p => `
      <button class="pickcard" data-id="${esc(p.id)}">
        <div class="pick-cover${coverCls(p)}" style="background:${coverOf(p)}">${logoImg(p)}<span class="em">${p.emoji}</span>${p.gem ? `<span class="badge gem">${t('gem')}</span>` : ''}</div>
        <div class="pick-body"><div class="pick-name">${esc(dispName(p))}</div>
        <div class="pick-meta">${esc(pickAr(p, 'cat'))} · ${fmtKm(p.d)}</div>
        <div class="pick-best">${esc((pickAr(p, 'best') || [])[0] || '')}</div></div>
      </button>`).join('');
  }
  function cardTags(p) {
    const pri = TAG_PRIORITY[S.vibe] || TAG_PRIORITY.all;
    const tags = [...p.tags].filter(k => TAGS[k]).sort((a, b) => (pri.indexOf(a) + 1 || 99) - (pri.indexOf(b) + 1 || 99));
    const out = [];
    const cl = cuisineLabel(p); if (cl) out.push(`<span class="tag">🍴 ${esc(cl)}</span>`);
    for (const k of tags) out.push(`<span class="tag">${TAGS[k][0]} ${esc(tagTxt(k))}</span>`);
    return out.slice(0, 3).join('');
  }
  function cardHTML({ p, more }, i) {
    const st = hoursStatus(p);
    const badge = p.src === 'pick' ? `<span class="badge pick">${t('pick')}</span>` : '';
    return `<li class="card" data-id="${esc(p.id)}" style="animation-delay:${Math.min(i % PAGE, 10) * 25}ms" tabindex="0" role="button" aria-label="${esc(dispName(p))}">
      <div class="cover${coverCls(p)}" style="background:${coverOf(p)}">${logoImg(p)}<span class="em">${p.emoji}</span></div>
      <div class="card-main">
        <div class="card-top">
          <div style="min-width:0"><h3>${esc(dispName(p))}</h3>${altName(p) ? `<div class="alt">${esc(altName(p))}</div>` : ''}</div>
          <button class="save-mini${S.saved.has(p.id) ? ' on' : ''}" data-save="${esc(p.id)}" aria-label="${esc(t('saveAria', dispName(p)))}">${icon.bookmark(S.saved.has(p.id))}</button>
        </div>
        <div class="meta">
          <span>${esc(p.pick ? pickAr(p, 'cat') : catName(p.c))}</span><span class="dot"></span>
          <span>${fmtKm(p.d)}</span><span class="dot"></span>
          <span class="price${p.est ? ' est' : ''}" dir="ltr">${priceHTML(p)}</span>
        </div>
        ${st || badge || more ? `<div class="meta2">${st ? `<span class="hours ${st.open ? 'open' : 'closed'}">● ${esc(st.short)}</span>` : ''}${badge}${more > 0 ? `<span class="branches">${t('branchesN', more)}</span>` : ''}</div>` : ''}
        <div class="tags">${cardTags(p)}</div>
      </div></li>`;
  }
  let lastResults = [];
  function renderList(keepShown) {
    if (!keepShown) S.shown = PAGE;
    lastResults = results();
    const n = lastResults.length;
    $('#count').textContent = t('count', n) + (S.loc.src === 'gps' ? t('nearMe') : t('near', districtName(S.loc.label)));
    $('#loadNote').hidden = S.loaded && !S.loadFailed;
    $('#loadNote').textContent = S.loadFailed ? t('loadFail') : t('loadingAll');
    $('#empty').hidden = n > 0;
    $('#emptyText').textContent = S.view === 'saved' && !S.saved.size ? t('emptySaved') : S.openNow ? t('emptyOpen') : t('empty');
    $('#list').innerHTML = lastResults.slice(0, S.shown).map(cardHTML).join('');
    $('#sentinel').hidden = S.shown >= n;
    $('#savedCount').textContent = S.saved.size || '';
  }
  function appendMore() {
    if (S.shown >= lastResults.length) return;
    const from = S.shown; S.shown += PAGE;
    $('#list').insertAdjacentHTML('beforeend', lastResults.slice(from, S.shown).map((x, i) => cardHTML(x, from + i)).join(''));
    $('#sentinel').hidden = S.shown >= lastResults.length;
  }
  function render() { applyLang(); renderVibes(); renderChips(); renderPicks(); renderList(); }
  function refresh() { renderChips(); renderPicks(); renderList(); }

  // ---------- Logos (self-hosted copies of each place's own site icon; see tools/fetch-logos.sh, build-logos.ps1, assign-logos.sql) ----------
  let LOGOS = {};
  function logoOf(p) {
    if (p._logo !== undefined && p._logoV === LOGOS) return p._logo;
    const srcs = [p, p.osm, ...(p.branches || [])].filter(Boolean);
    const hit = srcs.map(x => LOGOS[x.id]).find(Boolean);
    p._logoV = LOGOS; return (p._logo = hit ? 'logos/' + hit : '');
  }
  const logoImg = p => { const s = logoOf(p); return s ? `<img class="lg" src="${s}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.remove('has-logo');this.remove()">` : ''; };
  const coverCls = p => logoOf(p) ? ' has-logo' : '';

  // ---------- Detail sheet ----------
  let current = null, currentSurprise = false;
  const osmUrl = id => `https://www.openstreetmap.org/${{ n: 'node', w: 'way', r: 'relation' }[id[0]]}/${id.slice(1)}`;
  const googleUrl = p => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.chain ? `${p.en || p.name} Riyadh` : `${p.en || p.name}, Riyadh`)}`;
  const dirUrl = p => { const c = coords(p); return `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`; };

  function hoursTable(p) {
    if (!p.hours || p.hours.always) return '';
    const names = t('dayNames');
    const rows = p.hours.week.map((iv, d) => `<div class="hrow${d === NOW.day ? ' today' : ''}"><span>${d === NOW.day ? t('today') : names[d]}</span><span dir="ltr">${iv.length ? iv.map(([a, b]) => `${fmtTime(a)} – ${fmtTime(b)}`).join(', ') : t('closedDay')}</span></div>`);
    // Start the week on Saturday in Arabic, Monday in English
    const order = isAr() ? [5, 6, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6];
    return `<div class="section-t">${t('hoursH')}</div><div class="hours-table">${order.map(i => rows[i]).join('')}</div>`;
  }
  function openPlace(id, fromSurprise) {
    const p = BY_ID.get(id); if (!p) return;
    current = p; currentSurprise = !!fromSurprise;
    const st = hoursStatus(p), [pl, pr] = priceTxt(p.price), on = S.saved.has(p.id);
    const isPick = p.src === 'pick';
    const best = isPick ? (pickAr(p, 'best') || []) : [];
    const tip = isPick ? pickAr(p, 'tip') : null;
    const sub = isPick ? `${pickAr(p, 'cat')} · ${p.chain ? t('branches') : pickAr(p, 'district')}` : `${catName(p.c)}${p.suburb ? ' · ' + p.suburb : ''}`;
    const cl = cuisineLabel(p);
    const total = p.brandKey ? brandCount.get(p.brandKey) || 0 : 0;
    const srcPlace = p.src === 'pick' ? (p.osm || p.near) : p;
    const osmId = srcPlace && srcPlace.src === 'osm' ? srcPlace.id : null;
    const noteUrl = `https://www.openstreetmap.org/note/new#map=19/${coords(p).lat}/${coords(p).lng}`;
    const tags = p.tags.filter(k => TAGS[k]);
    const badges = [isPick ? `<span class="badge pick">${t('pick')}</span>` : '', p.gem ? `<span class="badge gem">${t('gem')}</span>` : '',
      p.chain ? `<span class="badge pop">${t('chain')}</span>` : (!isPick ? `<span class="badge gem">${t('indie')}</span>` : '')].join('');
    const contacts = [
      `<a class="mini-btn" href="${dirUrl(p)}" target="_blank" rel="noopener">🧭 ${t('directions')}</a>`,
      p.phone ? `<a class="mini-btn" href="tel:${esc(p.phone.replace(/\s/g, ''))}">📞 ${t('call')}</a>` : '',
      p.web ? `<a class="mini-btn" href="${esc(/^https?:/.test(p.web) ? p.web : 'https://' + p.web)}" target="_blank" rel="noopener">🌐 ${t('website')}</a>` : '',
      p.ig ? `<a class="mini-btn" href="${esc(/^https?:/.test(p.ig) ? p.ig : 'https://instagram.com/' + p.ig.replace(/^@/, ''))}" target="_blank" rel="noopener">📸 ${t('instagram')}</a>` : ''
    ].join('');
    $('#sheetBody').innerHTML = `
      <div class="d-hero${coverCls(p)}" style="background:${coverOf(p)}">
        <div class="d-badges">${badges}</div>
        <button class="d-close" data-close aria-label="${t('close')}">✕</button>
        ${logoImg(p)}<span class="em">${p.emoji}</span>
      </div>
      ${fromSurprise ? `<div class="cuisine-pill" style="margin:0 0 10px">${t('surprisePick')}</div>` : ''}
      <h2 class="d-title" id="sheetTitle">${esc(dispName(p))}</h2>
      ${altName(p) ? `<div class="d-ar">${esc(altName(p))}</div>` : ''}
      <div class="d-sub">${esc(sub)}</div>
      <div class="pill-row">${cl ? `<span class="cuisine-pill">🍴 ${esc(cl)}</span>` : ''}${total > 1 ? `<span class="cuisine-pill">🔗 ${t('branchesOf', total)}</span>` : ''}</div>
      <div class="stats">
        <div class="stat"><div class="k">${t('kDist')}</div><div class="v">${p.d == null ? t('citywide') : fmtKm(p.d)}</div><div class="s">${fmtDrive(p.d)}</div></div>
        <div class="stat"><div class="k">${t('kPrice')}</div><div class="v" dir="auto">${esc(pl)}</div><div class="s">${esc(pr)}${p.price ? t('pp') : ''}${p.est ? ` · ${t('est')}` : ''}</div></div>
        ${st ? `<div class="stat"><div class="k">${t('kHours')}</div><div class="v sm ${st.open ? 'ok' : 'no'}">${esc(st.open ? t('openShort') : t('closedShort'))}</div><div class="s">${esc(st.text.replace(/^[^·]*·\s*/, ''))}</div></div>`
        : isPick ? `<div class="stat"><div class="k">${t('kTime')}</div><div class="v sm">${esc(pickAr(p, 'time') || t('anytime'))}</div></div>`
        : `<div class="stat"><div class="k">${t('kHours')}</div><div class="v sm muted">—</div><div class="s">${t('noHours')}</div></div>`}
      </div>
      ${best.length ? `<div class="section-t">${t('why')}</div><ul class="best">${best.map(b => `<li><span class="ck">✓</span><span>${esc(b)}</span></li>`).join('')}</ul>` : ''}
      <div class="section-t">${t('expect')}</div>
      ${tags.length ? `<div class="amen">${tags.map(k => `<div><span>${TAGS[k][0]}</span>${esc(tagTxt(k))}</div>`).join('')}</div>` : `<p class="muted small">${t('noDetails')}</p>`}
      ${tip ? `<div class="section-t">${t('good')}</div><div class="note"><b>${t('tip')}</b>${esc(tip)}</div>` : ''}
      ${hoursTable(p)}
      <div class="actions">
        <div class="row">
          <a class="btn primary" href="${googleUrl(p)}" target="_blank" rel="noopener">${icon.gmaps} ${t('gmaps')}</a>
        </div>
        ${p.chain && p.src === "pick" && !p.near ? `<div class="chain-note">${t("chainNote")}</div>` : ""}
        <div class="mini-row">${contacts}</div>
        <div class="row">
          <button class="btn ghost" data-save="${esc(p.id)}">${icon.bookmark(on)} ${on ? t('saved') : t('save')}</button>
          <button class="btn ghost" id="shareBtn">${icon.share} ${t('share')}</button>
        </div>
      </div>
      ${osmId ? `<p class="source">${t('osmSource')} · <a href="${osmUrl(osmId)}" target="_blank" rel="noopener">${t('osmEdit')}</a></p>`
        : srcPlace && srcPlace.src === 'ov' ? `<p class="source">${t('ovSource')} · <a href="${noteUrl}" target="_blank" rel="noopener">${t('ovEdit')}</a></p>` : ''}`;
    $('#sheetBody').scrollTop = 0;
    showSheet($('#sheet'));
  }

  // ---------- Sheets ----------
  const stack = [];
  function showSheet(el) {
    if (!el.classList.contains('on')) { stack.push(el); history.pushState({ sheet: true }, ''); }
    el.classList.add('on'); $('#backdrop').classList.add('on');
    document.body.style.overflow = 'hidden';
  }
  function hideSheet(fromPop) {
    const el = stack.pop(); if (!el) return;
    el.classList.remove('on'); el.style.transform = '';
    if (!stack.length) { $('#backdrop').classList.remove('on'); document.body.style.overflow = ''; }
    if (!fromPop) history.back();
  }
  window.addEventListener('popstate', () => { if (stack.length) hideSheet(true); });
  function enableDrag(sheet) {
    let y0 = null, dy = 0;
    const start = e => { const body = sheet.querySelector('.sheet-body'); if (body.scrollTop > 0 && !e.target.closest('.handle')) return; y0 = e.touches[0].clientY; dy = 0; sheet.classList.add('dragging'); };
    const move = e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 0) { sheet.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); } };
    const end = () => { if (y0 == null) return; sheet.classList.remove('dragging'); if (dy > 110) hideSheet(); else sheet.style.transform = ''; y0 = null; };
    sheet.addEventListener('touchstart', start, { passive: true });
    sheet.addEventListener('touchmove', move, { passive: false });
    sheet.addEventListener('touchend', end);
  }

  // ---------- Filters sheet ----------
  function renderFilterSheet() {
    $('#fPriceChips').innerHTML = chip(t('any'), !S.prices.size, 'data-price="any"') + PRICE.map(p => { const [l, r] = priceTxt(p.v); return chip(esc(l), S.prices.has(p.v), `data-price="${p.v}" aria-label="${esc(l)} · ${esc(r)}"`); }).join('');
    $('#fDistChips').innerHTML = [0, 2, 5, 10, 25].map(v => chip(v ? `&lt; ${v} ${t('km')}` : t('any'), S.maxKm === v, `data-km="${v}"`)).join('');
    $('#fKindChips').innerHTML = [['all', 'tAll'], ['pop', 'tPop'], ['indie', 'tIndie']].map(([k, l]) => chip(t(l), S.kind === k, `data-kind="${k}"`)).join('');
    $('#fMustChips').innerHTML = MUST.map(k => chip(`${TAGS[k][0]} ${esc(tagTxt(k))}`, S.must.has(k), `data-must="${k}"`)).join('');
    $('#fSortChips').innerHTML = [['near', 'sortNear'], ['top', 'sortTop']].map(([k, l]) => chip(t(l), S.sort === k, `data-sort="${k}"`)).join('');
    $('#fApply').textContent = t('showN', results().length);
  }

  // ---------- Location ----------
  function setLoc(loc, quiet) {
    S.loc = loc; store.set('loc', loc);
    $('#locLabel').textContent = locName();
    computeDistances();
    if (!quiet) { refresh(); toast(loc.src === 'gps' ? t('tGps') : t('tNear', districtName(loc.label))); }
  }
  function requestGps(quiet) {
    if (!('geolocation' in navigator)) { if (!quiet) toast(t('tNoGeo')); return; }
    $('#locLabel').textContent = t('locating');
    navigator.geolocation.getCurrentPosition(
      pos => { setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'gps', src: 'gps' }, quiet); if (quiet) refresh(); if (stack.includes($('#locSheet'))) hideSheet(); },
      () => { $('#locLabel').textContent = locName(); if (!quiet) toast(t('tGeoFail')); },
      { enableHighAccuracy: false, timeout: 9000, maximumAge: 5 * 60 * 1000 }
    );
  }
  function renderDistricts() {
    $('#districtGrid').innerHTML = DISTRICTS.map(d => `<button data-district="${esc(d[0])}" class="${S.loc.src !== 'gps' && S.loc.label === d[0] ? 'on' : ''}">${esc(isAr() ? d[1] : d[0])}<small>${esc(isAr() ? d[3] : d[2])}</small></button>`).join('');
  }

  // ---------- Actions ----------
  function toggleSave(id) {
    tick();
    if (S.saved.has(id)) { S.saved.delete(id); toast(t('tRemoved')); } else { S.saved.add(id); toast(t('tSaved')); }
    store.set('saved', [...S.saved]);
    document.querySelectorAll(`.save-mini[data-save="${CSS.escape(id)}"]`).forEach(b => { const on = S.saved.has(id); b.classList.toggle('on', on); b.innerHTML = icon.bookmark(on); });
    $('#savedCount').textContent = S.saved.size || '';
    if (S.view === 'saved') renderList();
    if (current && current.id === id && $('#sheet').classList.contains('on')) {
      const on = S.saved.has(id); const b = $('#sheetBody .btn[data-save]'); if (b) b.innerHTML = `${icon.bookmark(on)} ${on ? t('saved') : t('save')}`;
    }
  }
  async function share(p) {
    const text = t('shareText', dispName(p), p.pick ? (pickAr(p, 'best') || [])[0] : catName(p.c));
    const url = googleUrl(p);
    try {
      if (navigator.share) await navigator.share({ title: dispName(p), text, url });
      else { await navigator.clipboard.writeText(`${text}\n${url}`); toast(t('tCopied')); }
    } catch { /* cancelled */ }
  }
  function surprise() {
    tick();
    const dot = $('.surprise-dot'); dot.classList.remove('spin'); void dot.offsetWidth; dot.classList.add('spin');
    let pool = lastResults.map(x => x.p);
    if (!pool.length) pool = ALL.filter(p => !p.hidden);
    const good = pool.filter(p => p.src === 'pick' || richness(p) >= 2);
    const from = good.length && Math.random() < .7 ? good : pool;
    const p = from[Math.floor(Math.random() * from.length)];
    setTimeout(() => openPlace(p.id, true), 280);
  }
  function resetFilters() { S.prices.clear(); S.maxKm = 0; S.kind = 'all'; S.must.clear(); S.sort = 'near'; S.genre = null; S.openNow = false; S.q = ''; $('#q').value = ''; }
  function setLang(lang) {
    S.lang = lang; store.set('lang', lang); tick();
    render();
    if ($('#sheet').classList.contains('on') && current) { const top = $('#sheetBody').scrollTop; openPlace(current.id, currentSurprise); $('#sheetBody').scrollTop = top; }
    if ($('#locSheet').classList.contains('on')) renderDistricts();
    if ($('#filterSheet').classList.contains('on')) renderFilterSheet();
  }
  function setView(view) {
    S.view = view;
    document.querySelectorAll('.tab[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === view));
    if (view === 'saved') resetFilters();
    render();
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Events ----------
  document.addEventListener('click', e => {
    const el = e.target;
    const save = el.closest('[data-save]'); if (save) { e.stopPropagation(); toggleSave(save.dataset.save); return; }
    const inFilters = el.closest('#filterSheet');
    const v = el.closest('[data-vibe]'); if (v) { tick(); S.vibe = v.dataset.vibe; S.genre = null; store.set('vibe2', S.vibe); if (S.view === 'saved') { S.view = 'explore'; document.querySelectorAll('.tab[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === 'explore')); } render(); v.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' }); return; }
    if (el.closest('#openFilters')) { renderFilterSheet(); showSheet($('#filterSheet')); return; }
    const oc = el.closest('[data-open]'); if (oc) { tick(); S.openNow = !S.openNow; refresh(); return; }
    const g = el.closest('[data-genre]'); if (g) { tick(); S.genre = S.genre === g.dataset.genre ? null : g.dataset.genre; refresh(); return; }
    const pr = el.closest('[data-price]'); if (pr) { const val = pr.dataset.price; if (val === 'any') S.prices.clear(); else { const n = +val; S.prices.has(n) ? S.prices.delete(n) : S.prices.add(n); } inFilters ? renderFilterSheet() : refresh(); return; }
    const kmb = el.closest('[data-km]'); if (kmb) { S.maxKm = +kmb.dataset.km; renderFilterSheet(); return; }
    const kd = el.closest('[data-kind]'); if (kd) { S.kind = kd.dataset.kind; renderFilterSheet(); return; }
    const mu = el.closest('[data-must]'); if (mu) { const k = mu.dataset.must; S.must.has(k) ? S.must.delete(k) : S.must.add(k); renderFilterSheet(); return; }
    const so = el.closest('[data-sort]'); if (so) { S.sort = so.dataset.sort; renderFilterSheet(); return; }
    if (el.closest('#fApply')) { hideSheet(); refresh(); scrollTo({ top: $('#chipRow').offsetTop - 70, behavior: 'smooth' }); return; }
    if (el.closest('#fReset')) { S.prices.clear(); S.maxKm = 0; S.kind = 'all'; S.must.clear(); S.sort = 'near'; renderFilterSheet(); return; }
    const card = el.closest(".card, .pickcard"); if (card) { openPlace(card.dataset.id); return; }
    if (el.closest('[data-close]')) { hideSheet(); return; }
    const ds = el.closest('[data-district]'); if (ds) { const d = DISTRICTS.find(x => x[0] === ds.dataset.district); setLoc({ lat: d[4], lng: d[5], label: d[0], src: 'district' }); hideSheet(); return; }
    const tab = el.closest('.tab[data-view]'); if (tab) { setView(tab.dataset.view); return; }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('card')) { e.preventDefault(); openPlace(e.target.dataset.id); }
    if (e.key === 'Escape' && stack.length) hideSheet();
  });
  $('#sheetBody').addEventListener('click', async e => {
    if (e.target.closest('#shareBtn') && current) share(current);
  });
  $('#backdrop').addEventListener('click', () => { const top = stack[stack.length - 1]; hideSheet(); if (top && top.id === 'filterSheet') refresh(); });
  $('#langBtn').addEventListener('click', () => setLang(isAr() ? 'en' : 'ar'));
  $('#locBtn').addEventListener('click', () => { renderDistricts(); showSheet($('#locSheet')); });
  $('#useGps').addEventListener('click', () => requestGps(false));
  $('#surpriseBtn').addEventListener('click', surprise);
  $('#resetBtn').addEventListener('click', () => { if (S.view === 'saved' && !S.saved.size) setView('explore'); else { resetFilters(); refresh(); } });
  let qT; $('#q').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; refresh(); }, 140); });
  window.addEventListener('scroll', () => $('.top').classList.toggle('scrolled', scrollY > 8), { passive: true });
  new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) appendMore(); }, { rootMargin: '600px' }).observe($('#sentinel'));
  enableDrag($('#sheet')); enableDrag($('#locSheet')); enableDrag($('#filterSheet'));
  // Refresh open/closed labels every minute
  setInterval(() => { if (!stack.length) renderList(true); }, 60000);

  // ---------- Boot ----------
  const picks = PICKS_RAW.map(fromPick);
  ALL = picks; picks.forEach(finishPlace); buildIndex();
  render();

  fetch('places.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(data => {
    const osm = data.p.map(fromOsm);
    mergePicks(picks, osm);
    ALL = [...picks, ...osm];
    ALL.forEach(finishPlace);
    buildIndex();
    S.loaded = true;
    refresh();
  }).catch(() => { S.loaded = true; S.loadFailed = true; renderList(); });
  fetch('logos/index.json').then(r => r.ok ? r.json() : {}).then(m => { LOGOS = m; refresh(); }).catch(() => { });

  if (navigator.permissions?.query) {
    navigator.permissions.query({ name: 'geolocation' }).then(r => {
      if (r.state === 'granted') requestGps(true);
      else if (r.state === 'prompt' && S.loc.src === 'default') requestGps(true);
    }).catch(() => { });
  } else if (S.loc.src !== 'district') requestGps(true);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  }
})();
