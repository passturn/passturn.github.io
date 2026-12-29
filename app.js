{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ls = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
let toastT;
function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 2800); }

/* ---------- Diálogo ---------- */
const dlg = $('dlg'), body = $('dlgBody');
function open(html) { body.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const close = () => dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) close(); });
function ask(text, label, fn) {
  open(`<h2>${esc(text)}</h2><div class="row"><button class="go" id="yes">${esc(label)}</button><button class="flat" data-close>Cancelar</button></div>`);
  $('yes').onclick = () => { close(); fn(); };
}

/* ---------- Cenários ilustrados ---------- */
const G = (a, b) => `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="300" fill="url(#g)"/>`;
const dots = (c, pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const SCENES = [
  // vulcão
  G('#4a1424', '#e2562f') + '<circle cx="100" cy="112" r="62" fill="#ff8a4a" opacity=".55"/><path d="M0 230 45 190 80 118q20 10 40 0l38 74 42 34v74H0z" fill="#5b1a22"/><path d="M120 118l38 74 42 34v74h-80z" fill="#3d101a"/><path d="M84 118q16 9 32 0l-6 40 12 36-10 40 14 66H88l10-60-12-44 8-40z" fill="#ffb03b"/><path d="M95 122h10l-4 44 8 30-8 104h-6l4-100-8-34z" fill="#fff0a8"/><path d="M0 262q50-22 100 2t100-6v42H0z" fill="#280a12"/>' + dots('#ffd166', [[70, 80, 3], [128, 62, 4], [96, 40, 2.500], [150, 100, 2.500], [48, 120, 3], [110, 84, 2.500], [170, 50, 2]]),
  // mar
  G('#0f3f78', '#46b0cf') + '<circle cx="138" cy="74" r="34" fill="#f4fbff"/><circle cx="138" cy="74" r="52" fill="#f4fbff" opacity=".16"/><path d="M0 142q25-18 50 0t50 0 50 0 50 0v158H0z" fill="#2f8fc0"/><path d="M0 180q32-34 66-6 12-30-18-34 50-10 56 36 40 20 96-6v130H0z" fill="#1c6a9f"/><path d="M0 180q32-34 66-6 12-30-18-34 50-10 56 36" fill="none" stroke="#e6faff" stroke-width="5" stroke-linecap="round"/><path d="M0 236q30-26 64-2t70-4 66 0v70H0z" fill="#0d3f6e"/><path d="M0 236q30-26 64-2t70-4 66 0" fill="none" stroke="#8fdcf2" stroke-width="3"/>',
  // floresta
  G('#f1e08a', '#2f8a56') + '<circle cx="66" cy="84" r="38" fill="#fff8cf"/><path d="M0 150q50-40 100-8t100-20v178H0z" fill="#63ad66"/><g fill="#2f7a4c"><path d="M22 220l26-92 26 92zM84 214l22-78 22 78zM136 220l28-104 28 104z"/></g><g fill="#1a5236"><path d="M-14 280l34-128 34 128zM56 282l32-108 32 108zM112 280l34-126 34 126zM164 280l30-104 30 104z"/></g><path d="M0 262q60-24 110 0t90-8v46H0z" fill="#0c3021"/>' + dots('#fdf6b0', [[60, 236, 3], [128, 222, 2.500], [170, 246, 3], [30, 206, 2.500], [100, 252, 2.500]]),
  // cripta ao luar
  G('#241040', '#8d5cc4') + '<circle cx="100" cy="100" r="56" fill="#f1dcff"/><circle cx="82" cy="88" r="9" fill="#d5b8ee"/><circle cx="118" cy="118" r="13" fill="#d5b8ee"/><path d="M0 220 28 220V176l10-22 10 22v44h30v-70l22-52 22 52v70h30v-44l10-22 10 22v44h28v80H0z" fill="#3a1c5c"/><path d="M100 98l22 52v150h-22z" fill="#2a1246"/><path d="M92 176q8-14 16 0v22H92zM34 188q4-8 8 0v14h-8zM158 188q4-8 8 0v14h-8z" fill="#ffe08a"/><path d="M0 254q50-26 100-4t100-4v54H0z" fill="#170a2a"/><path d="M36 62q8-8 14 0 6-8 14 0-8-1-14 6-6-7-14-6zM146 44q6-6 11 0 5-6 11 0-7 0-11 5-4-5-11-5z" fill="#170a2a"/>',
  // deserto
  G('#f7c65b', '#d4662f') + '<g stroke="#fff3c4" stroke-width="7" stroke-linecap="round" opacity=".7"><path d="M100 28V8M54 46 42 30M146 46l12-16M28 92H8M172 92h20"/></g><circle cx="100" cy="98" r="48" fill="#fff6d2"/><path d="M0 188q60-46 120-6t80-22v140H0z" fill="#e89a45"/><path d="M0 220q46-34 96-6l-30 86H0z" fill="#c26a2c"/><path d="M96 214q50-36 104 10v76H66z" fill="#a34f22"/><path d="M0 270q70-30 200 4v26H0z" fill="#6d2d17"/>',
  // cristais
  G('#2c0f33', '#e0567f') + '<path d="M60 270 40 130 72 64l30 66-10 140z" fill="#ff9fc0"/><path d="M72 64l30 66-10 140H76z" fill="#c93c74"/><path d="M96 280 92 90 122 22l30 72-8 186z" fill="#ffd0de"/><path d="M122 22l30 72-8 186h-20z" fill="#e2578c"/><path d="M144 280l-2-104 24-44 24 48-8 100z" fill="#ff8fb4"/><path d="M166 132l24 48-8 100h-18z" fill="#a82a62"/><path d="M0 256q60-22 110 0t90-4v48H0z" fill="#3a0f2e"/>' + dots('#ffe6ef', [[32, 74, 3], [168, 82, 3], [52, 34, 2], [180, 40, 2.500]])
];
const sceneCSS = document.createElement('style');
sceneCSS.textContent = SCENES.map((s, i) => `.s${i}{background-image:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice">${s}</svg>`)}");background-size:cover;background-position:center}`).join('');
document.body.append(sceneCSS);
const sceneOf = n => { let h = 7; for (const ch of nameKey(n)) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return 's' + h % 6; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

/* ---------- Cartas (Scryfall) ---------- */
const info = new Map(), missing = new Set();
let netFail = false, idb = null;
const front = n => n.split(' // ')[0].trim();
const nameKey = n => front(n).toLowerCase();
const key = c => c.set && c.num ? `${c.set}/${c.num}`.toLowerCase() : nameKey(c.n);
// Dados básicos do deck de exemplo e dos terrenos, para funcionarem sem ligação
const BASE = Object.fromEntries([["atraxa, praetors' voice", 'WUBG', 'Legendary Creature', 'mythic', 4], ['sol ring', '', 'Artifact', 'uncommon', 1], ['arcane signet', '', 'Artifact', 'common', 2], ['command tower', '', 'Land', 'common', 0], ['swords to plowshares', 'W', 'Instant', 'uncommon', 1], ['cultivate', 'G', 'Sorcery', 'common', 3], ['counterspell', 'U', 'Instant', 'common', 2], ['rhystic study', 'U', 'Enchantment', 'rare', 3], ['birds of paradise', 'G', 'Creature', 'rare', 1], ['eternal witness', 'G', 'Creature', 'uncommon', 3], ['cyclonic rift', 'U', 'Instant', 'rare', 2], ...['plains', 'island', 'swamp', 'mountain', 'forest'].map(n => [n, '', 'Basic Land', 'common', 0])].map(([n, c, type, rar, cmc]) => [n, { name: n, type, rar, cmc, col: [...c], eur: null }]));
// Sem Scryfall: nome, tipo e cores de cartas editadas até ao início de 2023 (cartas.json)
let baseP;
const loadBase = () => baseP ||= fetch('cartas.json').then(r => r.json()).then(a => {
  for (const l of a) { const [n, t, col] = l.split('|'), k = nameKey(n); BASE[k] ||= { name: n, type: ['Land', 'Creature', 'Planeswalker', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', ''][t], col: [...col], rar: '', cmc: null, eur: null }; }
}).catch(() => {});
const infoOf = c => info.get(key(c)) || info.get(nameKey(c.n)) || BASE[nameKey(c.n)];
const idbReady = new Promise(res => {
  try {
    const r = indexedDB.open('mesa-cartas', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('c');
    r.onsuccess = () => { idb = r.result; res(); };
    r.onerror = r.onblocked = () => res();
  } catch { res(); }
});
const idbGet = k => new Promise(res => {
  if (!idb) return res();
  const r = idb.transaction('c').objectStore('c').get(k);
  r.onsuccess = () => res(r.result); r.onerror = () => res();
});
function remember(k, v) {
  info.set(k, v);
  try { idb?.transaction('c', 'readwrite').objectStore('c').put(v, k); } catch {}
}
function slim(c) {
  const im = c.image_uris || c.card_faces?.[0]?.image_uris || {};
  return { name: c.name, small: im.small, img: im.normal, art: im.art_crop, type: c.type_line || '', eur: c.prices?.eur || null, col: [...'WUBRG'].filter(x => (c.colors || c.card_faces?.[0]?.colors || []).includes(x)), rar: c.rarity || 'common', cmc: c.cmc || 0, uri: c.scryfall_uri, t: Date.now() };
}
async function api(path, opt) {
  const r = await fetch('https://api.scryfall.com' + path, opt);
  if (!r.ok) throw Object.assign(new Error('Scryfall ' + r.status), { status: r.status });
  return r.json();
}
const wait = ms => new Promise(r => setTimeout(r, ms));
let queue = Promise.resolve();
function loadCards(cards) { const p = queue.then(() => fetchCards(cards)); queue = p.catch(() => {}); return p; }
async function fetchCards(cards) {
  await idbReady;
  const need = new Map();
  for (const c of cards) {
    const k = key(c);
    if (info.has(k) || missing.has(k) || need.has(k)) continue;
    const old = await idbGet(k);
    if (old?.rar && Date.now() - old.t < 14 * 864e5) info.set(k, old); else need.set(k, c);
  }
  paint();
  await batches([...need.values()], c => c.set && c.num ? { set: c.set.toLowerCase(), collector_number: String(c.num) } : { name: front(c.n) }, key);
  // Edição não encontrada: tenta só pelo nome
  const retry = [...need.values()].filter(c => c.set && !info.has(key(c)));
  if (!netFail) await batches(retry, c => ({ name: front(c.n) }), key);
  if (!netFail) for (const [k] of need) if (!info.has(k)) missing.add(k);
}
async function batches(list, ident, keyOf) {
  for (let i = 0; i < list.length; i += 75) {
    const part = list.slice(i, i + 75);
    try {
      const r = await api('/cards/collection', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifiers: part.map(ident) }) });
      const by = new Map();
      for (const c of r.data) { by.set(nameKey(c.name), c); by.set(`${c.set}/${c.collector_number}`.toLowerCase(), c); }
      for (const c of part) { const f = by.get(keyOf(c)) || by.get(nameKey(c.n)); if (f) remember(keyOf(c), slim(f)); }
      netFail = false;
    } catch { netFail = true; await loadBase(); return; }
    paint();
    if (i + 75 < list.length) await wait(550);
  }
}
const cardHTML = (c, attrs = '', q = 0) => `<button class="card ${sceneOf(c.n)}" ${attrs} data-k="${esc(key(c))}" data-n="${esc(nameKey(c.n))}" aria-label="${esc(c.n)}"><span>${esc(c.n)}</span>${q > 1 ? `<i>${+q}</i>` : ''}</button>`;
function paint() {
  for (const el of document.querySelectorAll('.card:not([data-ok])')) {
    const f = info.get(el.dataset.k) || info.get(el.dataset.n), src = f && (el.classList.contains('big') ? f.img : f.small);
    if (!src) continue;
    const im = new Image(); im.alt = ''; im.loading = 'lazy'; im.onerror = () => im.remove(); im.src = src;
    el.firstElementChild.after(im); el.dataset.ok = 1;
  }
  for (const el of document.querySelectorAll('.art[data-k]')) {
    const f = info.get(el.dataset.k) || info.get(el.dataset.n);
    if (f?.art) el.style.backgroundImage = `url("${encodeURI(f.art)}")`;
  }
}
let sT;
document.addEventListener('input', e => {
  if (e.target.getAttribute('list') !== 'sugg') return;
  const q = e.target.value.trim(); clearTimeout(sT);
  if (q.length < 2) return;
  sT = setTimeout(async () => {
    try { const r = await api('/cards/autocomplete?q=' + encodeURIComponent(q)); $('sugg').innerHTML = r.data.map(n => `<option value="${esc(n)}">`).join(''); }
    catch {
      await loadBase(); const l = q.toLowerCase(), hit = Object.keys(BASE).filter(k => k.includes(l)).sort((a, b) => b.startsWith(l) - a.startsWith(l) || a.length - b.length).slice(0, 20);
      $('sugg').innerHTML = hit.map(k => `<option value="${esc(BASE[k].name)}">`).join('');
    }
  }, 250);
});
async function resolveName(n) {
  // Nome exato ou uma única sugestão. Nunca adivinha, para não juntar a carta errada
  const exact = x => api('/cards/named?exact=' + encodeURIComponent(x));
  try {
    const c = await exact(n).catch(async e => { if (e.status !== 404) throw e; const s = (await api('/cards/autocomplete?q=' + encodeURIComponent(n))).data; if (s.length !== 1) throw e; return exact(s[0]); });
    remember(nameKey(c.name), slim(c)); return c.name;
  }
  catch (e) { if (e.status === 404) return null; await loadBase(); return BASE[nameKey(n)]?.name || n; }
}

/* ---------- Importar listas ---------- */
function csvRows(t) {
  const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  r.push(f); rows.push(r); return rows.filter(x => x.some(Boolean));
}
function parseList(text) {
  text = text.replace(/^\uFEFF/, '').trim();
  const out = [], bad = []; let commander = null;
  const head = text.split('\n')[0].toLowerCase();
  if (head.includes(',') && /(^|,)"?(card )?name"?\s*(,|$)/.test(head)) {
    const rows = csvRows(text), h = rows[0].map(x => x.trim().toLowerCase()), col = (...n) => h.findIndex(x => n.includes(x));
    const cn = col('name', 'card name'), cq = col('count', 'quantity', 'qty'), cs = col('edition', 'set code', 'set'), cc = col('collector number', 'card number'), cf = col('foil', 'finish');
    for (const r of rows.slice(1)) {
      if (!r[cn]) continue;
      out.push(mk(cq < 0 ? 1 : r[cq], r[cn], r[cs], r[cc], /^(foil|etched|true)$/i.test(r[cf] || '')));
    }
  } else {
    let sec = '';
    for (const raw of text.split('\n')) {
      let l = raw.trim();
      if (!l || l.startsWith('//')) continue;
      const h = l.replace(/[:\s]*(\(\d+\))?:?$/, '').toLowerCase();
      if (/^(commanders?|comandantes?|deck|main ?(board|deck)|sideboard|maybeboard|considering|companion|tokens?|about)$/.test(h)) { sec = h; continue; }
      if (/^about$/.test(sec) && /^name /i.test(l)) continue;
      if (/^(sideboard|maybeboard|considering|token)/.test(sec) || /^SB:/i.test(l)) continue;
      const foil = /\*[FE]\*/i.test(l);
      l = l.replace(/\s\*[A-Z]+\*/gi, '').replace(/\s#.*$/, '').replace(/\s\[[^\]]*\]$/, '').trim();
      const m = l.match(/^(?:(\d+)\s*x?\s+)?(.+?)(?:\s+\(([A-Za-z0-9]{2,6})\)(?:\s+(\S+))?)?$/);
      if (!m || !/[a-z]/i.test(m[2])) { bad.push(raw); continue; }
      const c = mk(m[1] || 1, m[2], m[3], m[4], foil);
      if (/^com(m)?ander|^comandante/.test(sec) && !commander) commander = nameKey(c.n);
      out.push(c);
    }
  }
  const merged = new Map();
  for (const c of out) { const k = id(c), o = merged.get(k); if (o) o.q += c.q; else merged.set(k, c); }
  return { cards: [...merged.values()], commander, bad };
}
function mk(q, n, set, num, foil) {
  const c = { q: Math.max(1, Math.min(9999, parseInt(q) || 1)), n: String(n).trim().replace(/\s+\/\s+/, ' // ').slice(0, 160) };
  if (set) c.set = String(set).trim().toLowerCase(); if (num) c.num = String(num).trim(); if (foil) c.f = 1;
  return c;
}
const id = c => key(c) + (c.f ? '*' : '');

/* ---------- Dados: nuvem (Firebase) ou só neste aparelho ---------- */
const cfg = window.FIREBASE_CONFIG;
let me = cfg ? null : { uid: 'local', name: 'Eu' }, decks = [], coll = {}, cloud = null, booting = !!cfg, cloudErr = '', needCode = false, newCode = '', newName = '';
const N = 16, bucket = k => { let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return 'b' + h % N; };
if (!cfg) { decks = ls.get('mesa.decks', []); coll = ls.get('mesa.coll', {}); }
else boot();
async function boot() {
  try {
    const base = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
    const [A, U, F] = await Promise.all([import(base + 'app.js'), import(base + 'auth.js'), import(base + 'firestore.js')]);
    const app = A.initializeApp(cfg), auth = U.getAuth(app);
    const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
    cloud = { F, db, U, auth, join, logout: () => { ls.set('mesa.membro', 0); return U.signOut(auth); } };
    let subs = [];
    U.onAuthStateChanged(auth, u => {
      subs.forEach(f => f()); subs = []; decks = []; coll = {}; cloudErr = ''; me = null; needCode = false; booting = !!u;
      renderAll(); if (u) join(''); else { ls.set('mesa.membro', 0); entry(true); }
    });
    // Só entra quem já é membro ou traz o código do grupo certo
    async function join(code) {
      const u = auth.currentUser, ref = F.doc(db, 'membros', u.uid); code = code || newCode; let ok = true, wrong = false;
      try { ok = (await F.getDoc(ref)).exists(); } catch (e) { ok = e.code === 'unavailable'; }
      if (!ok && code) try { await F.setDoc(ref, { codigo: code }); ok = true; } catch (e) { wrong = e.code === 'permission-denied' ? 'Esse código não está certo.' : 'Não foi possível entrar. Tenta outra vez.'; }
      if (auth.currentUser !== u || me) return;
      newCode = ''; booting = false; needCode = !ok;
      if (!ok) { ls.set('mesa.membro', 0); renderAll(); entry(true); if (wrong) fail('eErr2', wrong); return; }
      me = { uid: u.uid, name: newName || u.displayName || (u.email || 'Jogador').split('@')[0] };
      const denied = e => { cloudErr = 'Não foi possível ler os dados: ' + e.code; renderAll(); };
      subs.push(F.onSnapshot(F.collection(db, 'decks'), s => { decks = s.docs.map(d => ({ ...d.data(), id: d.id })); renderDecks(); if (tab === 'colecao') renderColl(); }, denied));
      subs.push(F.onSnapshot(F.collection(db, 'users', u.uid, 'colecao'), s => { coll = Object.assign({}, ...s.docs.map(d => d.data().c || {})); renderColl(); }, denied));
      ls.set('mesa.membro', 1); renderAll(); entry(false);
    }
  } catch { booting = false; cloudErr = 'Não foi possível ligar ao servidor. A mesa continua a funcionar.'; renderAll(); if (!ls.get('mesa.membro', 0)) entry(true); }
}
const failed = () => toast('Não foi possível guardar. Tenta outra vez.');
function saveDeck(d) {
  d.t = Date.now(); d.uid = me.uid; d.owner = me.name;
  const i = decks.findIndex(x => x.id === d.id); if (i < 0) decks.push(d); else decks[i] = d;
  if (cloud) { const { id: x, ...rest } = d; cloud.F.setDoc(cloud.F.doc(cloud.db, 'decks', x), JSON.parse(JSON.stringify(rest))).catch(failed); }
  else if (!ls.set('mesa.decks', decks)) failed();
}
function removeDeck(x) {
  decks = decks.filter(d => d.id !== x);
  if (cloud) cloud.F.deleteDoc(cloud.F.doc(cloud.db, 'decks', x)).catch(failed); else ls.set('mesa.decks', decks);
}
function saveColl(keys) {
  if (!cloud) { if (!ls.set('mesa.coll', coll)) failed(); return; }
  for (const b of new Set(keys.map(bucket))) {
    const c = Object.fromEntries(Object.entries(coll).filter(([k]) => bucket(k) === b));
    cloud.F.setDoc(cloud.F.doc(cloud.db, 'users', me.uid, 'colecao', b), { c }).catch(failed);
  }
}
function gate() {
  if (cloudErr) return `<div class="empty"><h2>Sem acesso aos dados</h2><p class="soft">${esc(cloudErr)}</p>${me ? '<button data-act="logout">Trocar de conta</button>' : ''}</div>`;
  if (booting) return '<p class="soft">A ligar…</p>';
  if (!me) return '<div class="empty"><h2>Entra para veres as tuas cartas</h2><p class="soft">Os decks e a coleção ficam guardados na tua conta e aparecem em qualquer telemóvel.</p><button class="go" data-act="login">Entrar ou criar conta</button></div>';
  return '';
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]')?.dataset.act;
  if (a === 'login') { if (dlg.open) close(); entry(true); }
  if (a === 'install') install();
  if (a === 'logout') { if (dlg.open) close(); cloud?.logout(); }
});

/* ---------- Entrada: login, registo e instalação ---------- */
let isNew = false, installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const fail = (el, t) => { $(el).hidden = !t; $(el).textContent = t || ''; };
function entry(on) {
  $('entrada').hidden = !on; document.querySelector('main').inert = document.querySelector('nav').inert = on;
  if (!on) { $('ePass').value = ''; return; }
  const off = !cloud;
  $('eAuth').hidden = needCode; $('eJoin').hidden = !needCode; $('eGuest').hidden = !!cfg; $('eDemo').hidden = !off;
  $('eDemo').textContent = !cfg ? 'Isto é a demonstração. O login e o registo ligam-se quando o site estiver no ar.' : cloudErr ? 'Sem ligação ao servidor. Vê se tens internet e abre a app outra vez.' : 'A ligar…'; $('eInst').hidden = standalone();
  for (const x of ['eName', 'eMail', 'ePass', 'eCode', 'eGo', 'eForgot']) $(x).disabled = off;
  $('eTabIn').setAttribute('aria-pressed', !isNew); $('eTabNew').setAttribute('aria-pressed', isNew);
  $('eNameL').hidden = $('eCodeL').hidden = !isNew; $('eForgot').hidden = isNew; $('eName').required = $('eCode').required = isNew;
  $('ePass').autocomplete = isNew ? 'new-password' : 'current-password';
  $('eGo').textContent = isNew ? 'Criar conta' : 'Entrar';
  fail('eErr'); fail('eErr2');
}
const AUTHERR = {
  'invalid-credential': 'Email ou palavra-passe errados.', 'wrong-password': 'Email ou palavra-passe errados.', 'user-not-found': 'Email ou palavra-passe errados.',
  'email-already-in-use': 'Já existe uma conta com este email. Escolhe Entrar.', 'weak-password': 'Escolhe uma palavra-passe mais forte.', 'password-does-not-meet-requirements': 'Escolhe uma palavra-passe mais forte.', 'invalid-email': 'Este email não parece certo.',
  'too-many-requests': 'Demasiadas tentativas. Espera uns minutos.', 'network-request-failed': 'Sem ligação à internet.',
  'operation-not-allowed': 'Este tipo de login ainda não foi ativado no Firebase.', 'configuration-not-found': 'O login ainda não foi ativado no Firebase.'
};
const authFail = e => { const c = String(e.code || '').replace('auth/', ''); fail('eErr', AUTHERR[c] || 'Não foi possível entrar. Tenta outra vez.'); };
async function busy(b, fn) { b.disabled = true; fail('eErr'); try { await fn(); } catch (e) { authFail(e); } b.disabled = false; }
$('eTabIn').onclick = () => { isNew = false; entry(true); };
$('eTabNew').onclick = () => { isNew = true; entry(true); };
$('eForm').onsubmit = e => {
  e.preventDefault(); if (!cloud) return; const { U, auth } = cloud, mail = $('eMail').value.trim(), pass = $('ePass').value;
  busy($('eGo'), async () => {
    if (!isNew) { newCode = newName = ''; await U.signInWithEmailAndPassword(auth, mail, pass); return; }
    newCode = $('eCode').value.trim(); newName = $('eName').value.trim();
    try { const r = await U.createUserWithEmailAndPassword(auth, mail, pass); await U.updateProfile(r.user, { displayName: newName }); }
    catch (x) { newCode = newName = ''; throw x; }
  });
};
$('eForgot').onclick = e => {
  const m = $('eMail'); if (!m.value.trim() || !m.checkValidity()) { m.focus(); return fail('eErr', 'Escreve primeiro o teu email.'); }
  busy(e.currentTarget, async () => { await cloud.U.sendPasswordResetEmail(cloud.auth, m.value.trim()); fail('eErr', 'Se existir uma conta com esse email, vais receber um link. Vê também o spam.'); });
};
$('eJoin').onsubmit = async e => { e.preventDefault(); const b = e.submitter || $('eJoin').querySelector('.go'); b.disabled = true; fail('eErr2'); await cloud.join($('eCode2').value.trim()); b.disabled = false; };
$('eOut').onclick = () => cloud.logout();
$('eGuest').onclick = () => { ls.set('mesa.visita', 1); entry(false); };

addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
addEventListener('appinstalled', () => { installEvt = null; $('eInst').hidden = true; toast('App instalada'); });
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SHARE = ic('<path d="M12 15V3M8 6.500 12 3l4 3.500M7 10H5v11h14V10h-2"/>'), PLUS = ic('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>'), DOTS = ic('<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="4"/>'), OK = ic('<path d="m4 12 5 6L20 6"/>');
async function install() {
  if (installEvt) { const ev = installEvt; installEvt = null; try { await ev.prompt(); return; } catch {} }
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
  const demo = !!window.claude || location.protocol === 'file:';
  const st = ios ? [[SHARE, 'Toca em <b>Partilhar</b>. Se não o vires, está no menu dos três pontos.'], [PLUS, 'Escolhe <b>Adicionar ao ecrã principal</b>.'], [OK, 'Toca em <b>Adicionar</b> e entra na tua conta já dentro da app.']]
    : android ? [[DOTS, 'Abre o <b>menu do navegador</b>, nos três pontos.'], [PLUS, 'Escolhe <b>Instalar app</b> ou <b>Adicionar ao ecrã principal</b>.'], [OK, 'Confirma. O ícone aparece junto das outras apps.']]
    : [[SHARE, 'Abre este site no telemóvel, no Safari ou no Chrome.'], [PLUS, 'Toca outra vez em <b>Instalar no telemóvel</b> e segue os passos.']];
  open(`<h2>Instalar a app</h2>${demo ? '<p class="warn">Isto é a demonstração. A instalação funciona no teu site, depois de o pores no ar.</p>' : ''}<ol class="steps">${st.map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join('')}</ol><button class="go" data-close>Percebi</button>`);
}
$('eInst').onclick = install;

/* ---------- Mesa ---------- */
const wasDead = [];
let won = -1;
const fresh = (n = 4, life = 40, names = []) => ({ n, start: life, p: Array.from({ length: n }, (_, i) => ({ name: names[i]?.name || 'Jogador ' + (i + 1), card: names[i]?.card || null, deck: names[i]?.deck || '', life, poison: 0, cmd: Array(6).fill(0) })) });
let game = ls.get('mesa.jogo', null) || fresh(), undo = [];
const deltas = {};
const dead = p => p.life <= 0 || p.poison >= 10 || p.cmd.some(x => x >= 21);
const saveGame = () => ls.set('mesa.jogo', game);
const mark = () => { undo.push(JSON.stringify(game)); if (undo.length > 60) undo.shift(); };
function renderBoard() {
  const rows = game.n === 2 ? 2 : Math.ceil(game.n / 2);
  $('board').innerHTML = game.p.map((p, i) => {
    const row = game.n === 2 ? i : Math.floor(i / 2), wide = game.n === 2 || (game.n % 2 && i === game.n - 1);
    return `<div class="p${row < Math.floor(rows / 2) ? ' flip' : ''}${wide ? ' wide' : ''} s${i}${p.card ? ' art' : ''}"${p.card ? ` data-k="${esc(key(p.card))}" data-n="${esc(nameKey(p.card.n))}"` : ''} data-i="${i}">
<button class="hit" data-d="-1" aria-label="Menos vida para ${esc(p.name)}">−</button><button class="hit" data-d="1" aria-label="Mais vida para ${esc(p.name)}">+</button>
<div class="life"></div><div class="delta"></div><button class="foot"></button></div>`;
  }).join('');
  won = -2; game.p.forEach((p, i) => { wasDead[i] = dead(p); });
  game.p.forEach((_, i) => tile(i)); winner(); paint();
}
function winner() {
  const alive = game.p.map((p, i) => dead(p) ? -1 : i).filter(i => i >= 0), w = alive.length === 1 ? alive[0] : -1;
  if (w === won) return;
  const quiet = won === -2; won = w;
  [...$('board').children].forEach((el, i) => el.classList.toggle('win', i === w));
  if (w >= 0 && !quiet) { buzz([60, 50, 60, 50, 200]); party($('board').children[w]); }
}
function party(el) {
  if (calm) return;
  for (let i = 0; i < 34; i++) {
    const s = document.createElement('i'), a = Math.random() * 6.3, d = 90 + Math.random() * 190; s.className = 'spark';
    s.style.cssText = `background:${['#ffe08a', '#ff7a59', '#fff', '#8fdcf2', '#ff9fc0'][i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${Math.random() * 900}deg;animation-delay:${Math.random() * .25}s`;
    s.onanimationend = () => s.remove(); el.append(s);
  }
}
function replay(el, cls) { el.classList.remove('up', 'down', 'dying'); void el.offsetWidth; el.classList.add(cls); }
function tile(i) {
  const el = $('board').children[i], p = game.p[i], top = Math.max(...p.cmd);
  el.classList.toggle('dead', dead(p));
  if (dead(p) && !wasDead[i]) { replay(el, 'dying'); buzz(180); }
  wasDead[i] = dead(p);
  const L = el.querySelector('.life'), old = L.textContent;
  if (old !== '' && +old !== p.life) replay(L, p.life > +old ? 'up' : 'down');
  L.textContent = p.life; if (won !== -2) winner();
  el.querySelector('.delta').textContent = deltas[i]?.v ? (deltas[i].v > 0 ? '+' : '−') + Math.abs(deltas[i].v) : '';
  el.querySelector('.foot').innerHTML = `<b>${esc(p.name)}</b>Cmd ${+top} · Veneno ${+p.poison}`;
}
function change(i, d) {
  const x = deltas[i] ||= { v: 0 };
  if (!x.v) mark();
  game.p[i].life += d; x.v += d; clearTimeout(x.t); x.t = setTimeout(() => { delete deltas[i]; if (game.p[i]) tile(i); }, 1800);
  tile(i); saveGame();
}
let hold;
const stopHold = () => { clearTimeout(hold); clearInterval(hold); };
$('board').addEventListener('pointerdown', e => {
  const b = e.target.closest('.hit'); if (!b) return;
  const i = +b.parentNode.dataset.i, d = +b.dataset.d; change(i, d); stopHold();
  hold = setTimeout(() => { change(i, d * 9); hold = setInterval(() => change(i, d * 10), 700); }, 550);
});
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, stopHold);
$('board').addEventListener('contextmenu', e => e.preventDefault());
$('board').addEventListener('click', e => {
  if (e.detail === 0 && e.target.closest('.hit')) change(+e.target.parentNode.dataset.i, +e.target.dataset.d); // teclado
  if (e.target.closest('.foot')) playerDlg(+e.target.closest('.p').dataset.i);
});
const step = (label, k, v) => `<div class="row"><span class="grow">${esc(label)}</span><div class="qty"><button data-k="${k}" data-d="-1" aria-label="Menos">−</button><output>${+v}</output><button data-k="${k}" data-d="1" aria-label="Mais">+</button></div></div>`;
function playerDlg(i) {
  const p = game.p[i];
  open(`<label>Nome<input id="pName" maxlength="24" value="${esc(p.name)}"></label>${decks.length ? `<label>Deck<select id="pDeck"><option value="">Sem deck</option>${decks.map(d => `<option value="${esc(d.id)}"${d.id === p.deck ? ' selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>` : ''}<h3>Dano de comandante recebido</h3>
<p class="soft">Também desce a vida. Com 21 do mesmo comandante, o jogador perde.</p>
${game.p.map((o, j) => j === i ? '' : step('De ' + o.name, j, p.cmd[j])).join('')}${step('Veneno', 'x', p.poison)}<button class="go" data-close>Feito</button>`);
  mark();
  $('pName').oninput = e => { p.name = e.target.value || 'Jogador ' + (i + 1); tile(i); saveGame(); };
  if ($('pDeck')) $('pDeck').onchange = e => {
    const d = decks.find(x => x.id === e.target.value), c = d && cmdr(d); p.deck = d?.id || ''; p.card = c ? { ...c } : null; saveGame(); renderBoard();
    if (c) loadCards([c]).then(paint);
  };
  body.onclick = e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const d = +b.dataset.d, k = b.dataset.k;
    if (k === 'x') p.poison = Math.max(0, p.poison + d);
    else if (p.cmd[k] + d >= 0) { p.cmd[k] += d; p.life -= d; }
    b.parentNode.querySelector('output').textContent = k === 'x' ? p.poison : p.cmd[k]; tile(i); saveGame();
  };
}
dlg.addEventListener('close', () => { body.onclick = null; });
$('hub').onclick = () => {
  open(`<h2>Mesa</h2><div class="row"><button id="mUndo" class="grow">Anular</button><button id="mFirst" class="grow">Quem começa</button><button id="mDice" class="grow">Lançar d20</button></div>
<p id="mOut" class="warn" role="status" hidden></p>
<div class="row"><label class="grow">Jogadores<select id="mN">${[2, 3, 4, 5, 6].map(n => `<option${n === game.n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
<label class="grow">Vida inicial<select id="mL">${[20, 25, 30, 40, 50, 60].map(n => `<option${n === game.start ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
<button id="mNew" class="go">Começar jogo novo</button><div class="row">${me && cloud ? '<button class="grow" data-act="logout">Sair da conta</button>' : cfg ? '' : '<button class="grow" data-act="login">Página de entrada</button>'}${standalone() ? '' : '<button class="grow" data-act="install">Instalar app</button>'}</div><button class="flat" data-close>Voltar à mesa</button>`);
  const out = t => { $('mOut').hidden = false; $('mOut').textContent = t; }, rnd = n => Math.floor(Math.random() * n);
  $('mUndo').onclick = () => { if (!undo.length) return out('Não há nada para anular.'); for (const k in deltas) { clearTimeout(deltas[k].t); delete deltas[k]; } game = JSON.parse(undo.pop()); saveGame(); renderBoard(); out('Última alteração anulada.'); };
  $('mFirst').onclick = () => { close(); roulette(rnd(game.n)); };
  $('mDice').onclick = () => { close(); $('die').showModal(); roll(); };
  $('mNew').onclick = () => { mark(); for (const k in deltas) { clearTimeout(deltas[k].t); delete deltas[k]; } game = fresh(+$('mN').value, +$('mL').value, game.p); saveGame(); renderBoard(); close(); };
};
let spin, rolling;
function roulette(end) {
  clearTimeout(spin); const el = [...$('board').children], total = game.n * (calm ? 0 : 4) + end; let i = calm ? end : 0;
  const go = () => {
    el.forEach((x, j) => x.classList.toggle('pick', j === i % game.n));
    if (i++ < total) { spin = setTimeout(go, 60 + 260 * (i / total) ** 3); return; }
    buzz(120); toast('Começa ' + game.p[end].name); party(el[end]); spin = setTimeout(() => el[end].classList.remove('pick'), 2800);
  };
  go();
}
function roll() {
  clearInterval(rolling); const n = Math.floor(Math.random() * 20) + 1, s = $('dieSvg'), t0 = Date.now(); $('dieMsg').textContent = '';
  s.classList.remove('roll'); void s.getBoundingClientRect(); s.classList.add('roll');
  rolling = setInterval(() => {
    if (!calm && Date.now() - t0 < 950) { $('dieN').textContent = Math.floor(Math.random() * 20) + 1; return; }
    clearInterval(rolling); $('dieN').textContent = n; buzz(n === 20 ? [50, 40, 200] : 60);
    $('dieMsg').textContent = n === 20 ? 'Vinte natural!' : n === 1 ? 'Um. Que azar.' : 'Saiu ' + n;
    if (n === 20) party($('die'));
  }, 70);
}
$('dieGo').onclick = roll; $('dieX').onclick = () => $('die').close();
let lock;
async function awake() { try { if (tab === 'mesa' && !document.hidden) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch {} }
document.addEventListener('visibilitychange', () => awake());

/* ---------- Decks ---------- */
const SAMPLE = `Commander
1 Atraxa, Praetors' Voice

Deck
1 Sol Ring
1 Arcane Signet
1 Command Tower
1 Swords to Plowshares
1 Cultivate
1 Counterspell
1 Rhystic Study
1 Birds of Paradise
1 Eternal Witness
1 Cyclonic Rift
4 Forest
3 Island`;
const TYPES = [['Creature', 'Criaturas'], ['Planeswalker', 'Planeswalkers'], ['Instant', 'Mágicas instantâneas'], ['Sorcery', 'Feitiços'], ['Artifact', 'Artefactos'], ['Enchantment', 'Encantamentos'], ['Land', 'Terrenos']];
let deal = false, cur = null, who = 'mine', sortC = 0;
const count = d => d.cards.reduce((s, c) => s + c.q, 0);
const cmdr = d => d.cards.find(c => nameKey(c.n) === d.commander);
const noImg = () => netFail ? '<p class="warn">Sem ligação à Scryfall, por isso as cartas mostram só o nome.</p>' : '';
function renderDecks(load = true) {
  const g = gate(), el = $('deckPage');
  if (g) { el.innerHTML = '<h1>Decks</h1>' + g; return; }
  const d = cur && decks.find(x => x.id === cur);
  if (d) return renderDeck(d, load);
  cur = null;
  const list = decks.filter(x => who === 'mine' ? x.uid === me.uid : x.uid !== me.uid).sort((a, b) => b.t - a.t);
  el.innerHTML = `<div class="row"><h1 class="grow">Decks</h1><button class="go" id="newDeck">Novo deck</button></div>
${cloud ? `<div class="row seg"><button data-who="mine" aria-pressed="${who === 'mine'}">Os meus</button><button data-who="all" aria-pressed="${who !== 'mine'}">Dos amigos</button><span class="grow"></span><button class="flat" data-act="logout">Sair</button></div>` : ''}
${list.length ? `<div class="tiles">${list.map(x => { const c = cmdr(x); return `<button class="deck" data-deck="${esc(x.id)}"><div class="art ${sceneOf(c ? c.n : x.name)}" ${c ? `data-k="${esc(key(c))}" data-n="${esc(nameKey(c.n))}"` : ''}></div><div><b>${esc(x.name)}</b><small>${c ? esc(c.n) + ' · ' : ''}${count(x)} cartas${who === 'mine' ? '' : ' · ' + esc(x.owner)}</small></div></button>`; }).join('')}</div>`
    : who === 'mine' ? '<div class="empty"><h2>Ainda não tens decks</h2><p class="soft">Copia a lista de um deck no Moxfield e cola-a aqui, ou começa com um exemplo.</p><div class="row"><button class="go" id="imp1">Colar uma lista</button><button class="flat" id="sample">Abrir exemplo</button></div></div>'
    : '<div class="empty"><h2>Ainda sem decks de amigos</h2><p class="soft">Aparecem aqui assim que alguém do grupo criar um.</p></div>'}`;
  paint();
  if (load) loadCards(list.map(cmdr).filter(Boolean)).then(paint);
}
function renderDeck(d, load) {
  const mine = d.uid === me.uid, groups = new Map(), own = owned();
  d.cards.forEach((c, i) => {
    const t = infoOf(c)?.type.split(' // ')[0];
    const g = nameKey(c.n) === d.commander ? 'Comandante' : t ? (/Land/.test(t) ? 'Terrenos' : TYPES.find(([x]) => t.includes(x))?.[1] || 'Outras') : 'Cartas';
    if (!groups.has(g)) groups.set(g, []); groups.get(g).push([c, i]);
  });
  const order = ['Comandante', ...TYPES.map(x => x[1]), 'Outras', 'Cartas'];
  const have = d.cards.reduce((s, c) => s + Math.min(c.q, own.get(nameKey(c.n))?.q || 0), 0), n = count(d);
  const top = $('decks').parentNode.scrollTop;
  const k = cmdr(d); let ix = 0; const anim = deal; deal = false;
  $('deckPage').innerHTML = `<div class="hero art ${sceneOf(k ? k.n : d.name)}"${k ? ` data-k="${esc(key(k))}" data-n="${esc(nameKey(k.n))}"` : ''}><div class="row"><button class="flat" id="back">Voltar</button><span style="flex:1"></span><button id="exp">Copiar lista</button>${mine ? '<button id="edit">Editar</button>' : ''}</div>
<div><h1>${esc(d.name)}</h1><p class="soft">${n} cartas · ${mine && d.own !== false ? 'contam para a tua coleção' : `tens ${have} na coleção`}${mine ? '' : ' · deck de ' + esc(d.owner)}</p></div></div>${noImg()}
${mine ? '<form id="deckAdd" class="row"><input id="deckName" class="grow" list="sugg" autocomplete="off" placeholder="Adicionar carta ao deck" aria-label="Adicionar carta ao deck"><button class="go">Adicionar</button></form>' : ''}
${[...groups].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([g, cs]) => `<div class="stackd" style="gap:8px"><h3>${g} (${cs.reduce((s, [c]) => s + c.q, 0)})</h3><div class="cards${anim ? ' deal' : ''}">${cs.map(([c, i]) => cardHTML(c, `data-i="${i}" style="--i:${ix++}"`, c.q)).join('')}</div></div>`).join('')}`;
  $('decks').parentNode.scrollTop = top;
  paint();
  if (load) { const before = netFail; const miss = d.cards.some(c => !infoOf(c)); loadCards(d.cards).then(() => { if (cur === d.id && document.activeElement?.id !== 'deckName' && (miss || before !== netFail)) renderDecks(false); else paint(); }); }
}
function importDlg(title, isDeck, d, done) {
  open(`<form id="imF"><h2>${esc(title)}</h2>${isDeck ? `<label>Nome do deck<input id="imName" required maxlength="80" value="${esc(d?.name || '')}"></label>` : ''}
<label>${isDeck ? 'Lista de cartas' : 'Lista ou CSV'}<textarea id="imText" required placeholder="1 Sol Ring&#10;1 Arcane Signet (CMR) 297">${esc(d ? exportText(d) : ls.get('mesa.rascunho', ''))}</textarea></label>
<p class="soft">No Moxfield, abre o deck, escolhe exportar e copia o texto.${isDeck ? ' Um link não chega.' : ' O CSV da coleção também serve.'}</p>
<label>Ou escolhe um ficheiro<input id="imFile" type="file" accept=".txt,.csv,text/plain,text/csv"></label>
${isDeck ? `<label class="check"><input id="imOwn" type="checkbox"${d?.own === false ? '' : ' checked'}>Tenho estas cartas. Juntar à coleção.</label>` : ''}<p class="warn" id="imErr" hidden></p><button class="go">${d ? 'Guardar' : 'Importar'}</button><button type="button" class="flat" data-close>Cancelar</button>${d ? '<button type="button" class="flat" id="del">Apagar deck</button>' : ''}</form>`);
  if (!d) $('imText').oninput = e => ls.set('mesa.rascunho', e.target.value);
  $('imFile').onchange = async e => { const f = e.target.files[0]; if (f) $('imText').value = await f.text(); };
  $('imF').onsubmit = e => {
    e.preventDefault(); const t = $('imText').value, r = parseList(t);
    const err = /^https?:\/\//i.test(t.trim()) ? 'Isto é um link. Cola antes o texto exportado do Moxfield.' : !r.cards.length ? 'Não encontrei cartas nesta lista.' : '';
    if (err) { $('imErr').hidden = false; $('imErr').textContent = err; return; }
    if (!d) ls.set('mesa.rascunho', '');
    const own = isDeck && $('imOwn').checked; close(); done(r, isDeck ? $('imName').value.trim() : '', own); if (r.bad.length) toast(`${r.bad.length} linhas não foram reconhecidas`);
  };
  if (d) $('del').onclick = () => ask(`Apagar "${d.name}"?`, 'Apagar', () => { removeDeck(d.id); cur = null; renderDecks(); });
}
const line = c => `${c.q} ${c.n}${c.set ? ` (${c.set.toUpperCase()})${c.num ? ' ' + c.num : ''}` : ''}${c.f ? ' *F*' : ''}`;
function exportText(d) { const k = cmdr(d); return (k ? `Commander\n${line(k)}\n\nDeck\n` : '') + d.cards.filter(c => c !== k).map(line).join('\n'); }
const newDeck = () => importDlg('Novo deck', true, null, (r, name, own) => { const d = { id: uid(), name, own, commander: r.commander || nameKey(r.cards[0].n), cards: r.cards }; saveDeck(d); cur = d.id; who = 'mine'; renderDecks(); toast(r.commander ? own ? 'Deck importado e cartas na coleção' : 'Deck importado' : 'A primeira carta ficou como comandante'); });
$('deckPage').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = decks.find(x => x.id === cur);
  if (b.id === 'newDeck' || b.id === 'imp1') newDeck();
  else if (b.id === 'sample') { const r = parseList(SAMPLE), x = { id: uid(), name: 'Exemplo Atraxa', commander: r.commander, cards: r.cards }; saveDeck(x); cur = x.id; deal = true; renderDecks(); }
  else if (b.dataset.deck) { cur = b.dataset.deck; deal = true; $('decks').parentNode.scrollTop = 0; renderDecks(); }
  else if (b.dataset.who) { who = b.dataset.who; renderDecks(); }
  else if (b.id === 'back') { cur = null; renderDecks(); }
  else if (b.id === 'edit') importDlg('Editar deck', true, d, (r, name, own) => { saveDeck({ ...d, name, own, commander: r.commander || d.commander, cards: r.cards }); renderDecks(); });
  else if (b.id === 'exp') { try { await navigator.clipboard.writeText(exportText(d)); toast('Lista copiada'); } catch { open(`<h2>Copia a lista</h2><textarea readonly>${esc(exportText(d))}</textarea><button data-close>Fechar</button>`); } }
  else if (b.dataset.i) cardDlg(d.cards[+b.dataset.i], d);
});
$('deckPage').addEventListener('submit', async e => {
  e.preventDefault(); const v = $('deckName').value.trim(), did = cur; if (!v) return;
  const n = await resolveName(v); if (!n) return toast('Não encontrei. Escolhe o nome na lista.');
  const d = structuredClone(decks.find(x => x.id === did)), o = d.cards.find(c => nameKey(c.n) === nameKey(n));
  if (o) o.q++; else d.cards.push({ q: 1, n }); saveDeck(d); renderDecks(); $('deckName')?.focus(); toast(n + ' adicionada');
});
function cardDlg(c, d, extra = '') {
  const f = infoOf(c), mine = d && d.uid === me.uid;
  open(`<div class="tilt">${cardHTML(c).replace('class="card', 'tabindex="-1" class="card big')}</div><h2 style="text-align:center">${esc(c.n)}</h2>
<p class="soft" style="text-align:center">${esc(f?.type || '')}${f?.eur ? ` · cerca de ${esc(f.eur)} €` : ''}</p>
${mine ? `<div class="row" style="justify-content:center">${step('', 'q', c.q)}${nameKey(c.n) === d.commander ? '' : '<button id="mkC">Tornar comandante</button>'}</div>` : ''}${extra}<button class="flat" data-close>Fechar</button>`);
  paint();
  const big = body.querySelector('.big'), set = (x, y, o) => { for (const [k, v] of Object.entries({ '--ry': (x - .5) * 34 + 'deg', '--rx': (.5 - y) * 26 + 'deg', '--mx': x * 100 + '%', '--my': y * 100 + '%', '--o': o })) big.style.setProperty(k, v); };
  if (!calm) { big.onpointermove = e => { const r = big.parentNode.getBoundingClientRect(); set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), .75); }; big.onpointerleave = big.onpointerup = () => set(.5, .5, .25); }
  if (!mine) return;
  const k = id(c), upd = fn => { const x = structuredClone(decks.find(y => y.id === d.id)); fn(x); saveDeck(x); renderDecks(false); };
  if ($('mkC')) $('mkC').onclick = () => { upd(x => x.commander = nameKey(c.n)); close(); };
  body.onclick = e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    let q = 0; upd(x => { const y = x.cards.find(z => id(z) === k); if (!y) return; y.q += +b.dataset.d; q = y.q; if (q < 1) x.cards = x.cards.filter(z => z !== y); });
    if (q < 1) { close(); toast('Carta retirada do deck'); } else b.parentNode.querySelector('output').textContent = q;
  };
}

/* ---------- Coleção ---------- */
// Junta por nome: cartas soltas (coll) + cartas dos meus decks marcados como "tenho"
const mineDecks = () => decks.filter(d => d.uid === me?.uid && d.own !== false);
function owned() {
  const m = new Map(), get = c => { const k = nameKey(c.n); let o = m.get(k); if (!o) m.set(k, o = { k, c, q: 0, loose: 0, ids: [], decks: [], eds: new Set() }); if (c.set && !o.c.set) o.c = c; if (c.set || c.f) o.eds.add([c.set?.toUpperCase(), c.f ? 'foil' : ''].filter(Boolean).join(' ')); o.q += c.q; return o; };
  for (const [k, c] of Object.entries(coll)) { const o = get(c); o.loose += c.q; o.ids.push(k); }
  for (const d of mineDecks()) for (const c of d.cards) { const o = get(c), e = o.decks.find(x => x.id === d.id); if (e) e.q += c.q; else o.decks.push({ id: d.id, name: d.name, q: c.q }); }
  return m;
}
const COLORS = { W: ['Branco', '#f3e7bd', '#40351a'], U: ['Azul', '#3d8fd1', '#fff'], B: ['Preto', '#59465f', '#fff'], R: ['Vermelho', '#dc4a35', '#fff'], G: ['Verde', '#3c9259', '#fff'], M: ['Multicolor', '#d9a83a', '#33230a'], C: ['Incolor', '#b9b2bd', '#2a232d'], L: ['Terrenos', '#96694a', '#fff'] };
const RAR = { mythic: ['Mítica', '#ff7433'], rare: ['Rara', '#e8bf4e'], uncommon: ['Incomum', '#a9cbe0'], common: ['Comum', '#8d8493'], special: ['Especial', '#c58af0'], bonus: ['Bónus', '#c58af0'] };
const typeOf = f => { const t = f.type.split(' // ')[0]; return /Land/.test(t) ? 'Terrenos' : TYPES.find(([x]) => t.includes(x))?.[1] || 'Outras'; };
const colorOf = f => typeOf(f) === 'Terrenos' ? 'L' : f.col.length > 1 ? 'M' : f.col[0] || 'C';
const UNK = 'Por identificar';
const cs = Object.assign({ group: 'cor', type: '', rar: '', col: [] }, ls.get('mesa.filtro', {})), shut = new Set();
const pip = c => `<span class="pip" style="background:${COLORS[c][1]};color:${COLORS[c][2]}" title="${COLORS[c][0]}">${c}</span>`;
const gem = r => `<i class="gem" style="background:${RAR[r]?.[1] || '#8d8493'}"></i>`;
function tags(f) {
  if (!f) return '<div class="tags soft">Por identificar</div>';
  return `<div class="tags"><span style="display:flex">${(f.col.length ? f.col : ['C']).filter(c => COLORS[c]).map(pip).join('')}</span><span>${esc(TYPE1[typeOf(f)] || 'Outra')}</span>${f.rar ? `<span>${gem(f.rar)}${esc(RAR[f.rar]?.[0] || f.rar)}</span>` : ''}</div>`;
}
const TYPE1 = { Criaturas: 'Criatura', Planeswalkers: 'Planeswalker', 'Mágicas instantâneas': 'Instantânea', Feitiços: 'Feitiço', Artefactos: 'Artefacto', Encantamentos: 'Encantamento', Terrenos: 'Terreno' };
$('cType').innerHTML += [...TYPES.map(x => x[1]), 'Outras'].map(t => `<option>${t}</option>`).join('');
$('cRar').innerHTML += Object.entries(RAR).slice(0, 4).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
let shown = 120, loading = false;
function groupsOf(o, f) {
  if (cs.group === 'nome') return [front(o.c.n)[0].toUpperCase()];
  if (cs.group === 'deck') return [...o.decks.map(d => d.name), ...(o.loose ? ['Fora dos decks'] : [])];
  if (!f) return [UNK];
  if (cs.group === 'tipo') return [typeOf(f)];
  if (cs.group === 'rar') return [!f.rar ? UNK : RAR[f.rar]?.[0] || 'Especial'];
  if (cs.group === 'custo') return [typeOf(f) === 'Terrenos' ? 'Terrenos' : f.cmc === null ? UNK : f.cmc >= 7 ? 'Custo 7 ou mais' : 'Custo ' + Math.floor(f.cmc)];
  return [COLORS[colorOf(f)][0]];
}
const ORDER = () => ({ cor: Object.values(COLORS).map(x => x[0]), tipo: [...TYPES.map(x => x[1]), 'Outras'], rar: Object.values(RAR).map(x => x[0]) })[cs.group];
function renderColl(load = true) {
  const g = gate(); $('collGate').innerHTML = g; $('collBody').hidden = $('collImport').hidden = !!g; if (g) return;
  const all = [...owned().values()].map(o => ({ ...o, f: infoOf(o.c) })), q = $('collSearch').value.trim().toLowerCase(), sum = a => a.reduce((s, o) => s + o.q, 0);
  const eur = all.reduce((s, o) => s + (+o.f?.eur || 0) * o.q, 0);
  $('collCount').innerHTML = `<b style="font:700 34px/1 Grenze,Georgia,serif">${sum(all)}</b> cartas, ${all.length} diferentes${eur >= 1 ? ` · cerca de ${Math.round(eur)} €` : ''}`;
  $('cGroup').value = cs.group; $('cType').value = cs.type; $('cRar').value = cs.rar;
  $('collBar').className = 'cbar' + (cs.col.length ? ' on' : '');
  $('collBar').innerHTML = Object.entries(COLORS).map(([k, [n, bg, ink]]) => { const x = sum(all.filter(o => o.f && colorOf(o.f) === k)); return `<button data-col="${k}" style="background:${bg};color:${ink}" aria-pressed="${cs.col.includes(k)}" aria-label="${n}: ${x} cartas">${k === 'M' ? '★' : k === 'L' ? '▲' : k}<small>${x}</small></button>`; }).join('');
  const filt = cs.type || cs.rar || cs.col.length;
  const list = all.filter(o => o.c.n.toLowerCase().includes(q) && (!filt || o.f && (!cs.type || typeOf(o.f) === cs.type) && (!cs.rar || o.f.rar === cs.rar) && (!cs.col.length || cs.col.includes(colorOf(o.f))))).sort((a, b) => a.c.n.localeCompare(b.c.n));
  const gs = new Map(); for (const o of list) for (const n of groupsOf(o, o.f)) { if (!gs.has(n)) gs.set(n, []); gs.get(n).push(o); }
  const ord = ORDER(), rank = n => n === UNK || n === 'Fora dos decks' ? 999 : ord ? ord.indexOf(n) : 0;
  const names = [...gs.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  let room = shown, cut = false;
  const col = n => Object.values(COLORS).find(x => x[0] === n)?.[1] || Object.values(RAR).find(x => x[0] === n)?.[1] || '';
  $('collList').innerHTML = (netFail && all.some(o => !o.f?.rar) ? '<p class="warn">Sem ligação à Scryfall. Algumas cartas ficam sem raridade, custo ou preço.</p>' : '') + (list.length ? '<div class="thead"><span>Carta</span><span>Qtd.</span></div>' + names.map(n => {
    const os = gs.get(n), closed = shut.has(cs.group + n), part = closed ? os.slice(0, 40) : os.slice(0, Math.max(0, room)); if (!closed) { room -= os.length; if (part.length < os.length) cut = true; }
    if (!part.length) return '';
    const inDeck = o => cs.group !== 'deck' ? o.q : n === 'Fora dos decks' ? o.loose : o.decks.filter(d => d.name === n).reduce((s, d) => s + d.q, 0);
    return `<details class="grp" data-g="${esc(n)}"${closed ? '' : ' open'} style="${col(n) ? '--gc:' + col(n) : ''}"><summary>${col(n) ? `<i class="gem" style="background:${col(n)};width:14px;height:14px"></i>` : ''}<span>${esc(n)}</span><span>${os.reduce((s, o) => s + inDeck(o), 0)}</span></summary>${part.map(o => `<button class="item" data-id="${esc(o.k)}">${cardHTML(o.c).replace(/^<button/, '<span').replace(/<\/button>$/, '</span>')}<span><b>${esc(o.c.n)}</b>${tags(o.f)}<small>${esc([...o.decks.map(d => d.name), ...o.eds].join(' · '))}</small></span><output>${inDeck(o)}</output></button>`).join('')}</details>`;
  }).join('') : all.length ? '<p class="soft">Nenhuma carta com estes filtros.</p>' : '<div class="empty"><h2>A coleção está vazia</h2><p class="soft">Cria um deck e as cartas dele aparecem aqui. Também podes escrever uma carta em cima ou importar uma lista.</p></div>');
  $('more').hidden = !cut; paint();
  for (const d of $('collList').querySelectorAll('details')) d.ontoggle = () => { const k = cs.group + d.dataset.g; d.open ? shut.delete(k) : shut.add(k); };
  if (load && tab === 'colecao' && !loading) {
    const miss = all.filter(o => !info.has(key(o.c))).map(o => o.c); if (!miss.length) return;
    loading = true; const n = info.size, was = netFail; $('collLoad').hidden = false;
    loadCards(miss).finally(() => { loading = false; $('collLoad').hidden = true; if (info.size !== n || netFail !== was) renderColl(false); });
  }
}
const saveF = () => { shown = 120; ls.set('mesa.filtro', cs); renderColl(false); };
$('collBar').onclick = e => { const k = e.target.closest('[data-col]')?.dataset.col; if (k) { cs.col = cs.col.includes(k) ? cs.col.filter(x => x !== k) : [...cs.col, k]; saveF(); } };
$('cGroup').onchange = e => { cs.group = e.target.value; saveF(); };
$('cType').onchange = e => { cs.type = e.target.value; saveF(); };
$('cRar').onchange = e => { cs.rar = e.target.value; saveF(); };
function addColl(cards) { const ks = cards.map(c => { const k = id(c); coll[k] = { ...c, q: (coll[k]?.q || 0) + c.q }; return k; }); saveColl(ks); renderColl(); }
$('collImport').onclick = () => importDlg('Importar para a coleção', false, null, r => { addColl(r.cards); toast(`${r.cards.reduce((s, c) => s + c.q, 0)} cartas adicionadas`); });
$('addForm').onsubmit = async e => {
  e.preventDefault(); const r = parseList($('addName').value).cards[0]; if (!r) return;
  const n = await resolveName(r.n); if (!n) return toast('Não encontrei. Escolhe o nome na lista.');
  addColl([{ ...r, n }]); $('addName').value = ''; $('addName').focus(); toast(n + ' adicionada');
};
$('collSearch').oninput = () => { shown = 120; clearTimeout(sortC); sortC = setTimeout(() => renderColl(false), 150); };
$('more').onclick = () => { shown += 120; renderColl(false); };
$('collList').addEventListener('click', e => { const it = e.target.closest('.item'); if (it) collDlg(it.dataset.id); });
function collDlg(k) {
  const o = owned().get(k); if (!o) return;
  cardDlg(o.c, null, `<div style="display:grid;justify-content:center">${tags(infoOf(o.c))}</div>${step('Fora dos decks', 'q', o.loose)}${o.decks.map(d => `<div class="row"><span class="grow">${esc(d.name)}</span><b style="width:114px;text-align:center">${+d.q}</b></div>`).join('')}<div class="row"><b class="grow">Total</b><b id="cTot" style="width:114px;text-align:center">${o.q}</b></div>`);
  body.onclick = e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const now = owned().get(k), d = +b.dataset.d, i = now?.ids[0] || id(o.c);
    if (d < 0 && !now?.loose) return;
    coll[i] = coll[i] ? { ...coll[i], q: coll[i].q + d } : { ...o.c, q: 1 }; if (coll[i].q < 1) delete coll[i];
    saveColl([i]); const n = owned().get(k); b.parentNode.querySelector('output').textContent = n?.loose || 0; $('cTot').textContent = n?.q || 0; renderColl(false);
  };
}

/* ---------- Separadores ---------- */
let tab = 'mesa';
function show(t) {
  tab = t; for (const s of ['mesa', 'decks', 'colecao']) $(s).hidden = s !== t;
  document.querySelectorAll('nav button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  ls.set('mesa.tab', t); $('mesa').parentNode.scrollTop = 0;
  if (t === 'decks') renderDecks(); if (t === 'colecao') renderColl(); awake();
}
function renderAll() { renderDecks(); renderColl(); }
document.querySelector('nav').onclick = e => { const t = e.target.closest('button')?.dataset.tab; if (t) { if (t === 'decks' && tab === 'decks') cur = null; show(t); } };
renderBoard();
loadCards(game.p.map(p => p.card).filter(Boolean)).then(paint);
const last = ls.get('mesa.tab', 'mesa');
show(['mesa', 'decks', 'colecao'].includes(last) ? last : 'mesa');
if (!cfg) { $('eDemo').after($('ePe')); $('ePe').style.cssText = 'margin:0 0 18px;padding:0;border:0'; $('eGuest').className = 'full go'; $('ePe').prepend($('eGuest')); }
// Com contas ligadas, nada abre sem login. Quem já entrou neste aparelho pode abrir a mesa sem internet
if (!ls.get(cfg ? 'mesa.membro' : 'mesa.visita', 0)) entry(true);
if (!window.claude && location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
