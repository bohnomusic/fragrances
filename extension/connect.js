/* Runs on bohnoswantlist.com. When Paul is signed in there, it hands his sign-in to the extension so the popup can save to Firestore. Nothing leaves this computer. */
(() => {
  function read() {
    return new Promise((ok) => {
      let req; try { req = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { ok(null); return; }
      req.onerror = () => ok(null);
      req.onupgradeneeded = () => { try { req.transaction.abort(); } catch (e) {} ok(null); };
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); ok(null); return; }
        const all = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').getAll();
        all.onsuccess = () => { db.close(); const row = (all.result || []).find((r) => r && /^firebase:authUser:/.test(r.fbase_key || '')); ok(row ? row.value : null); };
        all.onerror = () => { db.close(); ok(null); };
      };
    });
  }
  async function sync() {
    const u = await read();
    if (u && u.stsTokenManager && u.stsTokenManager.refreshToken) {
      chrome.storage.local.set({bw: {refresh: u.stsTokenManager.refreshToken, uid: u.uid, at: Date.now()}, bwTok: null});
      return true;
    }
    return false;
  }
  let n = 0; const t = setInterval(async () => { n++; if ((await sync()) || n > 20) clearInterval(t); }, 1500); sync();
})();
