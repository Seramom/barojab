// OJOb 경력 입력 — 회원가입과 내 프로필에서 같이 써요. PC·안드로이드·아이폰 모두 같은 화면이 되도록
// 날짜는 브라우저마다 다른 month 입력 대신 연·월 선택 상자를 써요.
(function () {
  const JOBS = ['홀서빙', '주방', '카페', '편의점', '판매', '배달', '사무보조', '행사', '물류', '기타'];
  const css = `
.oc-list{display:flex;flex-direction:column;gap:12px}
.oc-card{border:1.5px solid #E7E3F3;border-radius:16px;padding:16px;background:#fff;position:relative}
.oc-card h4{font-size:.9rem;margin:0 0 12px;color:#2B2140;display:flex;justify-content:space-between;align-items:center}
.oc-del{background:none;border:0;color:#c0392b;font-size:.82rem;font-weight:700;cursor:pointer;padding:4px}
.oc-f{margin-bottom:12px}
.oc-l{display:block;font-size:.8rem;font-weight:700;color:#6B6280;margin-bottom:6px}
.oc-l b{color:#FF5C8A}
.oc-in,.oc-sel,.oc-ta{width:100%;box-sizing:border-box;border:1.5px solid #E7E3F3;border-radius:12px;padding:12px 14px;font-size:16px;font-family:inherit;background:#FAF9FE;color:#2B2140;-webkit-appearance:none;appearance:none}
.oc-in:focus,.oc-sel:focus,.oc-ta:focus{outline:none;border-color:#7B3FF2;background:#fff}
.oc-ta{min-height:76px;resize:vertical}
.oc-chips{display:flex;flex-wrap:wrap;gap:6px}
.oc-chip{border:1.5px solid #E7E3F3;background:#fff;border-radius:999px;padding:8px 12px;font-size:.82rem;font-weight:700;color:#6B6280;cursor:pointer;font-family:inherit}
.oc-chip.on{border-color:#7B3FF2;background:#F2ECFF;color:#7B3FF2}
.oc-period{display:grid;grid-template-columns:1fr 1fr;gap:6px;align-items:center}
.oc-sel{padding:12px 10px;background-image:linear-gradient(45deg,transparent 50%,#9A92AD 50%),linear-gradient(135deg,#9A92AD 50%,transparent 50%);background-position:calc(100% - 16px) 50%,calc(100% - 11px) 50%;background-size:5px 5px;background-repeat:no-repeat}
.oc-sub{font-size:.76rem;color:#9A92AD;margin:6px 0 8px}
.oc-now{display:flex;align-items:center;gap:8px;font-size:.85rem;font-weight:700;color:#2B2140;margin-top:8px;cursor:pointer;user-select:none}
.oc-now input{width:20px;height:20px;accent-color:#7B3FF2}
.oc-add{width:100%;border:1.5px dashed #C9B8F5;background:#FAF7FF;color:#7B3FF2;border-radius:14px;padding:14px;font-size:.9rem;font-weight:800;cursor:pointer;font-family:inherit}
.oc-err{color:#FF5C8A;font-size:.8rem;font-weight:700;min-height:1em;margin-top:8px}
.oc-badge{display:inline-block;font-size:.7rem;font-weight:800;color:#7B3FF2;background:#F2ECFF;border-radius:999px;padding:3px 8px;margin-left:6px;vertical-align:middle}
.oc-view{border-top:1px solid #EEEAF6;padding:14px 0}
.oc-view:first-child{border-top:0;padding-top:4px}
.oc-view .t{font-weight:800;font-size:.95rem;color:#2B2140}
.oc-view .m{font-size:.8rem;color:#6B6280;margin-top:3px}
.oc-view .d{font-size:.84rem;color:#2B2140;margin-top:6px;white-space:pre-line;line-height:1.55}`;
  if (!document.getElementById('oc-style')) {
    const st = document.createElement('style'); st.id = 'oc-style'; st.textContent = css; document.head.appendChild(st);
  }
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = new Date();
  const thisYear = now.getFullYear();
  const ym = (y, m) => (y && m ? `${y}-${String(m).padStart(2, '0')}` : '');
  const yearOpts = (sel) => '<option value="">연도</option>' + Array.from({ length: 40 }, (_, i) => thisYear - i)
    .map((y) => `<option value="${y}"${String(sel) === String(y) ? ' selected' : ''}>${y}년</option>`).join('');
  const monOpts = (sel) => '<option value="">월</option>' + Array.from({ length: 12 }, (_, i) => i + 1)
    .map((m) => `<option value="${m}"${Number(sel) === m ? ' selected' : ''}>${m}월</option>`).join('');

  function fmtPeriod(c) {
    const f = (s) => (s ? s.replace(/^(\d{4})-0?(\d+)$/, '$1년 $2월') : '');
    return `${f(c.start)} ~ ${c.current ? '지금 일하는 중' : f(c.end)}`;
  }
  function months(c) {
    if (!c.start) return 0;
    const [y1, m1] = c.start.split('-').map(Number);
    const end = c.current ? [thisYear, now.getMonth() + 1] : (c.end || '').split('-').map(Number);
    if (!end[0]) return 0;
    return Math.max(1, (end[0] - y1) * 12 + (end[1] - m1) + 1);
  }
  function dur(c) { const n = months(c); return n ? (n >= 12 ? `${Math.floor(n / 12)}년${n % 12 ? ' ' + (n % 12) + '개월' : ''}` : `${n}개월`) : ''; }

  // 보기 전용 목록
  function render(list) {
    if (!list || !list.length) return '';
    return list.map((c) => `<div class="oc-view"><div class="t">${esc(c.place)}<span class="oc-badge">본인 작성</span></div>
      <div class="m">${esc(c.role || '')}${c.role ? ' · ' : ''}${esc(fmtPeriod(c))}${dur(c) ? ' (' + dur(c) + ')' : ''}</div>
      ${c.desc ? `<div class="d">${esc(c.desc)}</div>` : ''}</div>`).join('');
  }

  // 입력 폼
  function mount(el, initial) {
    let items = (initial || []).map((c) => ({ ...c }));
    const card = (c, i) => {
      const [sy, sm] = (c.start || '').split('-'); const [ey, em] = (c.end || '').split('-');
      return `<div class="oc-card" data-i="${i}">
        <h4>경력 ${i + 1}<button type="button" class="oc-del" data-act="del">삭제</button></h4>
        <div class="oc-f"><label class="oc-l">일한 곳 <b>*</b></label><input class="oc-in" data-k="place" maxlength="40" placeholder="예: 스타벅스 상암점" value="${esc(c.place)}"/></div>
        <div class="oc-f"><label class="oc-l">한 일 종류</label><div class="oc-chips">${JOBS.map((j) => `<button type="button" class="oc-chip${c.role === j ? ' on' : ''}" data-act="role" data-v="${j}">${j}</button>`).join('')}</div></div>
        <div class="oc-f"><label class="oc-l">시작 <b>*</b></label><div class="oc-period"><select class="oc-sel" data-k="sy">${yearOpts(sy)}</select><select class="oc-sel" data-k="sm">${monOpts(sm)}</select></div>
          <label class="oc-l" style="margin-top:10px">끝</label><div class="oc-period"${c.current ? ' style="opacity:.4;pointer-events:none"' : ''}><select class="oc-sel" data-k="ey">${yearOpts(ey)}</select><select class="oc-sel" data-k="em">${monOpts(em)}</select></div>
          <label class="oc-now"><input type="checkbox" data-k="current"${c.current ? ' checked' : ''}/>지금 일하는 중</label></div>
        <div class="oc-f" style="margin-bottom:0"><label class="oc-l">한 일 (선택)</label><textarea class="oc-ta" data-k="desc" maxlength="300" placeholder="예: 음료 제조, 포스 계산, 마감 정리">${esc(c.desc)}</textarea></div>
      </div>`;
    };
    function draw() {
      el.innerHTML = `<div class="oc-list">${items.map(card).join('')}</div>
        <button type="button" class="oc-add" data-act="add" style="margin-top:${items.length ? 12 : 0}px">+ 경력 ${items.length ? '더 ' : ''}추가하기</button>
        <div class="oc-err"></div>`;
    }
    function read() {
      el.querySelectorAll('.oc-card').forEach((cd) => {
        const i = Number(cd.dataset.i); const v = (k) => cd.querySelector(`[data-k="${k}"]`);
        items[i].place = v('place').value.trim();
        items[i].start = ym(v('sy').value, v('sm').value);
        items[i].current = v('current').checked;
        items[i].end = items[i].current ? '' : ym(v('ey').value, v('em').value);
        items[i].desc = v('desc').value.trim();
      });
    }
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      read();
      const i = Number(b.closest('.oc-card')?.dataset.i);
      if (b.dataset.act === 'add') items.push({ place: '', role: '', start: '', end: '', current: false, desc: '' });
      if (b.dataset.act === 'del') items.splice(i, 1);
      if (b.dataset.act === 'role') items[i].role = items[i].role === b.dataset.v ? '' : b.dataset.v;
      draw();
      if (b.dataset.act === 'add') el.querySelector('.oc-card:last-of-type .oc-in')?.focus();
    });
    el.addEventListener('change', (e) => { if (e.target.dataset.k === 'current') { read(); draw(); } });
    draw();
    return {
      // 입력 확인 후 목록을 돌려줘요. 문제가 있으면 null
      value() {
        read();
        const err = el.querySelector('.oc-err'); err.textContent = '';
        const clean = items.filter((c) => c.place || c.start || c.desc || c.role);
        for (let i = 0; i < clean.length; i++) {
          const c = clean[i]; const n = items.indexOf(c) + 1;
          if (!c.place) { err.textContent = `경력 ${n}: 일한 곳을 적어 주세요.`; return null; }
          if (!c.start) { err.textContent = `경력 ${n}: 시작 연도와 월을 골라 주세요.`; return null; }
          if (!c.current && !c.end) { err.textContent = `경력 ${n}: 끝난 연도와 월을 고르거나 '지금 일하는 중'을 눌러 주세요.`; return null; }
          if (!c.current && c.end < c.start) { err.textContent = `경력 ${n}: 끝난 날이 시작보다 빨라요.`; return null; }
          if (c.start > ym(thisYear, now.getMonth() + 1)) { err.textContent = `경력 ${n}: 시작이 미래예요.`; return null; }
        }
        return clean.map(({ place, role, start, end, current, desc }) => ({ place, role: role || '', start, end: end || '', current: !!current, desc: desc || '' }));
      },
      count() { read(); return items.length; },
    };
  }
  window.OJobCareer = { mount, render };
})();
