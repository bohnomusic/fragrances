// Bohno's Wantlist store matcher (Dec 20 2026). Paste into one page.evaluate in a store tab.
// Usage inside the page: window.bwStart(CFG, {mode:'suggest'|'html', gap:ms, par:n})
// CFG rows are [id, query, brandWords[], nameTokens[], conc|null].
// Phase 1 collects every full-bottle variant into window.__BW[id] = [{s,p,c,a,b,k,h,v,t}].
// window.bwSizes() gives "id:size,size" lines. window.bwPick(targets) gives the best listing per id at the target size.
window.bwStart = function (CFG, o) {
  o = o || {};
  const mode = o.mode || 'suggest', gap = o.gap || 150, par = o.par || 2;
  const N = (s) => (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const W = (s) => N(s).split(/[^a-z0-9]+/).filter(Boolean);
  const C = (s) => N(s).replace(/[^a-z0-9]/g, '');
  const FL = ['elixir','intense','intensely','absolu','absolue','extreme','supercharged','infinite','platinum','ultra','auric','givree','fraiche','sport','noir','nuit','night','summer','instinct','profumo','profondo','wood','cedre','igo','solar','ombre','reflection'];
  const BAD = /sample|decant|vial|travel|mini\b|miniature|refill|\bset\b|gift|coffret|body|lotion|shower|deodorant|deo\b|hair|candle|\boil\b|soap|cream|balm|roll.?on|atomi[sz]er|case|pouch|bundle|\bduo\b|trio|discovery|wash|\bmist\b|splash|\bkit\b|cologne intense/;
  const SZ = [30,40,50,60,65,70,75,80,85,88,90,100,110,120,125,150,175,180,200,250,300,500];
  const sizeOf = (t) => {
    let m = t.match(/(\d+(?:\.\d+)?)\s*-?\s*ml\b/);
    if (m) return Math.round(+m[1]);
    m = t.match(/(\d+(?:\.\d+)?)\s*(?:fl\.?\s*)?oz\b/);
    if (m) { const v = +m[1] * 29.5735; return SZ.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); }
    return 0;
  };
  const concOf = (t) => /extrait|\bextract\b/.test(t) ? 'extrait' : /eau de parfum|\bedp\b/.test(t) ? 'edp' : /eau de toilette|\bedt\b/.test(t) ? 'edt' : /eau de cologne|\bedc\b/.test(t) ? 'cologne' : /\bparfum\b|\bperfume\b/.test(t) ? 'parfum' : '';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const R = window.__BW = {}; window.__BWdone = 0; window.__BWerr = [];
  const okTitle = (row, title, vendor) => {
    const [, , br, tk] = row, n = N(title + ' ' + (vendor || '')), w = W(n), c = C(n), mine = new Set(tk.concat(W(br.join(' '))));
    if (!br.some((b) => (' ' + w.join(' ') + ' ').includes(' ' + W(b).join(' ') + ' ') || (b.length > 5 && c.includes(C(b))))) return false;
    if (!tk.every((t) => t.length < 3 ? w.includes(t) : c.includes(t))) return false;
    if (FL.some((f) => !mine.has(f) && w.some((x) => x === f || (f.length > 4 && x.startsWith(f))))) return false;
    return true;
  };
  const doProduct = async (row, handle) => {
    const r = await fetch('/products/' + handle + '.js'); await sleep(gap);
    if (!r.ok) return;
    const j = await r.json();
    if (!okTitle(row, j.title, j.vendor)) return;
    const ds = j.variants.length === 1 ? sizeOf(N((j.description || '').replace(/<[^>]+>/g, ' '))) : 0;
    for (const v of j.variants) {
      const t = N(j.title + ' | ' + v.title + ' | ' + (v.public_title || ''));
      if (BAD.test(N(v.title + ' ' + j.title))) continue;
      const s = sizeOf(t) || ds; if (s < 25) continue;
      let b = 'Boxed';
      if (/tester/.test(t)) { if (!/cap|lid/.test(t)) continue; b = 'Tester with cap'; } else if (/unbox|no box|without box/.test(t)) b = 'Unboxed';
      const k = concOf(t);
      if (row[4] && k && k !== row[4]) continue;
      (R[row[0]] = R[row[0]] || []).push({s, p: v.price / 100, c: (v.compare_at_price || 0) / 100, a: v.available ? 1 : 0, b, k, h: handle, v: v.id.toString(36), t: j.title.slice(0, 70)});
    }
  };
  const findHandles = async (row) => {
    const b0 = N(row[2][0]), q = N(row[1]).includes(b0) ? row[1] : b0 + ' ' + row[1];
    const first = row[3].find((t) => t.length > 2) || row[3][0], bc = C(b0), hs = new Set();
    const r = await fetch('/search?type=product&q=' + encodeURIComponent(q)); await sleep(gap);
    if (r.ok) {
      const html = await r.text();
      const L = [...new Set([...html.matchAll(/\/products\/([a-z0-9][a-z0-9\-]*)/g)].map((m) => m[1]))].filter((h) => C(h).includes(first));
      L.sort((x, y) => (C(y).includes(bc) ? 1 : 0) - (C(x).includes(bc) ? 1 : 0)).forEach((h) => hs.add(h));
    }
    if (mode !== 'html') {
      try {
        const s = await fetch('/search/suggest.json?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=10'); await sleep(gap);
        if (s.ok) { const j = await s.json(); for (const p of (j.resources.results.products || [])) if (okTitle(row, p.title, p.vendor)) hs.add(p.handle); }
      } catch (e) {}
    }
    return [...hs].slice(0, 5);
  };
  const run = async () => {
    let i = 0;
    const worker = async () => {
      while (i < CFG.length) {
        const row = CFG[i++];
        try { for (const h of await findHandles(row)) await doProduct(row, h); }
        catch (e) { window.__BWerr.push(row[0] + ' ' + e.message); }
        window.__BWdone++;
      }
    };
    await Promise.all(Array.from({length: par}, worker));
  };
  window.__BWjob = run();
  return 'started ' + CFG.length;
};
window.bwSizes = () => Object.entries(window.__BW).map(([id, L]) => id + ':' + [...new Set(L.map((x) => x.s))].sort((a, b) => a - b).join(',')).join(';');
window.bwPick = (T) => Object.entries(T).map(([id, s]) => {
  const L = (window.__BW[id] || []).filter((x) => Math.abs(x.s - s) <= s * 0.08);
  if (!L.length) return '';
  L.sort((x, y) => (y.a - x.a) || (x.p - y.p));
  const x = L[0], cs = Math.max(0, ...L.map((y) => y.c));
  return [id, x.s, x.p, cs, x.a, x.b, x.k, x.h, x.v].join('|');
}).filter(Boolean).join('\n');
