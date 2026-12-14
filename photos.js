// OJOb 사진 줄이기 — 휴대폰 사진(아이폰 HEIC 변환본 포함)을 작은 JPEG로 바꿔서 저장해요.
// PC·안드로이드·아이폰 모두 같은 방식(캔버스)으로 처리하고, 사진 방향(세로/가로)도 바로잡아요.
(function () {
  async function decode(file) {
    if (window.createImageBitmap) {
      try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { /* 아래 방식으로 */ }
    }
    const url = URL.createObjectURL(file);
    try {
      return await new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => fail(new Error('decode')); im.src = url; });
    } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
  // square: true면 가운데를 정사각형으로 잘라요(프로필 사진)
  async function shrink(file, maxSide, quality, square) {
    if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('사진 파일만 올릴 수 있어요.');
    let img;
    try { img = await decode(file); } catch (e) { throw new Error('이 사진은 열 수 없어요. 다른 사진(JPG·PNG)으로 골라 주세요.'); }
    const w = img.width, h = img.height;
    let sx = 0, sy = 0, sw = w, sh = h;
    if (square) { const s = Math.min(w, h); sx = (w - s) / 2; sy = (h - s) / 2; sw = sh = s; }
    const scale = Math.min(1, maxSide / Math.max(sw, sh));
    const cw = Math.round(sw * scale), ch = Math.round(sh * scale);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch);
    g.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    if (img.close) img.close();
    return c.toDataURL('image/jpeg', quality);
  }
  window.OJobPhoto = {
    profile: (file) => shrink(file, 400, 0.82, true),
    store: (file) => shrink(file, 960, 0.72, false),
  };
})();
