// Bohno's Wantlist reader for stores with JavaScript search pages and JSON-LD product pages (Dec 20 2026).
// Works on eDiscountPerfumes (search /search-results-page?q=QQ). Paste into one page.evaluate on the store,
// then window.genStart(CFG, {search:'/search-results-page?q=QQ', gap:800}). Fills window.__BW like tools/shopify-check.js.
// Gift Express, BeautyLiv and The Perfume Spot pages have JSON-LD but their search did not return links this way,
// so on Dec 20 2026 only their known listing pages were rechecked. Jomashop and Perfume.com pages have no JSON-LD.
// MaxAroma answers 403 to the browser, do not get around it.
window.genStart = function (CFG, o) {
  const gap = o.gap || 1200;
  const N = (s) => (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const W = (s) => N(s).split(/[^a-z0-9]+/).filter(Boolean);
  const C = (s) => N(s).replace(/[^a-z0-9]/g, '');
  const FL = ['elixir','intense','intensely','absolu','absolue','extreme','supercharged','infinite','platinum','ultra','auric','givree','fraiche','sport','noir','nuit','night','summer','instinct','profumo','profondo','wood','cedre','igo','solar','ombre','reflection'];
  const BAD = /sample|decant|vial|travel|mini\b|miniature|refill|\bset\b|gift set|coffret|body|lotion|shower|deodorant|deo\b|hair|candle|\boil\b|soap|cream|balm|roll.?on|case|pouch|bundle|discovery|wash|\bmist\b|splash|\bkit\b/;
  const SZ = [30,40,50,60,65,70,75,80,85,88,90,100,110,120,125,150,175,180,200,250,300,500];
  const sizeOf = (t) => { let m = t.match(/(\d+(?:\.\d+)?)\s*-?\s*ml\b/); if (m) return Math.round(+m[1]); m = t.match(/(\d+(?:[.\-]\d+)?)\s*(?:fl\.?\s*)?oz\b/); if (m) { const v = +m[1].replace('-', '.') * 29.5735; return SZ.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); } return 0; };
  const concOf = (t) => /extrait|\bextract\b/.test(t) ? 'extrait' : /eau de parfum|\bedp\b/.test(t) ? 'edp' : /eau de toilette|\bedt\b/.test(t) ? 'edt' : /eau de cologne|\bedc\b/.test(t) ? 'cologne' : /\bparfum\b/.test(t) ? 'parfum' : '';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const R = window.__BW = {}; window.__BWdone = 0; window.__BWerr = [];
  const okTitle = (row, title) => {
    const [, , br, tk] = row, n = N(title), w = W(n), c = C(n), mine = new Set(tk.concat(W(br.join(' '))));
    if (!br.some((b) => (' ' + w.join(' ') + ' ').includes(' ' + W(b).join(' ') + ' ') || (b.length > 5 && c.includes(C(b))))) return false;
    if (!tk.every((t) => t.length < 3 ? w.includes(t) : c.includes(t))) return false;
    if (FL.some((f) => !mine.has(f) && w.some((x) => x === f || (f.length > 4 && x.startsWith(f))))) return false;
    return true;
  };
  const search = (u, first) => new Promise((res) => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-3000px;width:1200px;height:900px'; f.src = u; document.body.appendChild(f); let n = 0; const iv = setInterval(() => { n++; let L = []; try { L = [...f.contentDocument.querySelectorAll('a[href]')].map((a) => new URL(a.getAttribute('href'), location.href)).filter((x) => x.origin === location.origin && C(x.pathname).includes(first) && !/search/.test(x.pathname + x.search)); } catch (e) {} if (L.length || n > 20) { clearInterval(iv); f.remove(); res([...new Set(L.map((x) => x.origin + x.pathname))]); } }, 500); });
  const doP = async (row, url) => {
    const r = await fetch(url); await sleep(gap); if (!r.ok) return;
    const d = new DOMParser().parseFromString(await r.text(), 'text/html');
    for (const s of d.querySelectorAll('script[type="application/ld+json"]')) {
      let j; try { j = JSON.parse(s.textContent); } catch (e) { continue; }
      for (const p of [].concat(j['@graph'] || j).flatMap((x) => x && x['@type'] === 'ProductGroup' ? [].concat(x.hasVariant || []).map((v) => Object.assign({brand: x.brand}, v)) : [x])) {
        if (!p || !/Product/.test([].concat(p['@type']).join())) continue;
        for (const of of [].concat(p.offers || []).flatMap((x) => x && x.offers ? [].concat(x.offers) : [x])) {
          const nm = N((of && of.name) || p.name || ''), full = nm + ' ' + N(url.replace(/[-/]/g, ' '));
          if (!of || !nm || BAD.test(nm) || !okTitle(row, ((p.brand && p.brand.name) || '') + ' ' + full)) continue;
          const sz = sizeOf(nm) || sizeOf(full); if (sz < 25) continue;
          let b = 'Boxed'; if (/tester/.test(full)) { if (!/cap/.test(full)) continue; b = 'Tester with cap'; } else if (/unbox|damaged box/.test(full)) b = 'Unboxed';
          const k = concOf(full); if (row[4] && k && k !== row[4]) continue;
          const pr = +(of.price || of.lowPrice || 0); if (!pr) continue;
          (R[row[0]] = R[row[0]] || []).push({s: sz, p: pr, c: 0, a: /InStock|LimitedAvailability/i.test(of.availability || '') ? 1 : 0, b, k, h: url, v: '', t: (p.name || '').slice(0, 70)});
        }
      }
    }
  };
  const run = async () => {
    for (const row of CFG) {
      try {
        const first = row[3].find((t) => t.length > 2) || row[3][0];
        const L = await search(o.search.replace('QQ', encodeURIComponent(row[2][0] + ' ' + row[1])), first);
        for (const u of L.slice(0, 4)) await doP(row, u);
      } catch (e) { window.__BWerr.push(row[0] + ' ' + e.message); }
      window.__BWdone++;
    }
  };
  window.__BWjob = run();
  return 'started ' + CFG.length;
};
