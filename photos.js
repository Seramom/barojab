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
  function draw(img, maxSide, square) {
    const w = img.width, h = img.height;
    let sx = 0, sy = 0, sw = w, sh = h;
    if (square) { const s = Math.min(w, h); sx = (w - s) / 2; sy = (h - s) / 2; sw = sh = s; }
    const scale = Math.min(1, maxSide / Math.max(sw, sh));
    const cw = Math.round(sw * scale), ch = Math.round(sh * scale);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch);
    g.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    return c;
  }
  // 저장 한도 안에 들어올 때까지 크기·화질을 단계적으로 낮춰요 (매장 사진 5장 + 정보가 한 문서 1MB 안에 들어가도록).
  // 원본은 한 번만 읽고, 줄인 그림에서 다시 줄여서 휴대폰에서도 빨라요.
  async function fit(file, sizes, square, limit) {
    if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('사진 파일만 올릴 수 있어요.');
    let img;
    try { img = await decode(file); } catch (e) { throw new Error('이 사진은 열 수 없어요. 다른 사진(JPG·PNG)으로 골라 주세요.'); }
    const first = draw(img, sizes[0], square);
    if (img.close) img.close();
    let out = '';
    for (const side of sizes) {
      const c = side === sizes[0] ? first : draw(first, side, false);
      for (const q of [0.75, 0.62, 0.5]) {
        out = c.toDataURL('image/jpeg', q);
        if (out.length <= limit) return out;
      }
    }
    return out;
  }
  window.OJobPhoto = {
    profile: (file) => fit(file, [400, 320, 240], true, 120000),
    store: (file) => fit(file, [960, 800, 640, 480], false, 150000),
  };
})();
