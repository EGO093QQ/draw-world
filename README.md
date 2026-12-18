# 力行畫世界

學生在紙上著色 → 手機拍照上傳 → 自己的畫變成 3D 角色，在投影的場景裡游動。不使用 AI，全部在瀏覽器內自動完成。

## 頁面
- `index.html` 首頁
- `print.html?scene=ocean` 列印著色紙（A4 橫印、不要縮放）
- `display.html?scene=ocean` 大螢幕（課堂模式：房號＋QR code）
- `upload.html?room=1234` 學生拍照上傳（可開「連拍模式」給老師用）
- `scan.html?room=1234` 掃描站：平板／實物投影機對著桌面，紙放進畫面自動拍照送出

## 運作方式
1. 著色紙四角各有一個 ArUco 定位方塊，ID = 角色代碼 × 4 + 角落。下方有座號塗格（十位 0–3、個位 0–9，自動判讀），右下有手寫姓名欄（截圖顯示，不做文字辨識）；右上是角色簡介（`js/core/intros.js`）。列印頁可切換「注音模式」（注音粉圓字型）。
2. 手機找到方塊 → 算出透視矩陣 → 把著色區拉正成 1024×640 → 用紙的白色校正光線與顏色。
3. 角色輪廓「吹氣」成立體模型，學生的圖貼在正反兩面；動作寫在 GPU shader。
4. 課堂模式用 PeerJS（WebRTC）把圖直接從手機傳到大螢幕，大螢幕電腦用 IndexedDB 暫存。

## 新增場景（太空、草原、城市…）
1. 複製 `js/scenes/ocean/` 成新資料夾，改 `index.js` 的 id、名稱、活動範圍。
2. `characters.js`：每個角色給一個全系統不重複的 `code`（1–255）、輪廓 path（1000×625 座標）、動作 shader 片段與行為。
3. `scene.js`：場景背景（天空、地面、裝飾）。
4. 在 `js/core/registry.js` 的 `SCENES` 加上新場景。

## 程式庫
three.js r170、js-aruco2、PeerJS、qrcode-generator（都放在 `js/lib/`，不依賴外部 CDN）。
