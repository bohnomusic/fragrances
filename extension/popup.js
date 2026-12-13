/* Bohno's Wantlist Chrome extension popup.
   Grabs the product on the page, lets Paul fix the name and price, and saves it.
   Categories go to the private Firestore collection newadds (Claude checks and publishes them).
   Bookmarks go straight into the private Firestore doc bookmarks/list. */
const KEY = 'AIzaSyDmkURgYFGE_9V4dv3u03IXJutinYTJXAE';
const FS = 'projects/paul-fragrance-wantlist/databases/(default)/documents';
const FSU = 'https://firestore.googleapis.com/v1/' + FS;
const SITE = 'https://bohnoswantlist.com/?owner=on';
const CATDEF = [
  {key: 'tech', name: 'Tech', desc: 'Tech and music gear Paul wants. Tap one to see where to buy it.'},
  {key: 'books', name: 'Books', one: 'Book', desc: 'Books Paul wants. Tap one to see where to buy it. Used copies are fine for older novels.'},
  {key: 'clothes', name: 'Clothes', desc: 'Clothes Paul wants. Tap one to see where to buy it.'},
  {key: 'home', name: 'Home Things', desc: 'Things for the home Paul wants. Tap one to see where to buy it.'},
  {key: 'misc', name: 'Misc'}, {key: 'edc', name: 'EDC', bm: true}, {key: 'guns', name: 'Guns', bm: true}
];
const RESERVED = ['overview', 'fragrances', 'bookmarks', 'item', 'wantlist', 'detail', 'deals', 'details', 'compare', 'sites', 'retail', 'owned', 'bought', 'f', 'i', 'newadds'];
const $ = (id) => document.getElementById(id);
let G = {url: '', name: '', img: '', price: 0, site: ''}, CATL = CATDEF, catsFromFS = false;

/* Runs inside the shopping page. Must not use anything from outside this function. */
function grab() {
  const out = {url: location.href, name: '', img: '', price: 0, site: ''};
  const meta = (sel, a) => { const e = document.querySelector(sel); return e ? (e.getAttribute(a || 'content') || '').trim() : ''; };
  const txt = (sel) => { const e = document.querySelector(sel); return e ? (e.textContent || '').trim() : ''; };
  const prods = [];
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    try {
      const walk = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; } const t = [].concat(o['@type'] || []); if (t.some((x) => /Product/i.test(String(x)))) prods.push(o); if (o['@graph']) walk(o['@graph']); if (o.mainEntity) walk(o.mainEntity); };
      walk(JSON.parse(s.textContent));
    } catch (e) {}
  });
  const p = prods[0];
  if (p) {
    out.name = String(p.name || '');
    let im = p.image; if (Array.isArray(im)) im = im[0]; if (im && typeof im === 'object') im = im.url || im.contentUrl; out.img = String(im || '');
    let of = p.offers; if (Array.isArray(of)) of = of[0]; if (of && of.offers) of = [].concat(of.offers)[0] || of;
    if (of) out.price = parseFloat(of.price || of.lowPrice || (of.priceSpecification && of.priceSpecification.price)) || 0;
  }
  if (!out.name) out.name = txt('#productTitle') || meta('meta[property="og:title"]') || meta('meta[name="twitter:title"]') || document.title;
  if (!out.img) { const li = document.querySelector('#landingImage'); out.img = (li && (li.getAttribute('data-old-hires') || li.src)) || meta('meta[property="og:image"]') || meta('meta[name="twitter:image"]'); }
  if (!out.price) { const t = meta('meta[property="product:price:amount"]') || meta('meta[property="og:price:amount"]') || meta('[itemprop=price]') || txt('[itemprop=price]') || txt('.a-price .a-offscreen') || txt('#corePrice_feature_div .a-offscreen'); out.price = parseFloat(String(t).replace(/[^0-9.]/g, '')) || 0; }
  out.site = meta('meta[property="og:site_name"]');
  const c = meta('link[rel="canonical"]', 'href'); if (/^https:\/\//.test(c)) out.url = c;
  out.name = out.name.replace(/\s+/g, ' ').trim();
  try { out.img = out.img ? new URL(out.img, location.href).href : ''; } catch (e) { out.img = ''; }
  return out;
}

