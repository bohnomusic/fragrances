// Bohno's Wantlist matcher for FragranceNet and FragranceX (Dec 20 2026). Paste into one page.evaluate on that store.
// FragranceNet prices are the regular price. The coupon price shows only on the rendered page, so read it there for picked listings.
// window.ldStart(CFG, {store:'fnet'|'fx', gap}) fills window.__BW like tools/shopify-check.js (h holds the full product address).
window.ldStart = function (CFG, o) {
  const gap = o.gap || 1500, store = o.store;
  const N = (s) => (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const W = (s) => N(s).split(/[^a-z0-9]+/).filter(Boolean);
  const C = (s) => N(s).replace(/[^a-z0-9]/g, '');
  const FL = ['elixir','intense','intensely','absolu','absolue','extreme','supercharged','infinite','platinum','ultra','auric','givree','fraiche','sport','noir','nuit','night','summer','instinct','profumo','profondo','wood','cedre','igo','solar','ombre','reflection'];
  const BAD = /sample|decant|vial|travel|mini\b|miniature|refill|\bset\b|gift|coffret|body|lotion|shower|deodorant|deo\b|hair|candle|\boil\b|soap|cream|balm|roll.?on|case|pouch|bundle|discovery|wash|\bmist\b|splash|\bkit\b/;
  const SZ = [30,40,50,60,65,70,75,80,85,88,90,100,110,120,125,150,175,180,200,250,300,500];
  const sizeOf = (t) => { let m = t.match(/(\d+(?:\.\d+)?)\s*-?\s*ml\b/); if (m) return Math.round(+m[1]); m = t.match(/(\d+(?:\.\d+)?)\s*(?:fl\.?\s*)?oz\b/); if (m) { const v = +m[1] * 29.5735; return SZ.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); } return 0; };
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
  const get = async (u) => { const r = await fetch(u); await sleep(gap); if (r.status === 429) throw new Error('429'); return new DOMParser().parseFromString(await r.text(), 'text/html'); };
  const add = (row, x) => { if (row[4] && x.k && x.k !== row[4]) return; (R[row[0]] = R[row[0]] || []).push(x); };
  const doFnet = async (row, url) => {
    const d = await get(url), txt = d.body ? d.body.textContent.replace(/\s+/g, ' ') : '';
    const our = +(txt.match(/Our Price:\s*\$([\d,.]+)/) || [])[1]?.replace(/,/g, ''), cp = +(txt.match(/Price with Coupon:\s*\$([\d,.]+)/) || [])[1]?.replace(/,/g, '');
    const f = our && cp && cp < our ? cp / our : 1;
    for (const s of d.querySelectorAll('script[type="application/ld+json"]')) {
      let j; try { j = JSON.parse(s.textContent); } catch (e) { continue; }
      for (const p of [].concat(j['@graph'] || j).flatMap((x) => x && x['@type'] === 'ProductGroup' ? [].concat(x.hasVariant || []).map((v) => Object.assign({brand: x.brand}, v)) : [x])) {
        if (!p || p['@type'] !== 'Product') continue;
        for (const of of [].concat(p.offers || [])) {
          const nm = N(of.name || p.name || ''); if (!nm || BAD.test(nm) || !okTitle(row, (p.brand && p.brand.name || '') + ' ' + nm)) continue;
          const sz = sizeOf(nm); if (sz < 25) continue;
          let b = 'Boxed'; if (/tester/.test(nm)) { if (!/cap/.test(nm)) continue; b = 'Tester with cap'; } else if (/unbox/.test(nm)) b = 'Unboxed';
          const pr = Math.round(+of.price * f * 100) / 100;
          add(row, {s: sz, p: pr, c: +of.price, a: /InStock/i.test(of.availability || '') ? 1 : 0, b: f < 1 ? b + ', price with coupon' : b, k: concOf(nm) || concOf(N(url)), h: url, v: '', t: (of.name || '').slice(0, 70)});
        }
      }
    }
  };
  const doFx = async (row, url) => {
    const d = await get(url), title = (d.querySelector('h1') || {}).textContent || '';
    if (!okTitle(row, title + ' ' + url.replace(/[-/]/g, ' '))) return;
    for (const el of d.querySelectorAll('.item-lhs')) {
      const rowEl = el.parentElement || el, t = N(rowEl.textContent.replace(/\s+/g, ' '));
      if (BAD.test(N(el.textContent))) continue;
      const sz = sizeOf(t); if (sz < 25) continue;
      const pm = t.match(/\$([\d,]+\.\d\d)/); if (!pm) continue;
      let b = 'Boxed'; if (/tester/.test(t)) { if (!/cap/.test(t)) continue; b = 'Tester with cap'; } else if (/unbox/.test(t)) b = 'Unboxed';
      add(row, {s: sz, p: +pm[1].replace(/,/g, ''), c: 0, a: /out of stock|sold out|notify me/.test(t) ? 0 : 1, b, k: concOf(t), h: url, v: '', t: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 70)});
    }
  };
  const run = async () => {
    for (const row of CFG) {
      try {
        const q = row[2][0] + ' ' + row[1];
        let d;
        if (store === 'fnet') {
          // FragranceNet renders search results with JavaScript, so load the search page in a hidden same-site frame.
          d = await new Promise((res) => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-3000px;width:1200px;height:900px'; f.src = '/search/' + encodeURIComponent(q); document.body.appendChild(f); let n = 0; const iv = setInterval(() => { n++; let doc; try { doc = f.contentDocument; } catch (e) {} const ok = doc && [...doc.querySelectorAll('a[href]')].some((a) => /^(https:\/\/www\.fragrancenet\.com)?\/(fragrances|cologne|perfume)\/[^/]+\/[^/#?]+\/[^/#?]+/.test(a.getAttribute('href'))); if (ok || n > 24) { clearInterval(iv); const html = doc ? doc.documentElement.outerHTML : ''; f.remove(); res(new DOMParser().parseFromString(html, 'text/html')); } }, 500); });
          await sleep(gap);
        } else d = await get('/search/search_results?stext=' + encodeURIComponent(q));
        const first = row[3].find((t) => t.length > 2) || row[3][0];
        const links = [...new Set([...d.querySelectorAll('a[href]')].map((a) => new URL(a.getAttribute('href'), location.href)).filter((u) => u.origin === location.origin && !/search|\/ni\//.test(u.pathname) && (store === 'fnet' ? /^\/(fragrances|cologne|perfume)\//.test(u.pathname) : /^\/products\//.test(u.pathname)) && C(u.pathname).includes(first)).map((u) => u.origin + u.pathname))].slice(0, 3);
        for (const u of links) await (store === 'fnet' ? doFnet : doFx)(row, u);
      } catch (e) { window.__BWerr.push(row[0] + ' ' + e.message); if (/429/.test(e.message)) await sleep(15000); }
      window.__BWdone++;
    }
  };
  window.__BWjob = run();
  return 'started ' + CFG.length;
};
