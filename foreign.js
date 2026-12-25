/* OJOb 외국인 알바 공통 모듈 (가입·내 홈·공고 올리기에서 함께 써요)
 * 외국인이 보는 문구는 한국어 아래에 영어를 같이 적어요.
 * 허용 시간 기준이 바뀌면 이 파일의 RULES·SOURCE만 고치면 돼요. */
(function () {
  const SOURCE = '법제처 생활법령정보 · 2026-11-15 기준';
  const SOURCE_EN = 'Korea Law Information Center, as of 2026-11-15';
  const HIKOREA = 'https://www.hikorea.go.kr';

  // 유학생(D-2)·어학연수생(D-4) 시간제취업 주중 허용 시간
  // need: 필요한 TOPIK 급수, low: 미충족, high: 충족, plus: 충족 + 인증대학·성적우수, weekend: 주말·방학 (충족 시)
  const RULES = {
    trainee: { ko: '어학연수 (D-4)', en: 'Language trainee (D-4)', need: 2, low: 10, high: 20, plus: 25, weekend: 'same' },
    assoc:   { ko: '전문학사 (D-2)', en: "Associate degree (D-2)", need: 3, low: 10, high: 25, plus: 30, weekend: 'free' },
    ba12:    { ko: '학사 1~2학년 (D-2)', en: "Bachelor's, year 1–2 (D-2)", need: 3, low: 10, high: 25, plus: 30, weekend: 'free' },
    ba34:    { ko: '학사 3~4학년 (D-2)', en: "Bachelor's, year 3–4 (D-2)", need: 4, low: 10, high: 25, plus: 30, weekend: 'free' },
    grad:    { ko: '석사·박사 (D-2)', en: "Master's / PhD (D-2)", need: 4, low: 15, high: 30, plus: 35, weekend: 'free' },
  };
  const STATUS = {
    free:    { ko: '제한 없음 (F-2·F-4·F-5·F-6 등)', en: 'No restrictions (F-2/4/5/6)', short: '취업 제한 없음 (자가신고)', shortEn: 'No restrictions (self-reported)' },
    student: { ko: '유학생 (D-2)', en: 'International student (D-2)', short: '유학생 D-2', shortEn: 'Student D-2' },
    trainee: { ko: '어학연수생 (D-4)', en: 'Language trainee (D-4)', short: '어학연수생 D-4', shortEn: 'Trainee D-4' },
    other:   { ko: '그 외 체류자격', en: 'Other visa type', short: '그 외 체류자격', shortEn: 'Other visa' },
  };
  const KOREAN = { high: ['잘해요', 'Fluent'], mid: ['일상 대화 가능', 'Conversational'], low: ['조금 해요', 'Basic'] };
  const LANGS = [['영어', 'English'], ['중국어', 'Chinese'], ['일본어', 'Japanese'], ['베트남어', 'Vietnamese'], ['러시아어', 'Russian'], ['몽골어', 'Mongolian'], ['우즈베크어', 'Uzbek'], ['기타', 'Other']];
  const LANG_EN = Object.fromEntries(LANGS);
  // 유학생·어학연수생이 일할 수 없는 업종, 확인이 필요한 업종
  const BANNED = { '배달': ['배달 대행 라이더 일은 할 수 없어요.', 'Delivery rider work is not allowed.'], '교육·튜터': ['과외·학원 강사 일은 할 수 없어요.', 'Private tutoring / teaching is not allowed.'] };
  const CAUTION = { '물류·배송': ['파견·도급 형태라면 일할 수 없어요. 사장님께 직접 고용인지 꼭 물어보세요.', 'Not allowed if it is dispatch or subcontract work. Ask the employer if you are hired directly.'],
    '포장·검수': ['제조업 공장이라면 TOPIK 4급 이상만 일할 수 있어요.', 'In manufacturing, TOPIK level 4 or higher is required.'] };

  // 모든 외국인 화면에 함께 보이는 안내
  const NOTICE = ['실제 취업 가능 비자·시간제취업 허가서 확인은 근무 전 사장님과 직접 진행합니다.', 'Actual visa status and part-time work permit must be verified directly with the employer before working.'];
  const CAP_SVG = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M10 3 1.5 7.2 10 11.4l8.5-4.2L10 3Z" fill="currentColor"/><path d="M5 9.3v3.6c0 1.2 2.2 2.6 5 2.6s5-1.4 5-2.6V9.3l-5 2.5-5-2.5Z" fill="currentColor" opacity=".75"/><path d="M17.6 7.6v4.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 다른 언어를 고른 경우엔 한국어만 그리고, i18n.js가 고른 언어로 바꿔요
  const L = (window.OJobI18n && window.OJobI18n.lang) || 'ko';
  const bi = (ko, en) => L === 'ko' ? `${ko}<span class="fx-en">${en}</span>` : ko;
  const lb = (ko, en) => L === 'ko' ? `${ko} / ${en}` : ko;
  const isStudent = f => !!(f && f.on && (f.status === 'student' || f.status === 'trainee'));
  const ruleOf = f => !isStudent(f) ? null : RULES[f.status === 'trainee' ? 'trainee' : f.course] || null;
  const baseType = t => String(t || '').replace(/^[^가-힣A-Za-z0-9]+/, '').trim();

  // 주중 허용 시간 (유학생이 아니거나 과정을 모르면 null)
  function weekdayCap(f) {
    const r = ruleOf(f); if (!r) return null;
    const met = (+f.topik || 0) >= r.need;
    return { hours: met ? (f.bonus ? r.plus : r.high) : r.low, met, rule: r };
  }
  function capText(f) {
    const c = weekdayCap(f); if (!c) return null;
    const wk = c.rule.weekend === 'same' ? ['주말·방학에도 같은 한도예요.', 'Same limit on weekends and vacations.']
      : c.met ? ['주말·공휴일·방학은 시간 제한이 없어요.', 'No limit on weekends, holidays and vacations.']
      : ['주말·방학 기준은 하이코리아에서 확인해 주세요.', 'Check HiKorea for weekend and vacation rules.'];
    return { ko: `평일 주 ${c.hours}시간까지 일할 수 있어요. ${wk[0]}`, en: `Up to ${c.hours} hours a week on weekdays. ${wk[1]}`, hours: c.hours };
  }
  function summary(f) {
    if (!f || !f.on) return '';
    const s = STATUS[f.status]; const parts = [s ? s.short : '체류자격 미입력'];
    const r = ruleOf(f); if (r && f.status === 'student') parts.push(r.ko.replace(' (D-2)', ''));
    if (isStudent(f)) parts.push(f.topik ? `TOPIK ${f.topik}급` : 'TOPIK 없음', f.permit === 'yes' ? '시간제취업 허가 받음' : '시간제취업 허가 전');
    if (f.korean && KOREAN[f.korean]) parts.push('한국어 ' + KOREAN[f.korean][0]);
    if ((f.langs || []).length) parts.push(f.langs.join('·'));
    return parts.join(' · ');
  }
  function shiftHours(j) {
    if (!j.start || !j.end) return 0;
    let d = (+j.end.slice(0, 2) * 60 + +j.end.slice(3)) - (+j.start.slice(0, 2) * 60 + +j.start.slice(3)); if (d <= 0) d += 1440; return d / 60;
  }
  const isWeekday = ds => { if (!/^\d{4}-\d{2}-\d{2}$/.test(ds || '')) return false; const w = new Date(ds + 'T12:00:00+09:00').getUTCDay(); return w !== 0 && w !== 6; };
  // 알바생이 이 공고에 지원해도 되는지: block(막기), notes(안내)
  function checkJob(f, j) {
    const out = { block: null, notes: [] };
    if (!f || !f.on) return out;
    const t = baseType(j.jobType);
    if (f.status === 'other') out.notes.push(['체류자격에 따라 일할 수 있는 업종·시간이 달라요. 지원 전에 하이코리아에서 확인해 주세요.', 'What you can do depends on your visa. Please check HiKorea before applying.']);
    if (!isStudent(f)) return out;
    if (BANNED[t]) { out.block = BANNED[t]; return out; }
    if (CAUTION[t]) out.notes.push(CAUTION[t]);
    if (f.permit !== 'yes') out.notes.push(['출입국 시간제취업 허가를 받은 뒤부터 일할 수 있어요. 지원은 먼저 해도 돼요.', 'You can start working only after your part-time work permit is approved. You may apply now.']);
    else if (+f.places >= 2) out.notes.push(['이미 2곳에서 일하고 있으면, 새 매장에서 일하려면 허가를 다시 받아야 해요.', 'You already work at 2 places. You need a new permit to work here.']);
    const c = capText(f);
    if (c && isWeekday(j.date)) out.notes.push([`이 공고는 평일 ${Math.round(shiftHours(j) * 10) / 10}시간이에요. ${c.ko}`, `This shift is ${Math.round(shiftHours(j) * 10) / 10} hours on a weekday. ${c.en}`]);
    return out;
  }
  // 배지: 유학생 학교 이메일 인증 / F비자 취업 제한 없음(자가신고, 휴대폰 본인인증으로 가입 완료한 계정)
  function badges(f, school) {
    if (!f || !f.on) return '';
    const out = [];
    if (isStudent(f) && school && school.domain) out.push(`<span class="fx-badge school" title="${esc(school.domain)}">${CAP_SVG}${L === 'ko' ? '학교 인증' : bi('학교 인증', 'School verified')}</span>`);
    if (f.status === 'free') out.push(`<span class="fx-badge free">✓ ${L === 'ko' ? '취업 제한 없음 (자가신고)' : bi('취업 제한 없음 (자가신고)', 'No work restrictions (self-reported)')}</span>`);
    return out.length ? `<span class="fx-badges">${out.join('')}</span>` : '';
  }
  const noticeHtml = () => `<div class="fx-note fx-notice">${bi(NOTICE[0], NOTICE[1])}</div>`;
  // 유학생 학교 이메일 인증 칸 (선택)
  function schoolBox(f, school) {
    if (!isStudent(f)) return '';
    if (school && school.domain) return `<div class="fx-school done">${badges(f, school)} <span class="fx-h">${bi(esc(school.domain) + ' 학교 메일로 인증했어요.', 'Verified with your ' + esc(school.domain) + ' school email.')}</span></div>`;
    return `<div class="fx-school"><div class="fx-l">${bi('학교 이메일 인증 (선택)', 'School email verification (optional)')}</div>
      <p class="fx-h">${bi('학교 메일(.ac.kr)로 인증하면 프로필과 지원서에 학교 인증 배지가 붙어요. 메일 주소는 저장하지 않고 학교 이름만 남겨요.', 'Verify with your school email (.ac.kr) to show a School verified badge. We keep only the school domain, not your address.')}</p>
      <div class="fx-row"><input type="email" class="fx-email" inputmode="email" autocomplete="email" placeholder="name@school.ac.kr"/><button type="button" class="fx-send">${bi('인증 메일 보내기', 'Send link')}</button></div>
      <button type="button" class="fx-check" hidden>${bi('메일에서 인증했어요', 'I clicked the link')}</button>
      <div class="fx-msg" role="status"></div></div>`;
  }
  const notesHtml = (list, cls) => list.map(([ko, en]) => `<div class="fx-note${cls ? ' ' + cls : ''}">${bi(esc(ko), esc(en))}</div>`).join('');

  // 사장님 화면: 지원자 카드에 붙는 안내
  function employerNote(f, j, school) {
    if (!f || !f.on) return '';
    const t = baseType(j && j.jobType);
    let h = `<div class="fx-emp"><b>외국인 지원자</b> · ${esc(summary(f))}`;
    if (isStudent(f) && school && school.domain) h += `<div class="fx-sub">학교 메일 인증: ${esc(school.domain)}</div>`;
    if (isStudent(f)) {
      if (BANNED[t]) h += `<div class="fx-warn">유학생·어학연수생은 '${esc(t)}' 업종에서 일할 수 없어요.</div>`;
      else if (CAUTION[t]) h += `<div class="fx-warn">${esc(CAUTION[t][0])}</div>`;
      const c = capText(f); if (c) h += `<div>${esc(c.ko)}</div>`;
      h += `<details class="fx-guide"><summary>${f.permit === 'yes' ? '시간제취업 허가 받음 · 사장님이 확인할 것' : '근무 전 시간제취업 허가가 필요해요'}</summary>
        <ol><li>학생이 학교 담당자에게 <b>시간제취업 확인서</b>를 받아요.</li>
        <li>학생이 하이코리아(출입국)에 허가를 신청해요. 사장님은 <b>표준근로계약서</b>와 <b>사업자등록증 사본</b>을 준비해 주세요.</li>
        <li>허가가 나온 뒤부터 근무할 수 있어요. 허가 전 근무는 불법 취업이 돼요.</li>
        <li>한 학생이 동시에 일할 수 있는 곳은 보통 2곳까지예요.</li></ol>
        <a href="${HIKOREA}" target="_blank" rel="noopener">하이코리아에서 확인하기</a> <small>${SOURCE}</small></details>`;
    } else if (f.status === 'other') h += `<div>체류자격에 따라 취업 가능 여부가 달라요. 외국인등록증의 체류자격을 확인해 주세요.</div>`;
    return h + `<div class="fx-sub">${NOTICE[0]}</div></div>`;
  }

  // 입력 폼 (가입·기본 정보 고치기 공통)
  function form(v) {
    v = v || {};
    const opt = (val, cur, label) => `<option value="${val}"${String(cur ?? '') === String(val) ? ' selected' : ''}>${label}</option>`;
    const langs = v.langs || [];
    return `<div class="fx">
      <label class="fx-on"><input type="checkbox" class="fx-toggle"${v.on ? ' checked' : ''}/> <span>${bi('외국인이에요', 'I am a foreign national')}</span></label>
      <div class="fx-body"${v.on ? '' : ' hidden'}>
        <label class="fx-f"><span class="fx-l">${bi('체류 구분', 'Visa status')}</span>
          <select class="fx-status">${opt('', v.status, lb('골라 주세요', 'Select'))}${Object.entries(STATUS).map(([k, s]) => opt(k, v.status, lb(s.ko, s.en))).join('')}</select></label>
        <div class="fx-stu"${isStudent(v) ? '' : ' hidden'}>
          <label class="fx-f fx-course-f"${v.status === 'student' ? '' : ' hidden'}><span class="fx-l">${bi('과정·학년', 'Program / year')}</span>
            <select class="fx-course">${opt('', v.course, lb('골라 주세요', 'Select'))}${['assoc', 'ba12', 'ba34', 'grad'].map(k => opt(k, v.course, lb(RULES[k].ko, RULES[k].en))).join('')}</select></label>
          <label class="fx-f"><span class="fx-l">${bi('TOPIK 급수', 'TOPIK level')}</span>
            <select class="fx-topik">${opt('0', v.topik || 0, lb('없음', 'None'))}${[1, 2, 3, 4, 5, 6].map(n => opt(n, v.topik, lb(`${n}급`, `Level ${n}`))).join('')}</select>
            <small class="fx-h">${bi('사회통합프로그램(KIIP) 단계도 같은 숫자로 골라 주세요.', 'If you have KIIP, choose the same level number.')}</small></label>
          <label class="fx-chk"><input type="checkbox" class="fx-bonus"${v.bonus ? ' checked' : ''}/> <span>${bi('인증대학 재학 또는 성적 우수 (주 5시간 추가)', 'Certified university or high GPA (+5 hours/week)')}</span></label>
          <label class="fx-f"><span class="fx-l">${bi('시간제취업 허가', 'Part-time work permit')}</span>
            <select class="fx-permit">${opt('no', v.permit, lb('아직 안 받았어요', 'Not yet'))}${opt('yes', v.permit, lb('받았어요', 'Approved'))}</select></label>
          <label class="fx-f"><span class="fx-l">${bi('지금 허가받고 일하는 곳', 'Places you work now with a permit')}</span>
            <select class="fx-places">${opt('0', v.places || 0, lb('없음', 'None'))}${opt('1', v.places, lb('1곳', '1 place'))}${opt('2', v.places, lb('2곳', '2 places'))}</select></label>
          <div class="fx-cap"></div>
          <p class="fx-h">${bi('학교 이메일(.ac.kr) 인증은 내 프로필에서 할 수 있어요(선택). 인증하면 학교 인증 배지가 붙어요.', 'You can verify your school email (.ac.kr) in My profile (optional) to get a School verified badge.')}</p>
        </div>
        <label class="fx-f"><span class="fx-l">${bi('한국어 실력', 'Korean level')}</span>
          <select class="fx-korean">${opt('', v.korean, lb('골라 주세요', 'Select'))}${Object.entries(KOREAN).map(([k, [ko, en]]) => opt(k, v.korean, lb(ko, en))).join('')}</select></label>
        <div class="fx-f"><span class="fx-l">${bi('할 수 있는 언어 (여러 개)', 'Languages you speak')}</span>
          <div class="fx-langs">${LANGS.map(([ko, en]) => `<label class="fx-lang"><input type="checkbox" value="${ko}"${langs.includes(ko) ? ' checked' : ''}/><span>${bi(ko, en)}</span></label>`).join('')}</div></div>
        ${noticeHtml()}
        <p class="fx-h">${bi('외국인등록번호·여권번호는 받지 않아요. 사장님에게는 체류 구분과 한국어·언어만 보여요.', 'We never ask for your ARC or passport number. Employers only see your visa type and languages.')}</p>
      </div></div>`;
  }
  function read(root) {
    const q = s => root.querySelector(s);
    if (!q('.fx-toggle') || !q('.fx-toggle').checked) return { on: false };
    const status = q('.fx-status').value;
    const f = { on: true, status, korean: q('.fx-korean').value, langs: [...root.querySelectorAll('.fx-langs input:checked')].map(i => i.value) };
    if (status === 'student' || status === 'trainee') Object.assign(f, {
      course: status === 'student' ? q('.fx-course').value : 'trainee', topik: +q('.fx-topik').value || 0, bonus: q('.fx-bonus').checked,
      permit: q('.fx-permit').value, places: +q('.fx-places').value || 0 });
    return f;
  }
  function error(f) {
    if (!f || !f.on) return '';
    const E = (ko, en) => L === 'ko' ? `${ko} / ${en}` : ((window.OJobI18n && OJobI18n.t(ko)) || ko);
    if (!f.status) return E('체류 구분을 골라 주세요.', 'Please choose your visa status.');
    if (f.status === 'student' && !f.course) return E('과정·학년을 골라 주세요.', 'Please choose your program.');
    if (!f.korean) return E('한국어 실력을 골라 주세요.', 'Please choose your Korean level.');
    return '';
  }
  function wire(root) {
    const q = s => root.querySelector(s);
    const sync = () => {
      const on = q('.fx-toggle').checked, st = q('.fx-status').value;
      q('.fx-body').hidden = !on;
      q('.fx-stu').hidden = !(st === 'student' || st === 'trainee');
      q('.fx-course-f').hidden = st !== 'student';
      const f = read(root), c = capText(f), cap = q('.fx-cap');
      cap.innerHTML = c ? `<div class="fx-note">${bi(esc(c.ko), esc(c.en))}<small>${SOURCE} · <a href="${HIKOREA}" target="_blank" rel="noopener">HiKorea</a></small></div>` : '';
      if (f.on && isStudent(f) && f.permit !== 'yes') cap.innerHTML += `<div class="fx-note fx-warn">${bi('가입과 지원은 지금 할 수 있지만, 근무는 출입국 허가가 나온 뒤부터 할 수 있어요.', 'You can sign up and apply now, but you may start work only after the permit is approved.')}</div>`;
    };
    root.addEventListener('change', sync); sync();
  }
  // 서버에 보내기 전에 정리
  function clean(f) {
    if (!f || !f.on) return { on: false };
    const o = { on: true, status: STATUS[f.status] ? f.status : '', korean: KOREAN[f.korean] ? f.korean : '', langs: (f.langs || []).filter(l => LANG_EN[l]).slice(0, 8) };
    if (o.status === 'student' || o.status === 'trainee') Object.assign(o, { course: o.status === 'trainee' ? 'trainee' : (RULES[f.course] ? f.course : ''),
      topik: Math.max(0, Math.min(6, +f.topik || 0)), bonus: !!f.bonus, permit: f.permit === 'yes' ? 'yes' : 'no', places: Math.max(0, Math.min(2, +f.places || 0)) });
    return o;
  }
  // 공고 카드의 외국인 표시
  function jobTag(j) {
    if (!j.foreignOk && !(j.langs || []).length) return '';
    const parts = [];
    if (j.foreignOk) parts.push(`<span class="fx-tag">${bi('외국인 가능', 'Foreigners welcome')}</span>`);
    if ((j.langs || []).length) parts.push(`<span class="fx-tag">${bi(esc(j.langs.join('·')) + ' 가능자 우대', esc(j.langs.map(l => LANG_EN[l] || l).join(', ')) + ' speakers preferred')}</span>`);
    return `<div class="fx-tags">${parts.join('')}</div>`;
  }

  const css = `.fx-en{display:block;font-size:.78em;font-weight:400;color:#6B7684;line-height:1.35;margin-top:1px}
  .fx{border:1px solid #E5E8EB;border-radius:8px;padding:12px 14px;background:#fff;text-align:left}
  .fx-on,.fx-chk,.fx-lang{display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-size:.92rem;color:#191F28}
  .fx-on input,.fx-chk input,.fx-lang input{margin-top:3px;width:18px;height:18px;accent-color:#7A3BFF;flex:none}
  .fx-on span{font-weight:600}
  .fx-body{margin-top:12px;display:grid;gap:12px}.fx-stu{display:grid;gap:12px}
  .fx-body[hidden],.fx-stu[hidden],.fx-course-f[hidden]{display:none}
  .fx-f{display:grid;gap:6px}.fx-l{font-size:.82rem;font-weight:600;color:#4E5968}
  .fx select{width:100%;box-sizing:border-box;border:1px solid #D1D6DB;border-radius:8px;padding:11px 12px;font-size:16px;font-family:inherit;background:#fff;color:#191F28}
  .fx-langs{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}
  .fx-lang{border:1px solid #E5E8EB;border-radius:8px;padding:8px 10px;font-size:.88rem}
  .fx-lang:has(input:checked){border-color:#7A3BFF;background:#F6F2FF}
  .fx-h{font-size:.78rem;color:#6B7684;margin:0;line-height:1.5}
  .fx-note{font-size:.84rem;line-height:1.5;color:#191F28;background:#F5F6F8;border-radius:8px;padding:10px 12px;margin-top:8px}
  .fx-note small{display:block;margin-top:4px;color:#6B7684;font-size:.74rem}.fx-note a{color:#5A22D6}
  .fx-warn{background:#FFF4E5;color:#8A4B00}.fx-warn .fx-en{color:#8A4B00;opacity:.85}
  .fx-block{background:#FDECEC;color:#B42318}.fx-block .fx-en{color:#B42318;opacity:.85}
  .fx-tags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}
  .fx-tag{display:inline-block;border:1px solid #D9C9FF;background:#F6F2FF;color:#5A22D6;border-radius:6px;padding:4px 8px;font-size:.76rem;font-weight:600;line-height:1.3}
  .fx-tag .fx-en{color:#5A22D6;opacity:.8;font-size:.72rem}
  .fx-emp{margin-top:8px;border:1px solid #E5E8EB;border-radius:8px;padding:10px 12px;font-size:.84rem;line-height:1.55;color:#191F28}
  .fx-emp .fx-warn{margin:6px 0;padding:8px 10px;border-radius:6px}
  .fx-badges{display:inline-flex;flex-wrap:wrap;gap:4px;vertical-align:middle}
  .fx-badge{display:inline-flex;align-items:center;gap:4px;border-radius:4px;padding:2px 7px;font-size:.74rem;font-weight:600;line-height:1.4;white-space:nowrap}
  .fx-badge.school{background:#F6F2FF;color:#5A22D6;border:1px solid #D9C9FF}
  .fx-badge.free{background:#E8F6EF;color:#0B7A50;border:1px solid #BFE6D2}
  .fx-badge .fx-en{display:inline;margin:0 0 0 4px;font-size:.92em;color:inherit;opacity:.8}
  .fx-notice{background:#F5F6F8;color:#4E5968;font-size:.8rem}
  .fx-sub{margin-top:6px;font-size:.8rem;color:#4E5968}
  .fx-school{margin-top:12px;border-top:1px solid #E5E8EB;padding-top:12px;display:grid;gap:8px}
  .fx-school.done{display:block}
  .fx-row{display:flex;flex-wrap:wrap;gap:8px}.fx-row input{flex:1 1 180px;width:auto!important;min-width:0;border:1px solid #D1D6DB;border-radius:8px;padding:10px 12px;font-size:16px;font-family:inherit}
  .fx-send,.fx-check{flex:none;font:inherit;font-size:.86rem;font-weight:600;border-radius:8px;padding:10px 12px;cursor:pointer;border:1px solid #D1D6DB;background:#fff;color:#191F28;white-space:nowrap}
  .fx-send{background:#7A3BFF;border-color:#7A3BFF;color:#fff}.fx-send .fx-en{color:#fff;opacity:.85}
  .fx-check[hidden]{display:none}
  .fx-msg{font-size:.82rem;color:#4E5968;min-height:1em}.fx-msg.err{color:#B42318}
  .fx-guide{margin-top:6px}.fx-guide summary{cursor:pointer;color:#5A22D6;font-weight:600}
  .fx-dl{display:none}html.fx-forms-ok .fx-dl{display:inline-flex}html.fx-forms-ok .fx-dl-wait{display:none}html.fx-forms-ok .fx-dlh{display:none}html.fx-hwpx-ok .fx-dlh{display:inline-flex}
  .pm-en{display:block;font-size:.86em;opacity:.75;font-weight:400}
  .pm-card{margin:14px 0 0;text-align:left;border:1px solid #D9C9FF;background:#FBF9FF;border-radius:12px;padding:14px;display:grid;gap:10px;font-size:.86rem;color:#333D4B;line-height:1.45}
  .pm-t{font-weight:700;color:#5A22D6;font-size:.92rem}.pm-t .pm-en{color:#5A22D6}
  .pm-steps{list-style:none;margin:0;padding:0;display:grid;gap:8px}.pm-steps li{display:flex;gap:8px;align-items:flex-start}
  .pm-n{color:#7A3BFF;font-size:1.05rem;line-height:1.2;flex:none}.pm-steps small{display:block;color:#4E5968;margin-top:2px}
  .pm-dl{display:flex;flex-wrap:wrap;gap:6px}.pm-dl .fx-dl{align-items:center;flex-direction:column;border-radius:8px;padding:8px 12px;background:#7A3BFF;color:#fff;font-weight:600;text-decoration:none}
  .pm-dl .fx-dl .pm-en{opacity:.85}.pm-dl .fx-dl+.fx-dl{background:#fff;color:#5A22D6;border:1px solid #D9C9FF}
  .pm-dl .pm-old{flex:1 1 100%;flex-direction:column;align-items:flex-start;font-size:.76rem;color:#6B7684;line-height:1.45}.pm-dl .fx-dl-wait{font-size:.8rem;color:#6B7684}
  .pm-link{color:#5A22D6;font-weight:600;font-size:.82rem;text-decoration:none}
  .pm-safe,.pm-warn{font-size:.78rem;color:#6B7684}.pm-warn{color:#8A4B00;background:#FFF6E5;border-radius:6px;padding:6px 8px}
  .pm-row{display:grid;gap:6px}
  .pm-line{margin:8px 0;padding:8px 10px;border-radius:8px;background:#FFF6E5;color:#8A4B00;font-size:.82rem;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}
  .pm-line b{flex:1 1 200px}.pm-line .pm-old{flex:1 1 100%;flex-direction:column;font-size:.74rem;color:#8A4B00;opacity:.85}.pm-line a{color:#5A22D6;font-weight:600;text-decoration:none;align-items:center;gap:4px}.pm-line a .pm-en{display:inline;margin-left:4px}
  .fx-guide ol{margin:8px 0 6px 18px;padding:0}.fx-guide li{margin-bottom:4px}.fx-guide a{color:#5A22D6;font-weight:600}.fx-guide small{color:#6B7684;margin-left:6px}`;
  if (typeof document !== 'undefined' && !document.getElementById('fx-css')) {
    const s = document.createElement('style'); s.id = 'fx-css'; s.textContent = css; document.head.appendChild(s);
  }

  // ── 유학생(D-2·D-4) 시간제취업 확인서 안내: 한국인·F비자·그 외에는 그리지 않아요 ──
  const FORM_DOCX = '/assets/forms/part_time_work_confirmation_kr_en.docx';
  const FORM_HWPX = '/assets/forms/part_time_work_confirmation_kr_en.hwpx';
  const SEOUL_GUIDE = 'https://global.seoul.go.kr/hmpg/cinf/stud/swrk/contPageDetail.do?conts_no=FDAD7759ABC74C838192315D5903EB80';
  // 늘 한·영 같이 보여요 (data-i18n-skip 안에서 쓰여 번역기가 건드리지 않아요)
  const kr = (ko, en) => `<span class="pm-ko">${ko}</span><span class="pm-en" lang="en">${en}</span>`;
  const dl = (cls) => `<span class="pm-dl ${cls || ''}">
      <a class="fx-dl" href="${FORM_DOCX}" download>${kr('확인서 양식 (Word)', 'Form (Word)')}</a>
      <a class="fx-dl fx-dlh" href="${FORM_HWPX}" download>${kr('한글 원본 (.hwpx)', 'Original (.hwpx)')}</a>
      <span class="pm-old fx-dl">${kr('하이코리아 구 서식이라 본문 허용시간 문구는 옛 기준이며, 실제 기준은 위 안내와 같아요.', 'This is an older HiKorea form, so the allowed-hours text inside it is outdated. The current limits are as shown above.')}</span>
      <span class="fx-dl-wait">${kr('양식 파일은 곧 올라와요. 그동안 서울글로벌센터 안내를 봐 주세요.', 'The form file is coming soon. Please see the Seoul Global Center guide for now.')}</span>
    </span>`;
  const seoul = () => `<a class="pm-link" href="${SEOUL_GUIDE}" target="_blank" rel="noopener">${kr('서울글로벌센터 시간제취업 안내 ↗', 'Seoul Global Center: part-time work guide')}</a>`;
  // 가입 완료 화면: 3단계 카드
  function permitSteps(f) {
    if (!isStudent(f)) return '';
    const st = [
      ['고용주 서명', 'Employer signs', '일할 매장 사장님께 확인서 서명과 사업자 정보를 받아요.', 'Get the employer’s signature and business details on the form.'],
      ['소속 대학 국제처 확인', 'University international office', '학교 유학생 담당자에게 서명을 받아요. 학교마다 양식이 다를 수 있어요.', 'Get the international student coordinator’s signature. Some schools use their own form.'],
      ['출입국 허가', 'Immigration permit', '하이코리아에서 시간제취업 허가를 온라인으로 신청해요. 허가가 나온 뒤에 일을 시작해요.', 'Apply online on HiKorea. Start working only after the permit is approved.']];
    return `<div class="pm-card" data-i18n-skip>
      <div class="pm-t">${kr('일하기 전에 꼭: 시간제취업 허가', 'Before you work: part-time work permit')}</div>
      <ol class="pm-steps">${st.map((x, i) => `<li><b class="pm-n">${'①②③'[i]}</b><div><b>${kr(x[0], x[1])}</b><small>${kr(x[2], x[3])}</small></div></li>`).join('')}</ol>
      ${dl()}${seoul()}
      <small class="pm-safe">${kr('OJOb은 외국인등록번호·여권번호를 받지 않아요. 서류는 학교와 하이코리아에만 내요.', 'OJOb never asks for your ARC or passport number. Submit documents only to your school and HiKorea.')}</small>
    </div>`;
  }
  // 공고 상세·지원 직전: 1줄 알림
  function permitLine(f) {
    if (!isStudent(f)) return '';
    return `<div class="pm-line" data-i18n-skip><b>${kr('근무 시작 전 반드시 허가를 받아야 합니다', 'You must get a work permit before you start')}</b>
      <a class="fx-dl" href="${FORM_DOCX}" download>${kr('확인서 양식', 'Form')} ↓</a><small class="fx-dl pm-old">${kr('구 서식이라 본문 허용시간은 옛 기준이에요.', 'The hours text inside this older form is outdated.')}</small><a class="fx-dl-wait" href="${SEOUL_GUIDE}" target="_blank" rel="noopener">${kr('안내 보기', 'Guide')} ↗</a></div>`;
  }
  // 내 프로필: 유학생 서류함
  function docsBox(f) {
    if (!isStudent(f)) return '';
    return `<div class="pm-card pm-docs" data-i18n-skip>
      <div class="pm-t">${kr('유학생 서류함', 'Student documents')}</div>
      <div class="pm-row"><span>${kr('시간제취업 확인서', 'Part-time work confirmation form')}</span>${dl()}</div>
      <small class="pm-warn">${kr('제출 전 소속 대학 국제처 양식 여부 확인', 'Before submitting, check whether your university uses its own form')}</small>
      ${seoul()}
    </div>`;
  }
  // 양식 파일이 실제로 있을 때만 다운로드 버튼을 보여요
  if (typeof document !== 'undefined' && typeof fetch === 'function') {
    fetch(FORM_DOCX, { method: 'HEAD', cache: 'no-store' }).then(r => { if (r.ok) document.documentElement.classList.add('fx-forms-ok'); }).catch(() => {});
    fetch(FORM_HWPX, { method: 'HEAD', cache: 'no-store' }).then(r => { if (r.ok) document.documentElement.classList.add('fx-hwpx-ok'); }).catch(() => {});
  }
  window.OJobForeign = { permitSteps, permitLine, docsBox, FORM_DOCX, badges, noticeHtml, schoolBox, NOTICE, form, read, wire, error, clean, summary, checkJob, notesHtml, employerNote, jobTag, capText, weekdayCap, bi, isStudent,
    BANNED, CAUTION, LANGS, LANG_EN, STATUS, SOURCE, SOURCE_EN };
})();
