// Parfumo notes lookup. Runs INSIDE a parfumo.com tab (browser_repl page.evaluate), same site so no blocking.
// Paste this whole file into one page.evaluate call, then call window.__find(key, query) or window.__page(key, slug).
// Go slow. About 4 seconds between requests, about 20 requests per sitting, stop on any non 200 status.
window.__sleep = (ms) => new Promise((r) => setTimeout(r, ms));
window.__R = window.__R || {};
window.__parse = (t) => {
  const d = new DOMParser().parseFromString(t, 'text/html');
  const h1 = (d.querySelector('h1') || {}).textContent?.trim().replace(/\s+/g, ' ') || '';
  const pic = (i) => i.getAttribute('alt') + '=' + i.getAttribute('src').split('notes_png/')[1].split('/')[1].replace(/_1200\.png.*/, '');
  const isNote = (i) => (i.getAttribute('src') || '').includes('notes_png');
  const tier = {};
  d.querySelectorAll('.pyramid_block').forEach((b) => {
    const c = b.getAttribute('class'), k = /nb_t/.test(c) ? 'T' : /nb_m/.test(c) ? 'H' : /nb_b/.test(c) ? 'B' : 'N';
    const L = [...b.querySelectorAll('img')].filter(isNote).map(pic); if (L.length) tier[k] = (tier[k] || []).concat(L);
  });
  if (!Object.keys(tier).length) { const L = [...d.querySelectorAll('.notes_list img')].filter(isNote).map(pic); if (L.length) tier.N = L; }
  const acc = [...d.querySelectorAll('.s-circle-container .text-xs')].map((e) => e.textContent.trim()).slice(0, 5);
  return {h1, tier, acc};
};
window.__search = async (q) => {
  const r = await fetch('/s_perfumes_x.php?in=1&order=&filter=' + encodeURIComponent(q)); if (r.status !== 200) return 'STATUS ' + r.status;
  const d = new DOMParser().parseFromString(await r.text(), 'text/html'), seen = new Set();
  return [...d.querySelectorAll('a[href*="/Perfumes/"]')].map((a) => a.getAttribute('href').replace('https://www.parfumo.com/Perfumes/', '')).filter((h) => h.split('/').length === 2 && !h.startsWith('Tops/') && !seen.has(h) && seen.add(h));
};
window.__page = async (k, slug) => {
  await window.__sleep(4000);
  const r = await fetch('/Perfumes/' + slug); if (r.status !== 200) return 'STATUS ' + r.status;
  window.__R[k] = {slug, ...window.__parse(await r.text())}; const v = window.__R[k];
  return v.h1 + ' | ' + Object.entries(v.tier).map(([t, L]) => t + ':' + L.length).join(' ') + ' | ' + v.acc.join(',');
};
window.__find = async (q) => { await window.__sleep(4000); return window.__search(q); };
// Output lines for tools/merge_notes.py (add the about text by hand as the 5th field):
window.__lines = () => Object.entries(window.__R).map(([k, v]) => [k, v.slug, v.acc.join(','), Object.entries(v.tier).map(([t, L]) => t + ':' + L.join(';')).join(' / ')].join(' | ')).join('\n');
