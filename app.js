{
const VERSION = '5.2'; // tem de ser igual ao "app-version" do index.html
// Se o index.html e o app.js forem de versões diferentes (atualização a meio ou memória do navegador), vai buscar tudo de novo
if (document.querySelector('meta[name=app-version]')?.content !== VERSION) {
  let tried = false; try { tried = sessionStorage.getItem('mesa.recarga') === VERSION; sessionStorage.setItem('mesa.recarga', VERSION); } catch { tried = true; }
  const again = () => Promise.all(['./', 'index.html', 'app.js', 'config.js'].map(u => fetch(u, { cache: 'reload' }).catch(() => {}))).then(() => location.reload());
  document.body.innerHTML = '<div style="margin:auto;padding:24px;max-width:360px;text-align:center"><h1>A atualizar</h1><p>A nova versão ainda está a chegar. Se isto não passar, espera uns minutos e tenta outra vez.</p><button class="go">Tentar outra vez</button></div>';
  document.querySelector('button').onclick = again;
  if (!tried) again();
  throw new Error('Versões diferentes de index.html e app.js');
}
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
    if (!f?.art || el.dataset.a === f.art) continue;
    // Só troca o cenário quando a arte já carregou
    const im = new Image(); el.dataset.a = f.art; im.onload = () => { el.style.backgroundImage = `url("${f.art.replace(/["\\\n]/g, encodeURIComponent)}")`; }; im.src = f.art;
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
  if (a === 'conta') accountDlg();
  if (a === 'logout') { if (dlg.open) close(); if (cloud) cloud.logout(); else { ls.set('mesa.visita', 0); entry(true); } }
});

function accountDlg() {
  const on = me && cloud, mail = on ? cloud.auth.currentUser?.email || '' : '', mine = me ? decks.filter(d => d.uid === me.uid).length : 0;
  open(`<div class="friend" style="margin:0"><i class="${sceneOf(on ? me.uid : 'demo')}" style="width:56px;height:56px;font-size:28px">${esc(on ? [...me.name][0].toUpperCase() : '?')}</i><div><h2>${esc(on ? me.name : cfg ? 'Sem sessão iniciada' : 'Demonstração')}</h2><p class="soft" style="overflow-wrap:anywhere">${esc(on ? mail : cfg ? 'Entra para veres os teus dados.' : 'Os dados ficam só neste aparelho.')}</p></div></div>
${on ? `<p class="soft">${mine} ${mine === 1 ? 'deck guardado' : 'decks guardados'} na tua conta.</p>` : ''}
${standalone() ? '' : '<button data-act="install">Instalar no telemóvel</button>'}
${on || !cfg ? '<button class="go" data-act="logout">Logout</button>' : '<button class="go" data-act="login">Entrar</button>'}
<button class="flat" data-close>Fechar</button><p class="soft" style="font-size:13px;text-align:center">Pass Turn ${VERSION}</p>`);
}