const STORES = {amazon: 'Amazon', ebay: 'eBay', tiktok: 'TikTok Shop', etsy: 'Etsy', walmart: 'Walmart', target: 'Target', bestbuy: 'Best Buy', depop: 'Depop', grailed: 'Grailed', poshmark: 'Poshmark', thriftbooks: 'ThriftBooks', mercari: 'Mercari', bhphotovideo: 'B&H', costco: 'Costco', homedepot: 'Home Depot', lowes: "Lowe's", ikea: 'IKEA', nike: 'Nike', apple: 'Apple'};
function storeName(url, og) {
  let h = ''; try { h = new URL(url).hostname.replace(/^www\./, ''); } catch (e) {}
  const label = h.split('.').slice(-2, -1)[0] || h;
  if (STORES[label]) return STORES[label];
  if (og && og.length <= 30) return og;
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : '';
}
function cleanUrl(u) {
  try {
    const x = new URL(u);
    const asin = x.hostname.includes('amazon.') && (x.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/) || [])[1];
    if (asin) return 'https://' + x.hostname + '/dp/' + asin;
    [...x.searchParams.keys()].forEach((k) => { if (/^(utm_|fbclid|gclid|mc_|ref|tag|affiliate|aff|irclickid|clickid)/i.test(k)) x.searchParams.delete(k); });
    x.hash = ''; return x.href;
  } catch (e) { return u; }
}
const slug = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
const newId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function say(m, k) { const e = $('msg'); e.textContent = m; e.className = 'msg' + (k ? ' ' + k : ''); }

async function token() {
  const s = await chrome.storage.local.get(['bw', 'bwTok']);
  if (!s.bw || !s.bw.refresh) throw new Error('connect');
  if (s.bwTok && s.bwTok.exp > Date.now() + 60000) return s.bwTok.id;
  const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + KEY, {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.bw.refresh)});
  if (!r.ok) { await chrome.storage.local.remove(['bw', 'bwTok']); throw new Error('connect'); }
  const j = await r.json();
  await chrome.storage.local.set({bwTok: {id: j.id_token, exp: Date.now() + (+j.expires_in || 3600) * 1000}, bw: {...s.bw, refresh: j.refresh_token || s.bw.refresh}});
  return j.id_token;
}
async function fsGetJson(path, tok) {
  const r = await fetch(FSU + path, {cache: 'no-store', headers: tok ? {Authorization: 'Bearer ' + tok} : {}});
  if (r.status === 404) return null; if (!r.ok) throw new Error('read ' + r.status);
  const j = await r.json(); const v = j.fields && j.fields.json && j.fields.json.stringValue; return v ? JSON.parse(v) : null;
}
async function fsPatch(path, fields, tok) {
  const mask = Object.keys(fields).map((f) => 'updateMask.fieldPaths=' + f).join('&');
  const r = await fetch(FSU + path + '?' + mask, {method: 'PATCH', headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + tok}, body: JSON.stringify({fields})});
  if (!r.ok) throw new Error('write ' + r.status);
}

// Misc is a real category, always the last main one (Paul Dec 13 2026).
function fixMisc(list) {
  const L = list.filter((c) => c && c.key !== 'misc'), old = list.find((c) => c && c.key === 'misc') || {};
  const m = {key: 'misc', name: old.name || 'Misc', desc: (!old.bm && old.desc) || 'Everything else Paul wants that does not fit another category. Tap one to see where to buy it.'};
  return L.filter((c) => !c.bm).concat([m], L.filter((c) => c.bm));
}

async function loadCats() {
  try { const c = await fsGetJson('/site/cats'); if (Array.isArray(c) && c.length) { CATL = fixMisc(c); catsFromFS = true; } } catch (e) {}
  const sel = $('dest'), last = (await chrome.storage.local.get('bwLast')).bwLast;
  sel.replaceChildren();
  const opt = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.append(o); };
  opt('fragrances', 'Fragrances');
  CATL.filter((c) => !c.bm).forEach((c) => opt(c.key, c.name));
  opt('__bm', 'Bookmarks');
  opt('__new', '+ New category');
  if (G.frag) sel.value = 'fragrances';
  else if (last && [...sel.options].some((o) => o.value === last)) sel.value = last;
}

