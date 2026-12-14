// 即時掃描：鏡頭看到著色紙四個角、而且紙放穩了，就自動拍照辨識。
// 用在「掃描站」頁面，也用在大螢幕直接接實物投影機／webcam。
import { quickLocate, processPhoto } from './vision.js';

export function createScanner({ video, overlay, onState, onResult }) {
  const og = overlay.getContext('2d');
  const small = document.createElement('canvas');
  let mode = 'wait', steadySince = 0, last = null, goneSince = 0, timer = 0, busyDetect = false, stream = null, audio = null;

  function beep(ok = true) {
    if (!audio) return;
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = ok ? 1320 : 300; o.type = 'sine';
    g.gain.setValueAtTime(0.25, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + (ok ? 0.5 : 0.3));
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.5);
  }
  function drawOverlay(res) {
    const W = overlay.clientWidth, H = overlay.clientHeight;
    if (overlay.width !== W) overlay.width = W; if (overlay.height !== H) overlay.height = H;
    og.clearRect(0, 0, W, H);
    if (!res.n) return;
    const vw = video.videoWidth, vh = video.videoHeight, s = Math.min(W / vw, H / vh), ox = (W - vw * s) / 2, oy = (H - vh * s) / 2;
    og.lineWidth = 6; og.strokeStyle = mode === 'done' ? '#2fd37a' : res.n === 4 ? '#ffd23f' : '#ff8a65';
    for (const m of res.markers) {
      og.beginPath();
      m.corners.forEach((p, i) => og[i ? 'lineTo' : 'moveTo'](ox + p[0] * s, oy + p[1] * s));
      og.closePath(); og.stroke();
    }
  }
  async function capture() {
    mode = 'busy'; onState('拍照中，請不要移動…', 'busy');
    const c = document.createElement('canvas');
    c.width = video.videoWidth; c.height = video.videoHeight;
    c.getContext('2d').drawImage(video, 0, 0);
    try {
      const r = await processPhoto(c);
      const msg = await onResult(r);
      beep(true); onState(msg || `✓ ${r.ch.name}完成！請把紙拿開`, 'ok');
    } catch (e) { beep(false); onState(e.message || String(e), 'err'); }
    mode = 'done'; goneSince = 0;
  }
  function loop() {
    timer = setTimeout(loop, 180);
    if (busyDetect || mode === 'busy' || !video.videoWidth) return;
    busyDetect = true;
    const s = 800 / Math.max(video.videoWidth, video.videoHeight);
    small.width = Math.round(video.videoWidth * s); small.height = Math.round(video.videoHeight * s);
    small.getContext('2d', { willReadFrequently: true }).drawImage(video, 0, 0, small.width, small.height);
    const res = quickLocate(small, 800);
    res.markers.forEach((m) => { m.corners = m.corners.map((p) => [p[0] / s, p[1] / s]); m.cx /= s; m.cy /= s; });
    drawOverlay(res);
    const now = performance.now();
    if (mode === 'done') {
      // 等這張紙被拿開，才會掃下一張（避免同一張重複送）
      if (res.n < 2) { if (!goneSince) goneSince = now; if (now - goneSince > 700) { mode = 'wait'; onState('把下一張著色紙放到鏡頭下', ''); } }
      else goneSince = 0;
    } else if (res.n >= 4 || (res.n === 3 && mode === 'steady' && now - steadySince > 1500)) {
      const moved = last && last.code === res.code ? Math.max(...res.markers.map((m) => {
        const o = last.markers.find((x) => x.corner === m.corner); return o ? Math.hypot(o.cx - m.cx, o.cy - m.cy) : 999;
      })) : 999;
      if (mode !== 'steady' || moved > video.videoWidth * 0.012) { mode = 'steady'; steadySince = now; onState('看到了，請保持不動…', 'busy'); }
      else if (now - steadySince > 700) capture();
    } else if (res.n > 0) {
      if (mode !== 'steady') steadySince = now;
      mode = 'steady'; onState('四個角都要在畫面裡喔', 'err');
    } else if (mode !== 'wait') { mode = 'wait'; onState('把著色紙放到鏡頭下', ''); }
    last = res;
    busyDetect = false;
  }
  return {
    // 必須在按鈕的 click 裡呼叫（瀏覽器才允許開鏡頭和聲音）
    async start(deviceId) {
      try { audio = audio || new AudioContext(); } catch {}
      const v = deviceId ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } } : { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } };
      stream = await navigator.mediaDevices.getUserMedia({ video: v, audio: false });
      video.srcObject = stream; await video.play();
      mode = 'wait'; onState('把著色紙放到鏡頭下', '');
      clearTimeout(timer); loop();
    },
    stop() { clearTimeout(timer); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; og.clearRect(0, 0, overlay.width, overlay.height); },
  };
}

export async function listCameras() {
  try { return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput'); } catch { return []; }
}
