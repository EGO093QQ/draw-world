// 課堂模式的連線：大螢幕開一個「房間」（4 位數代碼），學生手機直接把圖傳過去。
// 使用 PeerJS（WebRTC 點對點），不需要自己的伺服器，也不會把照片存在別人的雲端。
import { cloudEnabled, cloudHost, cloudSend } from './cloud.js';
export { cloudEnabled };

const PREFIX = 'lixing-drawworld-v1-';

function peerOptions() {
  const q = new URLSearchParams(location.search);
  const host = q.get('peer'); // 測試用：?peer=localhost:9000
  if (!host) return { debug: 1 };
  const [h, port] = host.split(':');
  return { host: h, port: +port || 9000, path: '/', secure: false, debug: 1 };
}

export function newRoomCode() { return String(Math.floor(1000 + Math.random() * 9000)); }

// 大螢幕端：有雲端設定就同時開雲端與直連兩條路
export function hostRoom(code, onCreature, onStatus) {
  const peerH = hostPeer(code, onCreature, cloudEnabled() ? (s, d) => { if (s === 'taken') onStatus(s, d); } : onStatus);
  let cloud = null, closed = false;
  const ready = cloudEnabled() ? cloudHost(code, onCreature, (s, d) => onStatus(s === 'open' ? 'cloud' : s, d)).then((h) => { cloud = h; if (closed) h && h.close(); return h; }).catch((e) => { onStatus('error', '雲端：' + (e.code || e.message)); return null; }) : Promise.resolve(null);
  return { ready, get key() { return cloud && cloud.key; }, close() { closed = true; peerH.close(); cloud && cloud.close(); } };
}

function hostPeer(code, onCreature, onStatus) {
  let peer, closed = false, retry = 0;
  const start = () => {
    peer = new window.Peer(PREFIX + code, peerOptions());
    peer.on('open', () => { retry = 0; onStatus('open'); });
    peer.on('connection', (conn) => {
      conn.on('data', async (msg) => {
        if (!msg || msg.type !== 'creature') return;
        try {
          const seat = Number.isInteger(msg.seat) && msg.seat > 0 && msg.seat < 100 ? msg.seat : null;
          await onCreature({
            code: msg.code, name: String(msg.name || '').slice(0, 20), seat, owner: msg.clientId,
            image: new Blob([msg.image], { type: 'image/jpeg' }),
            nameImg: msg.nameImg ? new Blob([msg.nameImg], { type: 'image/jpeg' }) : null,
          });
          conn.send({ type: 'ok' });
        } catch (e) { conn.send({ type: 'error', message: String(e.message || e) }); }
      });
    });
    peer.on('disconnected', () => {
      onStatus('reconnecting');
      const me = peer;
      setTimeout(() => { if (!closed && me && me === peer && !me.destroyed) me.reconnect(); }, 1500);
    });
    peer.on('error', (e) => {
      onStatus('error', e.type);
      if (e.type === 'unavailable-id') { onStatus('taken'); return; }
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type) && !closed) {
        const me = peer; peer = null; me.destroy(); setTimeout(() => { if (!closed) start(); }, Math.min(15000, 1000 * 2 ** retry++));
      }
    });
  };
  start();
  return { close() { closed = true; peer && peer.destroy(); } };
}

// 學生手機端：送一隻角色（有雲端就走雲端）
export function sendCreature(code, payload, timeoutMs = 20000) {
  if (cloudEnabled()) return cloudSend(code, payload, new URLSearchParams(location.search).get('k'));
  return sendPeer(code, payload, timeoutMs);
}

function sendPeer(code, payload, timeoutMs) {
  return new Promise((resolve, reject) => {
    const peer = new window.Peer(peerOptions());
    const done = (err, v) => { clearTimeout(timer); setTimeout(() => peer.destroy(), 500); err ? reject(err) : resolve(v); };
    const timer = setTimeout(() => done(new Error('連不上大螢幕，請確認房號，或請老師重新整理大螢幕頁面。')), timeoutMs);
    peer.on('error', (e) => {
      if (e.type === 'peer-unavailable') done(new Error(`找不到房號 ${code} 的大螢幕。請確認號碼是否正確。`));
      else done(new Error('網路連線失敗（' + e.type + '）。請確認手機有連上網路。'));
    });
    peer.on('open', () => {
      const conn = peer.connect(PREFIX + code, { reliable: true });
      conn.on('open', () => conn.send({ type: 'creature', ...payload }));
      conn.on('data', (m) => { if (m.type === 'ok') done(null, true); else if (m.type === 'error') done(new Error(m.message)); });
      conn.on('error', (e) => done(new Error('傳送失敗：' + e)));
    });
  });
}