function showPreview() {
  $('store').textContent = G.site || 'This page';
  $('name').value = G.name; $('price').value = G.price ? (+G.price).toFixed(2) : '';
  const pic = $('pic'); pic.replaceChildren(); pic.className = 'pic';
  if (/^https:\/\//.test(G.img)) { const im = document.createElement('img'); im.src = G.img; im.alt = ''; im.onerror = () => { pic.className = 'pic none'; pic.innerHTML = '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="m4 16 5-5 4 4 2-2 5 5"/></svg>'; }; pic.append(im); }
  else { pic.className = 'pic none'; pic.innerHTML = '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="m4 16 5-5 4 4 2-2 5 5"/></svg>'; }
}

async function add() {
  const btn = $('add'), dest = $('dest').value;
  const name = $('name').value.replace(/\s+/g, ' ').trim(), price = parseFloat($('price').value.replace(/[^0-9.]/g, '')) || 0;
  if (!name) { say('Give it a name first', 'bad'); return; }
  btn.disabled = true; say('Saving');
  try {
    const tok = await token(), now = Math.floor(Date.now() / 1000);
    let cat = dest, catName = '';
    if (dest === '__new') {
      const nm = $('newCat').value.replace(/\s+/g, ' ').trim().slice(0, 40);
      if (!nm) { say('Type a name for the new category', 'bad'); btn.disabled = false; return; }
      let key = slug(nm); if (!key || RESERVED.includes(key)) key = 'c-' + key;
      const fresh = await fsGetJson('/site/cats').catch(() => null);
      const list = Array.isArray(fresh) && fresh.length ? fresh : CATL;
      const hit = list.find((c) => c.key === key || c.name.toLowerCase() === nm.toLowerCase());
      if (hit) { cat = hit.key; catName = hit.name; }
      else {
        const fx = fixMisc(list), main = fx.filter((c) => !c.bm && c.key !== 'misc'), misc = fx.filter((c) => c.key === 'misc'), bm = fx.filter((c) => c.bm);
        const next = main.concat([{key, name: nm, desc: nm + ' Paul wants. Tap one to see where to buy it.'}], misc, bm);
        await fsPatch('/site/cats', {json: {stringValue: JSON.stringify(next)}, at: {timestampValue: new Date().toISOString()}}, tok);
        cat = key; catName = nm;
      }
    } else if (dest === 'fragrances') catName = 'Fragrances';
    else if (dest !== '__bm') catName = (CATL.find((c) => c.key === dest) || {}).name || '';

    if (dest === '__bm') {
      const list = (await fsGetJson('/bookmarks/list', tok)) || [];
      list.push({id: newId('c-'), cat: 'misc', name, url: G.url, site: G.site, img: G.img, price, src: 'chrome', note: '', at: now, links: []});
      await fsPatch('/bookmarks/list', {json: {stringValue: JSON.stringify(list)}, updated: {timestampValue: new Date().toISOString()}}, tok);
      say('Added to Bookmarks', 'ok');
    } else {
      const id = newId('n-');
      const doc = {cat, catName, name, price, site: G.site, url: G.url, img: G.img, at: now};
      await fsPatch('/newadds/' + id, {json: {stringValue: JSON.stringify(doc)}, cat: {stringValue: cat}, at: {timestampValue: new Date().toISOString()}}, tok);
      say('Added to New adds. Claude checks it next', 'ok');
    }
    await chrome.storage.local.set({bwLast: dest === '__new' ? cat : dest});
    setTimeout(() => window.close(), 1400);
  } catch (e) {
    btn.disabled = false;
    if (e.message === 'connect') { $('form').hidden = true; $('connect').hidden = false; return; }
    say(/ 40[13]/.test(e.message) ? 'Firestore said no. Sign in on the site with your bohnomusic account' : 'Could not save. Check your connection and try again', 'bad');
  }
}

async function start() {
  $('openSite').addEventListener('click', () => { chrome.tabs.create({url: SITE}); window.close(); });
  const s = await chrome.storage.local.get('bw');
  if (!s.bw || !s.bw.refresh) { $('connect').hidden = false; return; }
  $('form').hidden = false;
  $('dest').addEventListener('change', () => { const n = $('dest').value === '__new'; $('newCat').hidden = !n; if (n) $('newCat').focus(); });
  $('add').addEventListener('click', add);
  $('name').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); add(); } });
  const q = new URLSearchParams(location.search).get('tab');
  const [tab] = q ? [await chrome.tabs.get(+q)] : await chrome.tabs.query({active: true, currentWindow: true});
  try {
    if (!tab || !/^https?:/.test(tab.url || '')) throw 0;
    const [res] = await chrome.scripting.executeScript({target: {tabId: tab.id}, func: grab});
    const r = res && res.result; if (!r) throw 0;
    G = {url: cleanUrl(r.url || tab.url), name: r.name || tab.title || '', img: r.img || '', price: +r.price || 0, site: ''};
    G.site = storeName(G.url, r.site);
    if (/(^|\.)fragrantica\.com$/.test(new URL(G.url).hostname) && /\/perfume\//.test(G.url)) {
      G.site = 'Fragrantica'; G.price = 0; G.frag = true;
      G.name = G.name.replace(/\s+(perfume|cologne)\s+-\s+a\s+.*$/i, '').replace(/\s+for\s+(women and men|women|men)$/i, '').trim();
    }
  } catch (e) {
    G = {url: tab && tab.url ? cleanUrl(tab.url) : '', name: (tab && tab.title) || '', img: '', price: 0, site: tab && tab.url ? storeName(tab.url, '') : ''};
    if (!tab || !/^https?:/.test(tab.url || '')) say('Open a product page first', 'bad');
  }
  showPreview(); await loadCats();
}
start();
