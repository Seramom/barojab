/* Google Analytics 4 (실시간 접속자 확인용)
 * 사용법: GA4에서 웹 스트림(https://ojob.co.kr)을 만들고 받은 측정 ID(G-로 시작)를 아래 GA_ID에 넣으면 켜져요.
 * 비어 있으면 아무것도 불러오지 않아요. 켤 때 개인정보 처리방침에 Google Analytics 쿠키 안내를 함께 넣어요. */
(function () {
  var GA_ID = '';   // 예: 'G-ABCDE12345'
  if (!/^G-[A-Z0-9]+$/.test(GA_ID) || !/ojob\.co\.kr$/.test(location.hostname)) return;
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID, { anonymize_ip: true });
})();
