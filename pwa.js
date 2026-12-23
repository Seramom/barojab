// OJOb 웹앱: 서비스 워커 등록 + (data-banner 가 붙은 페이지에서) 홈 화면 설치 안내
(function () {
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  // 방문 수 익명 집계: 페이지 이름과 '오늘 이 브라우저의 첫 방문'인지만 보내요 (이름·번호·IP·쿠키 없음)
  try {
    const page = (location.pathname.replace(/^\/|\.html$/g, '') || 'index').split('/')[0];
    if (['index', 'signup', 'login', 'app', 'post-job', 'portfolio'].includes(page) && /ojob\.co\.kr$/.test(location.hostname)) {
      const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
      let u = 0; try { if (localStorage.getItem('ojob_vd') !== day) { localStorage.setItem('ojob_vd', day); u = 1; } } catch (e) {}
      const body = JSON.stringify({ p: page, u });
      const url = 'https://asia-northeast3-ojob-75ce8.cloudfunctions.net/track';
      if (!(navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' })))) fetch(url, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
    }
  } catch (e) {}
  const me = document.currentScript;
  if (!me || !me.hasAttribute('data-banner')) return;
  const ua = navigator.userAgent;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (standalone) return;
  const KEY = 'ojob_pwa_hide';
  try { if (Date.now() < +(localStorage.getItem(KEY) || 0)) return; } catch (e) {}
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const kakao = /KAKAOTALK/i.test(ua);
  const inapp = kakao || /NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua);

  function show(html, btn) {
    if (document.getElementById('pwa-banner')) return;
    const d = document.createElement('div');
    d.id = 'pwa-banner';
    d.setAttribute('role', 'dialog');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9999;max-width:460px;margin:0 auto;background:#fff;color:#1E1B2E;border-radius:18px;box-shadow:0 10px 40px rgba(60,20,140,.22);padding:16px 16px 16px 14px;display:flex;gap:12px;align-items:center;font-family:inherit;font-size:.9rem;line-height:1.45;word-break:keep-all';
    d.innerHTML = '<img src="/icons/icon-192.png" alt="" style="width:44px;height:44px;border-radius:11px;flex:none"/>' +
      '<div style="flex:1">' + html + '</div>' +
      (btn ? '<button id="pwa-go" style="flex:none;background:#7A3BFF;color:#fff;border:0;border-radius:999px;padding:10px 16px;font-weight:700;font-size:.88rem;font-family:inherit">' + btn + '</button>' : '') +
      '<button id="pwa-x" aria-label="닫기" style="flex:none;background:none;border:0;color:#9A93B5;font-size:1.3rem;padding:4px 2px;line-height:1">×</button>';
    document.body.appendChild(d);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (d.animate) d.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateY(calc(100% + 24px))' }, { transform: 'none' }], { duration: calm ? 200 : 450, easing: 'cubic-bezier(.32,.72,0,1)', delay: 400, fill: 'backwards' });
    d.querySelector('#pwa-x').onclick = () => { const out = d.animate ? d.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(16px)', opacity: 0 }], { duration: 180, easing: 'cubic-bezier(.23,1,.32,1)' }) : null; if (out) out.onfinish = () => d.remove(); else d.remove(); try { localStorage.setItem(KEY, String(Date.now() + 7 * 864e5)); } catch (e) {} };
    return d;
  }

  if (inapp) {
    addEventListener('load', () => show('<b>OJOb 앱으로 설치하려면</b><br/>' + (ios ? '오른쪽 아래 공유(⋯) → <b>Safari로 열기</b>' : '오른쪽 위 ⋮ → <b>다른 브라우저로 열기</b>') + ' 후 설치해 주세요.'));
    return;
  }
  if (ios) {
    addEventListener('load', () => show('<b>홈 화면에 OJOb 앱 추가</b><br/>아래 공유 버튼 <span style="display:inline-block;border:1.5px solid #7A3BFF;border-radius:4px;padding:0 4px;color:#7A3BFF;font-weight:700">↑</span> → <b>홈 화면에 추가</b>'));
    return;
  }
  let evt = null;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); evt = e;
    const d = show('<b>OJOb 앱 설치</b><br/>홈 화면에서 바로 열 수 있어요.', '설치');
    if (d) d.querySelector('#pwa-go').onclick = async () => { evt.prompt(); await evt.userChoice.catch(() => {}); d.remove(); };
  });
  addEventListener('appinstalled', () => { const d = document.getElementById('pwa-banner'); if (d) d.remove(); });
})();
