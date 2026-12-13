// 手機端：把辨識結果打包成要送到大螢幕的資料
const jpeg = (canvas, q) => new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', q));

export async function buildPayload(result, { name = '', seat = null, clientId }) {
  const image = await (await jpeg(result.canvas, 0.85)).arrayBuffer();
  const nameImg = result.nameCanvas ? await (await jpeg(result.nameCanvas, 0.8)).arrayBuffer() : null;
  return { code: result.ch.code, name, seat, clientId: clientId + ':' + Date.now(), image, nameImg };
}
