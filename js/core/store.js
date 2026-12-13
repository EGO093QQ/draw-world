// 大螢幕這台電腦上的暫存（IndexedDB）：重新整理頁面不會讓作品消失，下課可以下載保存。
const DB = 'drawworld', STORE = 'creatures';
let dbp;
function db() {
  if (!dbp) dbp = new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { const s = r.result.createObjectStore(STORE, { keyPath: 'id' }); s.createIndex('room', 'room'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  return dbp;
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((ok, no) => { const t = d.transaction(STORE, mode); const r = fn(t.objectStore(STORE)); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); });
}
export const saveCreature = (rec) => tx('readwrite', (s) => s.put(rec)).catch(() => {});
export const deleteCreature = (id) => tx('readwrite', (s) => s.delete(id)).catch(() => {});
export async function roomCreatures(room) {
  try { const r = await tx('readonly', (s) => s.index('room').getAll(room)); return (r || []).sort((a, b) => a.time - b.time); } catch { return []; }
}
export async function clearRoom(room) {
  const list = await roomCreatures(room);
  for (const c of list) await deleteCreature(c.id);
}
