// 雲端轉送（Firebase Firestore）：手機把作品寫進雲端，大螢幕收到後就刪掉。
// 走一般網頁的 HTTPS 連線，學校防火牆通常不會擋。
import { FIREBASE } from '../config.js';

let fb = null;
async function init() {
  if (!FIREBASE) return null;
  if (fb) return fb;
  fb = (async () => {
    const appM = await import('../lib/firebase/firebase-app.js');
    const authM = await import('../lib/firebase/firebase-auth.js');
    const fs = await import('../lib/firebase/firebase-firestore.js');
    const app = appM.initializeApp(FIREBASE);
    const auth = authM.getAuth(app);
    if (!auth.currentUser) await authM.signInAnonymously(auth);
    const db = fs.initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
    return { fs, db };
  })();
  try { return await fb; } catch (e) { fb = null; throw e; }
}
export const cloudEnabled = () => !!FIREBASE;

const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (str, type) => { const bin = atob(str); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type }); };
const randKey = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');

// 大螢幕：開房間並接收作品
export async function cloudHost(code, onCreature, onStatus) {
  const c = await init();
  if (!c) return null;
  const { fs, db } = c;
  const codeRef = fs.doc(db, 'codes', code);
  let key;
  try { const snap = await fs.getDoc(codeRef); key = snap.exists() && snap.data().key; } catch {}
  if (!key) key = randKey();
  await fs.setDoc(codeRef, { key, time: Date.now() });
  const items = fs.collection(db, 'rooms', key, 'items');
  const seen = new Set();
  const unsub = fs.onSnapshot(items, (snap) => {
    onStatus('open');
    snap.docChanges().forEach(async (ch) => {
      if (ch.type !== 'added' || seen.has(ch.doc.id)) return;
      const d = ch.doc.data();
      if (d.error) return;
      seen.add(ch.doc.id);
      try {
        await onCreature({
          code: d.code, name: String(d.name || '').slice(0, 20), owner: d.clientId,
          seat: Number.isInteger(d.seat) && d.seat > 0 && d.seat < 100 ? d.seat : null,
          image: unb64(d.image, 'image/jpeg'), nameImg: d.nameImg ? unb64(d.nameImg, 'image/jpeg') : null,
        });
        await fs.deleteDoc(ch.doc.ref);
      } catch (e) {
        try { await fs.updateDoc(ch.doc.ref, { error: String(e.message || e) }); } catch {}
      }
    });
  }, (e) => onStatus('error', e.code || e.message));
  return { key, close: () => unsub() };
}

// 手機：送一隻角色；大螢幕收下（刪掉文件）才算成功
export async function cloudSend(code, payload, key, timeoutMs = 25000) {
  const c = await init();
  const { fs, db } = c;
  if (!key) {
    const snap = await fs.getDoc(fs.doc(db, 'codes', code));
    if (!snap.exists()) throw new Error(`找不到房號 ${code} 的大螢幕。請確認號碼是否正確。`);
    key = snap.data().key;
  }
  const ref = await fs.addDoc(fs.collection(db, 'rooms', key, 'items'), {
    code: payload.code, name: payload.name || '', seat: payload.seat ?? null, clientId: payload.clientId,
    image: b64(payload.image), nameImg: payload.nameImg ? b64(payload.nameImg) : null, time: Date.now(),
  });
  return new Promise((resolve, reject) => {
    let unsub = () => {};
    const timer = setTimeout(() => { unsub(); reject(new Error('作品已經上傳了，但大螢幕還沒收到。請確認大螢幕頁面有開著，它開著後會自動收到。')); }, timeoutMs);
    unsub = fs.onSnapshot(ref, (s) => {
      if (!s.exists()) { clearTimeout(timer); unsub(); resolve(true); }
      else if (s.data().error) { clearTimeout(timer); unsub(); fs.deleteDoc(ref).catch(() => {}); reject(new Error(s.data().error)); }
    }, (e) => { clearTimeout(timer); reject(new Error('雲端連線失敗：' + (e.code || e.message))); });
  });
}