/* ---------- Entrada: login, registo e instalação ---------- */
let isNew = false, installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const fail = (el, t) => { $(el).hidden = !t; $(el).textContent = t || ''; };
function entry(on) {
  $('entrada').hidden = !on; document.querySelector('main').inert = document.querySelector('nav').inert = on;
  if (!on) { $('ePass').value = ''; maybeTips(); return; }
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
let won = -1, arranging = false;
function fresh(n = 4, life = 40, olds = []) {
  const p = Array.from({ length: n }, (_, i) => ({ name: olds[i]?.name || 'Jogador ' + (i + 1), card: olds[i]?.card || null, deck: olds[i]?.deck || '', s: olds[i]?.s, life, poison: 0, cmd: Array(6).fill(0), mk: {}, tm: 0, turns: 0, dealt: 0 }));
  const used = new Set(p.map(x => x.s)); for (const x of p) if (x.s === undefined) { x.s = [0, 1, 2, 3, 4, 5].find(k => !used.has(k)); used.add(x.s); }
  return { n, start: life, p, log: [] };
}
let game = ls.get('mesa.jogo', null) || fresh(), undo = [];
game.log ||= []; game.p.forEach((p, i) => { p.s ??= i; p.mk ||= {}; });
let lay = ls.get('mesa.lugares', innerWidth >= 900 ? 'mim' : 'frente');
const deltas = {};
const dead = p => p.life <= 0 || p.poison >= 10 || p.cmd.some(x => x >= 21);
const saveGame = () => ls.set('mesa.jogo', game);
const mark = () => { undo.push(JSON.stringify(game)); if (undo.length > 60) undo.shift(); };
const note = x => { game.log.push([game.turn?.n || 0, x]); if (game.log.length > 150) game.log.shift(); };
const clearDeltas = () => { for (const k in deltas) { clearTimeout(deltas[k].t); delete deltas[k]; } };
const rowsOf = () => game.n === 2 ? 2 : Math.ceil(game.n / 2);
const wideAt = i => game.n === 2 || (game.n % 2 === 1 && i === game.n - 1);
function angle(i) {
  if (lay === 'mim') return 0;
  if (wideAt(i)) return game.n === 2 && i === 0 ? 180 : 0;
  if (lay === 'lados') return i % 2 ? 270 : 90;
  return Math.floor(i / 2) < Math.floor(rowsOf() / 2) ? 180 : 0;
}
// Vetor do ecrã visto por quem está sentado nesse lugar
const local = (i, x, y) => ({ 0: [x, y], 90: [y, -x], 180: [-x, -y], 270: [-y, x] })[angle(i)];

const svg = (d, z = 22) => `<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
const MK = {
  mon: { n: 'Monarca', c: '#ffd35c', flag: 1, i: svg('<path d="M3 19 2 7l6 5 4-9 4 9 6-5-1 12z"/>') },
  ini: { n: 'Iniciativa', c: '#8fdcf2', flag: 1, i: svg('<path d="M12 2c4 4 6 6 6 10a6 6 0 0 1-12 0c0-2 1-3 2-5 1 2 2 2 2 2 1-2 1-4 2-7zM10 19h4v3h-4z"/>') },
  tax: { n: 'Taxa comandante', c: '#d9c7de', step: 2, i: svg('<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v4h4v2h-4v4h-2v-4H7v-2h4V7z"/>') },
  ven: { n: 'Veneno', c: '#a6dc6c', i: svg('<path d="M12 2c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z"/>') },
  en: { n: 'Energia', c: '#ffb06b', i: svg('<path d="M14 2 4 14h6l-1 8 11-13h-7z"/>') },
  xp: { n: 'Experiência', c: '#ff9fc0', i: svg('<path d="m12 2 3 7 7 .600-5.500 4.800L18.300 22 12 18l-6.300 4 1.800-7.600L2 9.600 9 9z"/>') }
};
const mkGet = (p, k) => k === 'ven' ? p.poison : p.mk[k] || 0;
const mkSet = (p, k, v) => { if (k === 'ven') p.poison = v; else if (v) p.mk[k] = v; else delete p.mk[k]; };
$('tray').lastElementChild.innerHTML = Object.entries(MK).map(([k, m]) => `<button class="mk" data-new="${k}" style="--mc:${m.c}">${m.i}${m.n}</button>`).join('');

const SWORD = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 3 20 9 10 18l-4-4 9-10zM4 13l7 7-2 2-2.500-2.500L3 23l-2-2 3.500-3.500L2 15z"/></svg>';
function renderBoard() {
  $('board').className = arranging ? 'arr' : '';
  $('board').innerHTML = game.p.map((p, i) => {
    const a = angle(i), art = p.card ? ` art" data-k="${esc(key(p.card))}" data-n="${esc(nameKey(p.card.n))}` : '';
    return `<div class="p${wideAt(i) ? ' wide' : ''}" data-i="${i}"><div class="in s${+p.s}${a % 180 ? ' side' : ''}${art}" style="rotate:${a}deg">
<button class="hit" data-d="-1" aria-label="Menos vida para ${esc(p.name)}">−</button><button class="hit" data-d="1" aria-label="Mais vida para ${esc(p.name)}">+</button>
<div class="life"></div><button class="delta" hidden></button><div class="mks"></div><button class="foot"><i class="med s${+p.s}${art}">${SWORD}</i><span></span></button></div></div>`;
  }).join('');
  $('mesa').style.setProperty('--ctl', rowsOf() === 3 ? '33.5%' : '50%');
  won = -2; game.p.forEach((p, i) => { wasDead[i] = dead(p); });
  game.p.forEach((_, i) => tile(i)); winner(); paint(); turnUI();
}
// Ordem à volta da mesa, no sentido dos ponteiros do relógio
const seats = () => { const a = game.p.map((_, i) => i); return [0, ...a.filter(i => i % 2), ...a.filter(i => i && i % 2 === 0).reverse()]; };
function turnUI() {
  const t = game.turn;
  [...$('board').children].forEach((el, i) => el.classList.toggle('turn', !!t && t.i === i));
  $('passN').textContent = arranging ? 'Lugares' : won >= 0 ? 'Fim' : t ? 'Turno ' + t.n : 'Sorteio';
  $('passT').textContent = arranging ? 'Feito' : won >= 0 ? 'Desforra' : t ? 'Passar' : 'Começar'; clock();
}
/* Tempo, ecrã inteiro e roda de opções */
const clockTxt = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
function clock() { const x = game.turn?.at && won < 0 && !arranging ? clockTxt(Date.now() - game.turn.at) : ''; if ($('passC').textContent !== x) $('passC').textContent = x; }
setInterval(() => { if (!document.hidden && tab === 'mesa') clock(); }, 1000);
// Soma o tempo do turno a quem estava a jogar (no máximo 1 hora, para o caso de a app ficar esquecida)
function closeTurn() { const t = game.turn, p = t && game.p[t.i]; if (!p || !t.at) return; p.tm = (p.tm || 0) + Math.min(36e5, Date.now() - t.at); p.turns = (p.turns || 0) + 1; }
function immerse(on) {
  document.body.classList.toggle('imm', on);
  if (on && innerWidth < 900 && !ls.get('mesa.immdica', 0)) { ls.set('mesa.immdica', 1); setTimeout(() => toast('Para voltar aos separadores, segura no botão do centro e toca em Ecrã'), 2600); }
}
const radial = on => { $('rad').hidden = !on; if (on) tray(false); };

function newGame(n, life) { mark(); clearDeltas(); clearTimeout(spin); game = fresh(n, life, game.p); saveGame(); renderBoard(); }
function pass() {
  if (arranging) { arranging = false; return renderBoard(); }
  if (won >= 0) return rematch();
  const t = game.turn; if (!t) return roulette(Math.floor(Math.random() * game.n));
  const s = seats(); let k = s.indexOf(t.i), n = t.n;
  for (let j = 0; j < s.length; j++) { k = (k + 1) % s.length; if (s[k] === t.first) n++; if (!dead(game.p[s[k]])) break; }
  for (const x in deltas) settle(+x);
  mark(); closeTurn(); game.turn = { i: s[k], first: t.first, n, at: Date.now() }; saveGame(); turnUI(); buzz(25);
}
function rematch() { $('win').close(); newGame(game.n, game.start); roulette(Math.floor(Math.random() * game.n)); }
let radUp = 0;
$('pass').onclick = () => { if (dragged || Date.now() - radUp < 500) return; if (!$('rad').hidden) return radial(false); pass(); };
$('pass').oncontextmenu = e => { e.preventDefault(); if (!arranging) radial(true); };
$('rad').addEventListener('click', e => { if (e.target.closest('button')) setTimeout(() => radial(false)); });
$('rUndo').onclick = () => toast(undoLast() ? 'Última alteração anulada' : 'Não há nada para anular');
$('rDice').onclick = () => { $('die').showModal(); roll(); };
$('rNav').onclick = () => immerse(!document.body.classList.contains('imm'));
function undoLast() {
  if (!undo.length) return false;
  clearDeltas(); const bare = g => JSON.stringify({ ...g, log: 0 }), now = bare(game); let was = undo.pop(); while (undo.length && bare(JSON.parse(was)) === now) was = undo.pop();
  game = JSON.parse(was); saveGame(); renderBoard(); return true;
}
function winDlg(w) {
  if (won !== w || $('win').open || dlg.open) return; const p = game.p[w], c = p.card, dk = decks.find(d => d.id === p.deck), top = [...game.p].sort((a, b) => (b.dealt || 0) - (a.dealt || 0))[0];
  const slow = game.p.filter(x => x.turns).sort((a, b) => b.tm / b.turns - a.tm / a.turns)[0], took = game.t0 ? clockTxt((game.t1 || Date.now()) - game.t0) : '–';
  $('win').innerHTML = `<div class="top art s${+p.s}"${c ? ` data-k="${esc(key(c))}" data-n="${esc(nameKey(c.n))}"` : ''}><small>Vitória!</small><h2>${esc(p.name)}</h2><p>${esc(dk ? 'com ' + dk.name : c ? 'com ' + c.n : `com ${p.life} de vida`)}</p></div>
<dl><div><dt>Duração</dt><dd>${took}</dd></div><div><dt>Turnos</dt><dd>${+(game.turn?.n || 0) || '–'}</dd></div><div><dt>Mais dano</dt><dd>${top?.dealt ? `${esc(top.name)} <small>${+top.dealt}</small>` : '–'}</dd></div><div><dt>Mais lento</dt><dd>${slow ? `${esc(slow.name)} <small>${clockTxt(slow.tm / slow.turns)} por turno</small>` : '–'}</dd></div></dl>
<div class="row"><button class="go" id="wAgain">Desforra</button><button id="wUndo">Anular</button><button class="flat" id="wSee">Ver mesa</button></div>`;
  $('win').showModal(); paint(); party($('win'));
  $('wAgain').onclick = rematch; $('wSee').onclick = () => $('win').close(); $('wUndo').onclick = () => { $('win').close(); undoLast(); if (game.turn) immerse(true); };
}
function winner() {
  const alive = game.p.map((p, i) => dead(p) ? -1 : i).filter(i => i >= 0), w = alive.length === 1 ? alive[0] : -1;
  if (w === won) return;
  const quiet = won === -2; won = w; turnUI();
  [...$('board').children].forEach((el, i) => el.classList.toggle('win', i === w));
  if (w >= 0 && !quiet) { note(game.p[w].name + ' venceu'); closeTurn(); game.t1 = Date.now(); saveGame(); immerse(false); buzz([60, 50, 60, 50, 200]); party($('board').children[w]); setTimeout(() => winDlg(w), 1500); }
}
function party(el) {
  if (calm) return;
  for (let i = 0; i < 34; i++) {
    const s = document.createElement('i'), a = Math.random() * 6.3, d = 90 + Math.random() * 190; s.className = 'spark';
    s.style.cssText = `background:${['#ffe08a', '#ff7a59', '#fff', '#8fdcf2', '#ff9fc0'][i % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${Math.random() * 900}deg;animation-delay:${Math.random() * .25}s`;
    s.onanimationend = () => s.remove(); el.append(s);
  }
}
function replay(el, cls) { el.classList.remove('up', 'down', 'dying', 'hurt'); void el.offsetWidth; el.classList.add(cls); }
function tile(i) {
  const el = $('board').children[i], p = game.p[i];
  el.classList.toggle('dead', dead(p));
  if (dead(p) && !wasDead[i]) { replay(el.firstElementChild, 'dying'); buzz(180); note(p.name + ' foi eliminado'); }
  wasDead[i] = dead(p);
  const L = el.querySelector('.life'), old = L.textContent;
  if (old !== '' && +old !== p.life) replay(L, p.life > +old ? 'up' : 'down');
  L.textContent = p.life; if (won !== -2) winner();
  const D = el.querySelector('.delta'), v = deltas[i]?.v; D.hidden = !v;
  if (v) { D.innerHTML = `${v > 0 ? '+' : '−'}${Math.abs(v)}${UNDO}`; D.setAttribute('aria-label', 'Anular ' + v); }
  el.firstElementChild.style.setProperty('--low', Math.max(0, Math.min(1, (13 - p.life) / 12)));
  el.querySelector('.foot span').innerHTML = `<b>${esc(p.name)}</b>${esc(decks.find(d => d.id === p.deck)?.name || '') && `<small>${esc(decks.find(d => d.id === p.deck).name)}</small>`}`;
  const ms = Object.keys(MK).filter(k => mkGet(p, k)), cd = game.p.map((o, j) => [o, j, p.cmd[j]]).filter(x => x[2] > 0), sig = ms.map(k => k + mkGet(p, k)).join() + cd.map(x => x[0].s + ':' + x[2] + (x[0].card?.n || '')).join(), box = el.querySelector('.mks');
  if (box.dataset.s !== sig) { box.dataset.s = sig; box.innerHTML = cd.map(([o, , v]) => `<button class="cd s${+o.s}${v >= 15 ? ' hot' : ''}${o.card ? ` art" data-k="${esc(key(o.card))}" data-n="${esc(nameKey(o.card.n))}` : ''}" style="--v:${Math.min(100, v / 21 * 100)}" aria-label="${v} de dano do comandante de ${esc(o.name)}">${+v}</button>`).join('') + ms.map(k => `<button class="mk" data-mk="${k}" style="--mc:${MK[k].c}" aria-label="${MK[k].n}${MK[k].flag ? '' : ' ' + +mkGet(p, k)}">${MK[k].i}${MK[k].flag ? '' : +mkGet(p, k)}</button>`).join(''); paint(); }
}
const UNDO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3"/></svg>';
function hurt(i, v) { const el = $('board').children[i].firstElementChild; el.style.setProperty('--hit', Math.min(.85, .25 + v / 25)); el.style.setProperty('--amp', Math.min(20, 4 + v)); if (!dead(game.p[i])) replay(el, 'hurt'); }
// Anula só o que acabou de acontecer a este jogador
function revert(i) {
  const x = deltas[i]; if (!x) return; clearTimeout(x.t); delete deltas[i]; const p = game.p[i]; p.life -= x.v;
  if (x.a) { if (x.a.c) p.cmd[x.a.i] -= x.a.v; game.p[x.a.i].dealt -= x.a.v; note('Anulado: dano a ' + p.name); } tile(i); saveGame(); buzz(20);
}
function settle(i) {
  const x = deltas[i]; if (!x) return; clearTimeout(x.t); delete deltas[i]; const p = game.p[i];
  // O dano de um ataque já ficou no registo
  const v = x.v + (x.a?.v || 0);
  if (p) { if (v) { note(`${p.name}: ${p.life - v} → ${p.life}`); saveGame(); } tile(i); }
}
function change(i, d) {
  const x = deltas[i] ||= { v: 0 };
  if (!x.v && !x.m) { mark(); x.m = 1; }
  game.p[i].life += d; x.v += d; clearTimeout(x.t); x.t = setTimeout(() => settle(i), 3500);
  if (d <= -10) hurt(i, 8);
  tile(i); saveGame();
}

/* ---------- Gestos na mesa ---------- */
const fingers = new Map(); let dragged = 0;
const tileAt = (x, y) => { const e = document.elementFromPoint(x, y)?.closest('.p'); return e ? +e.dataset.i : -1; };
const aim = i => [...$('board').children].forEach((e, j) => e.classList.toggle('aim', j === i));
function ghost(f, x, y) {
  const g = $('ghost'); if (x === undefined) { g.hidden = true; $('wire').innerHTML = ''; document.body.classList.remove('dragging'); return aim(-1); }
  if (g.hidden) {
    g.hidden = false; document.body.classList.add('dragging'); const k = f.k;
    g.className = k ? '' : 's' + game.p[f.i].s; g.style.cssText = k ? `background:${MK[k].c};color:#1c1016` : ''; g.innerHTML = k ? MK[k].i : '';
    if (!k) { const m = $('board').children[f.i].querySelector('.med'); if (m.style.backgroundImage) g.style.backgroundImage = m.style.backgroundImage; }
  }
  g.style.left = x + 'px'; g.style.top = y + 'px';
  if (f.type === 'atk') {
    const b = $('mesa').getBoundingClientRect(), x1 = f.x - b.left, y1 = f.y - b.top, x2 = x - b.left, y2 = y - b.top, mx = (x1 + x2) / 2 + (y2 - y1) * .18, my = (y1 + y2) / 2 - (x2 - x1) * .18;
    $('wire').innerHTML = `<path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="#1a0f1c" stroke-width="13" stroke-linecap="round"/><path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="#ff7a59" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/>`;
  }
  const t = tileAt(x, y); aim(t >= 0 && (t !== f.i || f.type !== 'atk') ? t : -1);
}
$('mesa').addEventListener('pointerdown', e => {
  if (e.button) return;
  const t = e.target, el = t.closest('.p'), i = el ? +el.dataset.i : -1, f = { i, x: e.clientX, y: e.clientY, n: 0 };
  if (!$('rad').hidden && !t.closest('#rad button, #ctl')) return radial(false);
  if (t.closest('.delta, .cd')) return;
  if (t.closest('#pass')) { if (arranging) return; f.type = 'rad'; f.h = setTimeout(() => { f.on = 1; dragged = 1; radial(true); buzz(20); }, 380); }
  else if (t.closest('.dial')) { if (t.closest('button')) return; f.type = 'dial'; f.v = dialV; }
  else if (t.closest('[data-new]')) { f.type = 'tok'; f.k = t.closest('[data-new]').dataset.new; f.i = -1; }
  else if (i < 0) return;
  else if (arranging) f.type = 'swap';
  else if (t.closest('.mk')) { f.k = t.closest('.mk').dataset.mk; f.type = MK[f.k].flag ? 'tok' : 'count'; f.v = mkGet(game.p[i], f.k); }
  else if (t.closest('.foot')) f.type = 'atk';
  else {
    f.type = 'life'; f.d = +(t.closest('.hit')?.dataset.d || 0);
    f.h = setTimeout(() => { f.held = 1; change(i, f.d * 10); f.h = setInterval(() => change(i, f.d * 10), 700); }, 550);
  }
  fingers.set(e.pointerId, f);
});
addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (!f) return;
  const dx = e.clientX - f.x, dy = e.clientY - f.y;
  if (f.type === 'rad') {
    if (!f.on && Math.hypot(dx, dy) > 14) { f.on = 1; dragged = 1; clearTimeout(f.h); radial(true); }
    if (f.on) { const o = document.elementFromPoint(e.clientX, e.clientY)?.closest('#rad button'); if (o !== f.o) { f.o?.classList.remove('on'); o?.classList.add('on'); f.o = o; if (o) buzz(10); } }
    return;
  }
  if (f.type === 'life') { if (!f.held && Math.hypot(dx, dy) > 24) { f.on = 1; clearTimeout(f.h); } return; }
  if (!f.on) { if (Math.hypot(dx, dy) < 10 || f.held) return; f.on = 1; clearTimeout(f.h); dragged = 1; if (f.type === 'count') mark(); }
  if (f.type === 'count' || f.type === 'dial') {
    // Para cima soma, para baixo tira, do ponto de vista do jogador. Mais rápido quanto mais longe
    const up = -local(f.i, dx, dy)[1], s = Math.sign(up) * Math.floor(Math.max(0, Math.abs(up) - 6) / 13 + Math.max(0, Math.abs(up) - 130) / 13);
    if (s === f.n) return; f.n = s; buzz(6);
    if (f.type === 'dial') setDial(Math.max(1, Math.min(99, f.v + s)));
    else { mkSet(game.p[f.i], f.k, Math.max(0, f.v + s * (MK[f.k].step || 1))); tile(f.i); saveGame(); }
  } else ghost(f, e.clientX, e.clientY);
});
function drop(e) {
  const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); clearTimeout(f.h); clearInterval(f.h);
  const cancel = e.type === 'pointercancel';
  if (!f.on) { if (f.type === 'life' && !f.held && f.d && !cancel) change(f.i, f.d); return; }
  setTimeout(() => { dragged = 0; }, 60);
  if (f.type === 'rad') { radUp = Date.now(); const o = f.o; if (o) { o.classList.remove('on'); setTimeout(() => o.click(), 70); } return; }
  if (['life', 'dial', 'count'].includes(f.type)) return;
  const t = tileAt(e.clientX, e.clientY), overCtl = document.elementFromPoint(e.clientX, e.clientY)?.closest('#ctl'); ghost(f);
  if (cancel) return;
  // Espera pelo fim do toque: remover já o elemento tocado fazia o toque seguinte falhar
  setTimeout(() => {
    if (f.type === 'atk') { if (t >= 0 && t !== f.i) openDial(f.i, t); }
    else if (f.type === 'swap') { if (t >= 0 && t !== f.i) swapSeats(f.i, t); }
    else giveMark(f.k, f.i, t, overCtl);
  }, 30);
}
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
// Logo a seguir a um arrasto rápido, o navegador pode engolir o primeiro toque. Se o clique não vier, é a app que o faz
addEventListener('pointerup', e => {
  const b = e.pointerType === 'touch' && !dragged && e.target.closest?.('#ctl button, #rad button, .dial button, .in .mk, .in .cd, .in .delta, .foot'); if (!b) return;
  let ok = false; const seen = () => { ok = true; }; b.addEventListener('click', seen, { once: true });
  setTimeout(() => { b.removeEventListener('click', seen); if (!ok && b.isConnected && !dlg.open) b.click(); }, 90);
});
$('board').addEventListener('contextmenu', e => e.preventDefault());
$('board').addEventListener('click', e => {
  if (dragged || arranging) return; const i = +e.target.closest('.p')?.dataset.i;
  if (e.target.closest('.dial')) return;
  if (e.target.closest('.delta')) return revert(i);
  if (e.target.closest('.cd')) return playerDlg(i);
  if (e.detail === 0 && e.target.closest('.hit')) change(i, +e.target.dataset.d); // teclado
  else if (e.target.closest('.mk')) { const k = e.target.closest('.mk').dataset.mk; if (MK[k].flag) return toast(MK[k].n + ': arrasta para outro jogador, ou para o centro para tirar'); mark(); mkSet(game.p[i], k, mkGet(game.p[i], k) + (MK[k].step || 1)); tile(i); saveGame(); }
  else if (e.target.closest('.foot')) playerDlg(i);
});
function giveMark(k, from, to, off) {
  if (to === from && from >= 0) return;
  if (to < 0) { if (from >= 0 && off) { mark(); mkSet(game.p[from], k, 0); note(`${MK[k].n}: retirado`); tile(from); saveGame(); } return; }
  mark(); tray(false); const p = game.p[to], m = MK[k];
  if (m.flag) game.p.forEach((o, i) => { if (i !== to && mkGet(o, k)) { mkSet(o, k, 0); tile(i); } });
  mkSet(p, k, m.flag ? 1 : mkGet(p, k) + (m.step || 1)); note(`${p.name}: ${m.n}${m.flag ? '' : ' ' + mkGet(p, k)}`); tile(to); saveGame(); buzz(30);
}
function tray(on) { $('tray').hidden = !on; $('mkBtn').setAttribute('aria-expanded', on); }
$('mkBtn').onclick = () => setTimeout(() => tray($('tray').hidden));
$('tray').onclick = e => { if (!dragged && e.target.closest('.mk')) toast('Arrasta para o jogador'); };
let dialV = 1;
const lastHit = {};
const setDial = v => { dialV = v; const b = $('dialN'); if (b) b.textContent = v; };
function openDial(a, t) {
  document.querySelector('.dial')?.remove(); const A = game.p[a], T = game.p[t], d = document.createElement('div'); d.className = 'dial';
  d.innerHTML = `<button class="x" aria-label="Cancelar">×</button><small>${esc(A.name)} ataca ${esc(T.name)}</small><b id="dialN"></b><small>Arrasta para cima ou para baixo</small><div><button class="go" data-t="c">Comandante</button><button data-t="n">Normal</button></div>`;
  $('board').children[t].firstElementChild.append(d); setDial(lastHit[a] || 1); buzz(20);
  d.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; d.remove(); if (!b.dataset.t) return;
    settle(t); mark(); const c = b.dataset.t === 'c', was = T.life; T.life -= dialV; if (c) T.cmd[a] += dialV; lastHit[a] = dialV; A.dealt = (A.dealt || 0) + dialV;
    note(`${A.name} deu ${dialV} ${c ? 'de comandante ' : ''}a ${T.name}: ${was} → ${T.life}`);
    deltas[t] = { v: -dialV, m: 1, a: { i: a, v: dialV, c }, t: setTimeout(() => settle(t), 4500) }; hurt(t, dialV); tile(t); saveGame(); buzz(Math.min(200, 40 + dialV * 10));
  };
}
function swapSeats(a, b) {
  for (const x in deltas) settle(+x); mark(); const g = game, sw = x => x === a ? b : x === b ? a : x;
  [g.p[a], g.p[b]] = [g.p[b], g.p[a]]; for (const p of g.p) [p.cmd[a], p.cmd[b]] = [p.cmd[b], p.cmd[a]];
  if (g.turn) g.turn = { ...g.turn, i: sw(g.turn.i), first: sw(g.turn.first) }; saveGame(); renderBoard(); buzz(30);
}
function logDlg() {
  let last = null; const li = game.log.map(([n, x]) => { const h = n !== last ? `<li class="t">${n ? 'Turno ' + +n : 'Antes de começar'}</li>` : ''; last = n; return h + `<li>${esc(x)}</li>`; }).join('');
  open(`<h2>Registo do jogo</h2>${li ? `<ul class="log">${li}</ul>` : '<p class="soft">Ainda não aconteceu nada neste jogo.</p>'}<button class="go" data-close>Voltar à mesa</button>`); const u = body.querySelector('.log'); if (u) u.scrollTop = 1e6;
}
const ln = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
function tipsDlg() {
  ls.set('mesa.dicas', 2);
  open(`<h2>Joga com o dedo</h2><ul class="tips">
<li>${ln('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>')}<span><b>Botão do centro:</b> um toque passa o turno. Segura ou arrasta para abrir as opções.</span></li>
<li>${ln('<path d="M12 5v14M5 12h14"/>')}<span><b>Vida:</b> toca no + ou no − para mudar 1. Deixa carregado para mudar 10. Enganaste-te? Toca no número que aparece.</span></li>
<li>${ln('<circle cx="5" cy="19" r="3"/><path d="M8 16C10 9 14 6 20 5M15 3l5 2-2 5"/>')}<span><b>Dano:</b> arrasta a espada de quem ataca até ao jogador atingido e escolhe o valor.</span></li>
<li>${ln('<path d="M3 18 2 7l6 5 4-8 4 8 6-5-1 11z"/>')}<span><b>Marcadores:</b> abre Marcas e arrasta o que quiseres para um jogador. Para tirar a coroa, larga-a no centro.</span></li>
<li>${ln('<path d="M4 8h14l-4-4M20 16H6l4 4"/>')}<span><b>Lugares:</b> no menu, toca em Trocar lugares e arrasta os jogadores.</span></li></ul><button class="go" data-close>Vamos jogar</button>`);
}
const maybeTips = () => { if (ls.get('mesa.dicas', 0) < 2 && tab === 'mesa' && $('entrada').hidden && !dlg.open) tipsDlg(); };
const step = (label, k, v) => `<div class="row"><span class="grow">${esc(label)}</span><div class="qty"><button data-k="${k}" data-d="-1" aria-label="Menos">−</button><output>${+v}</output><button data-k="${k}" data-d="1" aria-label="Mais">+</button></div></div>`;
const dmg = (k, label, v, max, cls) => `<div class="dmg" style="--v:${Math.min(100, v / max * 100)}" data-max="${max}"><i class="${cls}"${cls ? '' : ' style="background:#5c8f3d"'}></i><span>${esc(label)}<em></em></span><div class="qty"><button data-k="${k}" data-d="-1" aria-label="Menos">−</button><output>${+v}</output><button data-k="${k}" data-d="1" aria-label="Mais">+</button></div></div>`;
function playerDlg(i) {
  const p = game.p[i];
  open(`<label>Nome<input id="pName" maxlength="24" value="${esc(p.name)}"></label>${decks.length ? `<label>Deck<select id="pDeck"><option value="">Sem deck</option>${decks.map(d => `<option value="${esc(d.id)}"${d.id === p.deck ? ' selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>` : ''}<h3>Dano de comandante recebido</h3>
<p class="soft">Também desce a vida. Com 21 do mesmo comandante, o jogador perde.</p>
${game.p.map((o, j) => j === i ? '' : dmg(j, o.name, p.cmd[j], 21, 's' + o.s)).join('')}${dmg('x', 'Veneno', p.poison, 10, '')}<button class="go" data-close>Feito</button>`);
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
    const now = k === 'x' ? p.poison : p.cmd[k], row = b.closest('.dmg');
    b.parentNode.querySelector('output').textContent = now; row.style.setProperty('--v', Math.min(100, now / row.dataset.max * 100)); tile(i); saveGame();
  };
}
dlg.addEventListener('close', () => { body.onclick = null; });
const LAY = [['frente', 'Frente a frente', '<path d="M5 9 12 3l7 6M5 15l7 6 7-6"/>'], ['lados', 'De lado', '<path d="M9 5 3 12l6 7M15 5l6 7-6 7"/>'], ['mim', 'Todos para mim', '<path d="M5 6l7 6 7-6M5 13l7 6 7-6"/>']];
$('hub').onclick = () => {
  tray(false);
  open(`<h2>Mesa</h2><div class="menu3"><button id="mUndo">Anular</button><button id="mLog">Registo</button><button id="mDice">Lançar d20</button><button id="mFirst">Quem começa</button><button id="mSwap">Trocar lugares</button><button id="mTips">Gestos</button></div>
<p id="mOut" class="warn" role="status" hidden></p>
<div class="lay" role="group" aria-label="Como estão sentados">${LAY.map(([k, n, d]) => `<button data-lay="${k}" aria-pressed="${lay === k}"><span style="width:26px;height:26px">${ln(d)}</span>${n}</button>`).join('')}</div>
<div class="row"><label class="grow">Jogadores<select id="mN">${[2, 3, 4, 5, 6].map(n => `<option${n === game.n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
<label class="grow">Vida inicial<select id="mL">${[20, 25, 30, 40, 50, 60].map(n => `<option${n === game.start ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
<button id="mNew" class="go">Começar jogo novo</button><button class="flat" data-close>Voltar à mesa</button>`);
  const out = t => { $('mOut').hidden = false; $('mOut').textContent = t; }, rnd = n => Math.floor(Math.random() * n);
  $('mUndo').onclick = () => out(undoLast() ? 'Última alteração anulada.' : 'Não há nada para anular.');
  $('mLog').onclick = () => { for (const x in deltas) settle(+x); logDlg(); };
  $('mTips').onclick = tipsDlg;
  $('mSwap').onclick = () => { close(); arranging = true; renderBoard(); };
  $('mFirst').onclick = () => { close(); roulette(rnd(game.n)); };
  $('mDice').onclick = () => { close(); $('die').showModal(); roll(); };
  $('mNew').onclick = () => { newGame(+$('mN').value, +$('mL').value); close(); };
  body.querySelector('.lay').onclick = e => { const b = e.target.closest('[data-lay]'); if (!b) return; lay = b.dataset.lay; ls.set('mesa.lugares', lay); for (const x of body.querySelectorAll('[data-lay]')) x.setAttribute('aria-pressed', x === b); renderBoard(); };
};
let spin, rolling;
function roulette(end) {
  clearTimeout(spin); mark(); game.turn = null; turnUI(); const el = [...$('board').children], total = game.n * (calm ? 0 : 4) + end; let i = calm ? end : 0;
  const go = () => {
    el.forEach((x, j) => x.classList.toggle('pick', j === i % game.n));
    if (i++ < total) { spin = setTimeout(go, 60 + 260 * (i / total) ** 3); return; }
    game.turn = { i: end, first: end, n: 1, at: Date.now() }; game.t0 = Date.now(); immerse(true); note(game.p[end].name + ' começa'); saveGame(); turnUI(); buzz(120); toast('Começa ' + game.p[end].name); party(el[end]); spin = setTimeout(() => el[end].classList.remove('pick'), 2800);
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
const deckTile = x => { const c = cmdr(x), f = c && infoOf(c); return `<button class="deck" data-deck="${esc(x.id)}"><div class="art ${sceneOf(c ? c.n : x.name)}" ${c ? `data-k="${esc(key(c))}" data-n="${esc(nameKey(c.n))}"` : ''}></div><div>${f ? `<span style="display:flex;margin-bottom:5px">${(f.col.length ? f.col : ['C']).filter(q => COLORS[q]).map(pip).join('')}</span>` : ''}<b>${esc(x.name)}</b><small>${c ? esc(c.n) + ' · ' : ''}${count(x)} cartas</small></div></button>`; };
function byFriend(list) {
  const m = new Map(); for (const d of list) { if (!m.has(d.uid)) m.set(d.uid, []); m.get(d.uid).push(d); }
  return [...m.values()].sort((a, b) => String(a[0].owner).localeCompare(String(b[0].owner))).map(ds => `<div><div class="friend"><i class="${sceneOf(String(ds[0].uid))}">${esc([...String(ds[0].owner || '?')][0].toUpperCase())}</i><h2 class="grow">${esc(ds[0].owner)}</h2><span class="soft">${ds.length} ${ds.length === 1 ? 'deck' : 'decks'}</span></div><div class="tiles">${ds.map(deckTile).join('')}</div></div>`).join('');
}
function statsHTML(d) {
  const known = d.cards.map(c => [c, infoOf(c)]).filter(x => x[1]), spells = known.filter(([, f]) => typeOf(f) !== 'Terrenos' && f.cmc !== null);
  if (!spells.length) return '';
  const curve = Array(8).fill(0), cols = {}; let mana = 0, q = 0, eur = 0;
  for (const [c, f] of spells) { curve[Math.min(7, Math.floor(f.cmc))] += c.q; mana += f.cmc * c.q; q += c.q; for (const x of f.col.length ? f.col : ['C']) cols[x] = (cols[x] || 0) + c.q; }
  for (const [c, f] of known) eur += (+f.eur || 0) * c.q;
  const lands = known.reduce((s, [c, f]) => s + (typeOf(f) === 'Terrenos' ? c.q : 0), 0), mc = Math.max(...curve), mk2 = Math.max(...Object.values(cols)), n = count(d);
  const rep = d.cards.filter(c => c.q > 1 && infoOf(c) && !/Basic/.test(infoOf(c).type)).map(c => c.n);
  const warn = [n < 100 ? `Faltam ${100 - n} cartas para as 100.` : n > 100 ? `Tens ${n - 100} cartas a mais.` : '', rep.length ? 'Repetidas: ' + rep.join(', ') + '.' : ''].filter(Boolean).join(' ');
  return `<details class="stats"${innerWidth >= 900 || ls.get('mesa.stats', 0) ? ' open' : ''}><summary><div class="nums"><div><b>${(mana / q).toFixed(1).replace('.', ',')}</b><span>custo médio</span></div><div><b>${lands}</b><span>terrenos</span></div><div><b>${eur ? Math.round(eur) + ' €' : '–'}</b><span>preço aprox.</span></div></div></summary>
<div><h3>Curva de mana</h3><div class="curve">${curve.map((v, i) => `<div><i style="height:${mc ? v / mc * 82 : 0}%">${v ? `<em>${v}</em>` : ''}</i><span>${i === 7 ? '7+' : i}</span></div>`).join('')}</div></div>
<div><h3>Cores</h3><div class="cols">${[...'WUBRGC'].filter(x => cols[x]).map(x => `<div>${pip(x)}<i style="width:${cols[x] / mk2 * 100}%;background:${COLORS[x][1]}"></i><b>${cols[x]}</b></div>`).join('')}</div></div>
${warn ? `<p class="warn" style="margin-top:16px">${esc(warn)}</p>` : ''}</details>`;
}
function renderDecks(load = true) {
  const g = gate(), el = $('deckPage');
  if (g) { el.innerHTML = '<h1>Decks</h1>' + g; return; }
  const d = cur && decks.find(x => x.id === cur);
  if (d) return renderDeck(d, load);
  cur = null;
  const list = decks.filter(x => who === 'mine' ? x.uid === me.uid : x.uid !== me.uid).sort((a, b) => b.t - a.t);
  el.innerHTML = `<div class="row"><h1 class="grow">Decks</h1><button class="go" id="newDeck">Novo deck</button></div>
${cloud ? `<div class="row seg"><button data-who="mine" aria-pressed="${who === 'mine'}">Os meus</button><button data-who="all" aria-pressed="${who !== 'mine'}">Dos amigos</button></div>` : ''}
${list.length ? who === 'mine' ? `<div class="tiles">${list.map(deckTile).join('')}</div>` : byFriend(list)
    : who === 'mine' ? '<div class="empty"><h2>Ainda não tens decks</h2><p class="soft">Copia a lista de um deck no Moxfield e cola-a aqui, ou começa com um exemplo.</p><div class="row"><button class="go" id="imp1">Colar uma lista</button><button class="flat" id="sample">Abrir exemplo</button></div></div>'
    : '<div class="empty"><h2>Ainda sem decks de amigos</h2><p class="soft">Aparecem aqui assim que alguém do grupo criar um.</p></div>'}`;
  paint();
  if (load) { const cs = list.map(cmdr).filter(Boolean), miss = cs.some(c => !info.has(key(c))); loadCards(cs).then(() => { if (miss && !cur && !netFail && !dlg.open) renderDecks(false); else paint(); }); }
}
function renderDeck(d, load) {
  const mine = d.uid === me.uid, groups = new Map(), own = owned();
  const k = cmdr(d);
  d.cards.forEach((c, i) => {
    if (c === k) return;
    const t = infoOf(c)?.type.split(' // ')[0];
    const g = t ? (/Land/.test(t) ? 'Terrenos' : TYPES.find(([x]) => t.includes(x))?.[1] || 'Outras') : 'Cartas';
    if (!groups.has(g)) groups.set(g, []); groups.get(g).push([c, i]);
  });
  const order = ['Comandante', ...TYPES.map(x => x[1]), 'Outras', 'Cartas'];
  const have = d.cards.reduce((s, c) => s + Math.min(c.q, own.get(nameKey(c.n))?.q || 0), 0), n = count(d);
  const top = $('decks').parentNode.scrollTop;
  let ix = 0; const anim = deal; deal = false;
  $('deckPage').innerHTML = `<div class="hero art ${sceneOf(k ? k.n : d.name)}"${k ? ` data-k="${esc(key(k))}" data-n="${esc(nameKey(k.n))}"` : ''}><div class="row"><button class="flat" id="back">Voltar</button><span style="flex:1"></span><button id="exp">Copiar lista</button>${mine ? '<button id="edit">Editar</button>' : ''}</div>
<div class="hrow"><div><h1>${esc(d.name)}</h1><p class="soft">${n} cartas · ${mine && d.own !== false ? 'contam para a tua coleção' : `tens ${have} na coleção`}${mine ? '' : ' · deck de ' + esc(d.owner)}</p></div>${k ? cardHTML(k, `data-i="${d.cards.indexOf(k)}"`) : ''}</div></div>${noImg()}
${mine ? '<form id="deckAdd" class="row"><input id="deckName" class="grow" list="sugg" autocomplete="off" placeholder="Adicionar carta ao deck" aria-label="Adicionar carta ao deck"><button class="go">Adicionar</button></form>' : ''}
<div class="dg">${statsHTML(d)}<div>${[...groups].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([g, cs]) => `<div class="stackd" style="gap:8px"><h3>${g} (${cs.reduce((s, [c]) => s + c.q, 0)})</h3><div class="cards${anim ? ' deal' : ''}">${cs.map(([c, i]) => cardHTML(c, `data-i="${i}" style="--i:${ix++}"`, c.q)).join('')}</div></div>`).join('')}</div></div>`;
  const st = $('deckPage').querySelector('.stats'); if (st) st.ontoggle = () => ls.set('mesa.stats', st.open ? 1 : 0);
  $('decks').parentNode.scrollTop = top;
  paint();
  if (load) { const before = netFail; const miss = d.cards.some(c => !info.has(key(c))); loadCards(d.cards).then(() => { if (cur === d.id && document.activeElement?.id !== 'deckName' && (miss || before !== netFail)) renderDecks(false); else paint(); }); }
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
// O deck fica logo guardado. Este passo só troca o comandante, por isso fechar a janela não perde nada
const newDeck = () => importDlg('Novo deck', true, null, (r, name, own) => { const d = { id: uid(), name, own, commander: r.commander || nameKey(r.cards[0].n), cards: r.cards }; saveDeck(d); cur = d.id; who = 'mine'; renderDecks(); pickCommander(d.id, !!r.commander); });
const canLead = f => { const t = f?.type.split(' // ')[0] || ''; return /Legendary/.test(t) && /Creature|Planeswalker|Vehicle|Spacecraft/.test(t); };
function pickCommander(did, sure) {
  const deck = () => decks.find(x => x.id === did); let sel = sure ? deck().commander : null, all = false;
  open(`<h2 tabindex="-1" autofocus style="outline:0">Quem é o comandante?</h2><input id="pkQ" type="search" placeholder="Procurar no deck" aria-label="Procurar carta no deck" autocomplete="off"><div class="row"><p class="soft" id="pkT" role="status" style="flex:1 1 150px"></p><button class="flat" id="pkAll">Ver todas</button></div><div class="cards" id="pkL"></div><button class="go" id="pkOk"></button>`);
  const draw = () => {
    if (!$('pkL') || !deck()) return; const q = $('pkQ').value.trim().toLowerCase(), cs = deck().cards;
    let lead = cs.filter(c => canLead(infoOf(c))), legends = lead.length > 0; if (!legends) lead = cs.filter(c => /Creature/.test(infoOf(c)?.type || ''));
    if (!sel && legends) sel = nameKey(lead.find(c => /Creature/.test(infoOf(c).type))?.n || lead[0].n);
    const full = q || all || !lead.length, first = c => nameKey(c.n) === sel ? 0 : lead.includes(c) ? 1 : 2;
    const list = (full ? cs.filter(c => c.n.toLowerCase().includes(q)) : cs.filter(c => lead.includes(c) || nameKey(c.n) === sel)).slice().sort((a, b) => full ? first(a) - first(b) : 0);
    $('pkT').textContent = q ? list.length ? '' : 'Não há nenhuma carta com esse nome neste deck.' : full ? 'Toca na carta certa.' : legends ? 'Estas são as cartas do deck que podem ser comandante.' : 'Estas são as criaturas do deck.';
    $('pkL').innerHTML = list.map(c => cardHTML(c, `aria-pressed="${nameKey(c.n) === sel}"`)).join('');
    $('pkAll').hidden = !!full; $('pkOk').disabled = !sel; const s = sel && cs.find(c => nameKey(c.n) === sel); $('pkOk').textContent = s ? 'Escolher ' + front(s.n) : 'Escolhe uma carta'; paint();
  };
  $('pkQ').oninput = draw; $('pkAll').onclick = () => { all = true; draw(); };
  $('pkL').onclick = e => { const b = e.target.closest('.card'); if (!b) return; sel = b.dataset.n; for (const x of $('pkL').children) x.setAttribute('aria-pressed', x === b); $('pkOk').disabled = false; $('pkOk').textContent = 'Escolher ' + front(b.getAttribute('aria-label')); };
  $('pkOk').onclick = () => { const d = deck(); close(); if (d && sel) { if (d.commander !== sel) saveDeck({ ...d, commander: sel }); renderDecks(); toast('Comandante escolhido'); } };
  draw(); loadCards(deck().cards).then(draw);
}
$('deckPage').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = decks.find(x => x.id === cur);
  if (b.id === 'newDeck' || b.id === 'imp1') newDeck();
  else if (b.id === 'sample') { const r = parseList(SAMPLE), x = { id: uid(), name: 'Exemplo Atraxa', commander: r.commander, cards: r.cards }; saveDeck(x); cur = x.id; deal = true; renderDecks(); }
  else if (b.dataset.deck) { cur = b.dataset.deck; deal = true; $('decks').parentNode.scrollTop = 0; renderDecks(); }
  else if (b.dataset.who) { who = b.dataset.who; renderDecks(); }
  else if (b.id === 'back') { cur = null; renderDecks(); }
  else if (b.id === 'edit') importDlg('Editar deck', true, d, (r, name, own) => { saveDeck({ ...d, name, own, commander: r.commander || d.commander, cards: r.cards }); renderDecks(); if (!cmdr(decks.find(x => x.id === d.id))) pickCommander(d.id, false); });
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
<div class="stackd" style="justify-items:center;gap:2px">${tags(f)}${f?.eur ? `<p class="soft">cerca de ${esc(String(f.eur).replace('.', ','))} €</p>` : ''}</div>
${mine ? `<div class="row" style="justify-content:center">${step('', 'q', c.q)}${nameKey(c.n) === d.commander ? '<button id="swC">Trocar comandante</button>' : '<button id="mkC">Tornar comandante</button>'}</div>` : ''}${extra}<button class="flat" data-close>Fechar</button>`);
  paint();
  const big = body.querySelector('.big'), set = (x, y, o) => { for (const [k, v] of Object.entries({ '--ry': (x - .5) * 34 + 'deg', '--rx': (.5 - y) * 26 + 'deg', '--mx': x * 100 + '%', '--my': y * 100 + '%', '--o': o })) big.style.setProperty(k, v); };
  if (!calm) { big.onpointermove = e => { const r = big.parentNode.getBoundingClientRect(); set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), .75); }; big.onpointerleave = big.onpointerup = () => set(.5, .5, .25); }
  if (!mine) return;
  const k = id(c), upd = fn => { const x = structuredClone(decks.find(y => y.id === d.id)); fn(x); saveDeck(x); renderDecks(false); };
  if ($('swC')) $('swC').onclick = () => { body.onclick = null; pickCommander(d.id, true); };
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
  const all = [...owned().values()].map(o => ({ ...o, f: infoOf(o.c) })), q = $('addName').value.trim().toLowerCase(), sum = a => a.reduce((s, o) => s + o.q, 0);
  const eur = all.reduce((s, o) => s + (+o.f?.eur || 0) * o.q, 0);
  $('collCount').innerHTML = `<b style="font:700 34px/1 Grenze,Georgia,serif">${sum(all)}</b> cartas, ${all.length} diferentes${eur >= 1 ? ` · cerca de ${Math.round(eur)} €` : ''}`;
  $('cGroup').value = cs.group; $('cType').value = cs.type; $('cRar').value = cs.rar;
  $('collView').textContent = cs.view === 'img' ? 'Ver lista' : 'Ver imagens'; $('collView').setAttribute('aria-pressed', cs.view === 'img');
  $('collBar').className = 'cbar' + (cs.col.length ? ' on' : '');
  $('collBar').innerHTML = Object.entries(COLORS).map(([k, [n, bg, ink]]) => { const x = sum(all.filter(o => o.f && colorOf(o.f) === k)); return `<button data-col="${k}" style="background:${bg};color:${ink}" aria-pressed="${cs.col.includes(k)}" aria-label="${n}: ${x} cartas">${k === 'M' ? '★' : k === 'L' ? '▲' : k}<small>${x}</small></button>`; }).join('');
  const filt = cs.type || cs.rar || cs.col.length;
  const list = all.filter(o => o.c.n.toLowerCase().includes(q) && (!filt || o.f && (!cs.type || typeOf(o.f) === cs.type) && (!cs.rar || o.f.rar === cs.rar) && (!cs.col.length || cs.col.includes(colorOf(o.f))))).sort((a, b) => a.c.n.localeCompare(b.c.n));
  const gs = new Map(); for (const o of list) for (const n of groupsOf(o, o.f)) { if (!gs.has(n)) gs.set(n, []); gs.get(n).push(o); }
  const ord = ORDER(), rank = n => n === UNK || n === 'Fora dos decks' ? 999 : ord ? ord.indexOf(n) : 0;
  const names = [...gs.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  let room = shown, cut = false;
  const col = n => Object.values(COLORS).find(x => x[0] === n)?.[1] || Object.values(RAR).find(x => x[0] === n)?.[1] || '';
  $('collList').innerHTML = (netFail && all.some(o => !o.f?.rar) ? '<p class="warn">Sem ligação à Scryfall. Algumas cartas ficam sem raridade, custo ou preço.</p>' : '') + (list.length ? (cs.view === 'img' ? '' : '<div class="thead"><span>Carta</span><span>Qtd.</span></div>') + names.map(n => {
    const os = gs.get(n), closed = shut.has(cs.group + n), part = closed ? os.slice(0, 40) : os.slice(0, Math.max(0, room)); if (!closed) { room -= os.length; if (part.length < os.length) cut = true; }
    if (!part.length) return '';
    const inDeck = o => cs.group !== 'deck' ? o.q : n === 'Fora dos decks' ? o.loose : o.decks.filter(d => d.name === n).reduce((s, d) => s + d.q, 0);
    return `<details class="grp" data-g="${esc(n)}"${closed ? '' : ' open'} style="${col(n) ? '--gc:' + col(n) : ''}"><summary>${col(n) ? `<i class="gem" style="background:${col(n)};width:14px;height:14px"></i>` : ''}<span>${esc(n)}</span><span>${os.reduce((s, o) => s + inDeck(o), 0)}</span></summary>${cs.view === 'img' ? `<div class="cards">${part.map(o => cardHTML(o.c, `data-id="${esc(o.k)}"`, inDeck(o))).join('')}</div>` : `<div class="items">${part.map(o => `<button class="item" data-id="${esc(o.k)}">${cardHTML(o.c).replace(/^<button/, '<span').replace(/<\/button>$/, '</span>')}<span><b>${esc(o.c.n)}</b>${tags(o.f)}<small>${esc([...o.decks.map(d => d.name), ...o.eds].join(' · '))}</small></span><output>${inDeck(o)}</output></button>`).join('')}</div>`}</details>`;
  }).join('') : all.length ? q ? '<p class="soft">Não tens esta carta. Escolhe o nome na lista e toca em Adicionar.</p>' : '<p class="soft">Nenhuma carta com estes filtros.</p>' : '<div class="empty"><h2>A coleção está vazia</h2><p class="soft">Cria um deck e as cartas dele aparecem aqui. Também podes escrever uma carta em cima ou importar uma lista.</p></div>');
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
  $('addName').value = ''; addColl([{ ...r, n }]); $('addName').focus(); toast(n + ' adicionada');
};
$('collView').onclick = () => { cs.view = cs.view === 'img' ? '' : 'img'; saveF(); };
$('addName').oninput = () => { shown = 120; clearTimeout(sortC); sortC = setTimeout(() => renderColl(false), 150); };
$('more').onclick = () => { shown += 120; renderColl(false); };
$('collList').addEventListener('click', e => { const it = e.target.closest('[data-id]'); if (it) collDlg(it.dataset.id); });
function collDlg(k) {
  const o = owned().get(k); if (!o) return;
  cardDlg(o.c, null, `${step('Fora dos decks', 'q', o.loose)}${o.decks.map(d => `<div class="row"><span class="grow">${esc(d.name)}</span><b style="width:114px;text-align:center">${+d.q}</b></div>`).join('')}<div class="row"><b class="grow">Total</b><b id="cTot" style="width:114px;text-align:center">${o.q}</b></div>`);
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
  if (t !== 'mesa') { immerse(false); radial(false); } else if (game.turn && won < 0) immerse(true);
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
if (!ls.get(cfg ? 'mesa.membro' : 'mesa.visita', 0)) entry(true); else maybeTips();
if (!window.claude && location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
