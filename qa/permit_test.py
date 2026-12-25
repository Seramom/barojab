# 유학생(D-2·D-4) 시간제취업 확인서 안내: 유학생에게만 보이고, 한국인·F비자에게는 절대 안 보여요
import os, sys, json, copy
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'foreign_test.py'), encoding='utf-8').read()
exec(src.split('\ndef run(')[0])  # 같은 가짜 서버·로그인 준비를 그대로 써요
from playwright.sync_api import sync_playwright

ACC['tok-+821055556666'] = [{**copy.deepcopy(ACC['tok-+821077778888'][0]), 'id': 'w9', 'name': '김한국'}]
ACC['tok-+821055556666'][0].pop('foreign', None)
TRAINEE = {**STU, 'status': 'trainee', 'course': 'trainee'}
ACC['tok-+821044443333'] = [{**copy.deepcopy(ACC['tok-+821077778888'][0]), 'id': 'w10', 'name': 'Lee Trainee', 'foreign': TRAINEE}]
for k in ('tok-+821077778888', 'tok-+821099990000'):
    assert ACC[k][0].get('foreign'), k

def app_view(b, pw, device, user, lang=''):
    c = ctx(b, pw, device, user); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html' + lang); pg.wait_for_timeout(900)
    pg.evaluate("document.querySelector('.pwa-banner')?.remove()")
    job = pg.locator('#job-list .job').first; job.locator('.t').click(); pg.wait_for_timeout(200)
    line = job.locator('.pm-line')
    has_line = line.count() > 0 and line.is_visible()
    line_txt = line.inner_text() if line.count() else ''
    dl_line = line.locator('a.fx-dl').is_visible() if line.count() else False
    pg.evaluate("openTab('w-profile')"); pg.wait_for_timeout(300)
    docs = pg.inner_text('#w-docs') if pg.locator('#w-docs').count() else ''
    dl_docs = pg.locator('#w-docs a.fx-dl').first.is_visible() if docs else False
    shot = pg.locator('#w-docs')
    return c, pg, errs, has_line, line_txt, dl_line, docs, dl_docs

def run(pw, label, device):
    b = pw.chromium.launch(); checks = []; allerr = []
    ok = lambda n, v: checks.append((n, bool(v)))
    # 1) 유학생(D-2): 공고 1줄 알림 + 프로필 서류함 + 다운로드
    c, pg, errs, has_line, lt, dl_line, docs, dl_docs = app_view(b, pw, device, '+821077778888'); allerr += errs
    ok('D-2: 공고에 허가 1줄 알림', has_line and '근무 시작 전 반드시 허가를 받아야 합니다' in lt and 'work permit' in lt)
    ok('D-2: 공고 알림에 양식 다운로드', dl_line)
    ok('D-2: 프로필 유학생 서류함', '유학생 서류함' in docs and '제출 전 소속 대학 국제처 양식 여부 확인' in docs and 'Student documents' in docs)
    ok('D-2: 서류함 다운로드 버튼 보임', dl_docs)
    ok('D-2: 한글 원본(.hwpx) 버튼 보임', pg.locator('#w-docs a.fx-dlh').is_visible())
    href = pg.get_attribute('#w-docs a.fx-dl', 'href')
    ok('양식 파일 실제로 받아짐', pg.evaluate(f"fetch('{href}').then(r => r.ok && r.headers.get('content-length') !== '0')"))
    pg.locator('#w-docs').scroll_into_view_if_needed(); pg.screenshot(path=f'{OUT}/permit-{label}-profile.png')
    ok('D-2: 가로 넘침 없음', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
    c.close()
    # 2) 영어 화면에서도 한·영 같이 (번역기가 한글을 영어로 바꿔 중복되지 않게)
    c, pg, errs, has_line, lt, dl_line, docs, dl_docs = app_view(b, pw, device, '+821077778888', '?lang=en'); allerr += errs
    ok('EN: 서류함 한·영 병기', '유학생 서류함' in docs and 'Student documents' in docs)
    c.close()
    # 3) 어학연수생(D-4)도 보여요
    c, pg, errs, has_line, lt, dl_line, docs, dl_docs = app_view(b, pw, device, '+821044443333'); allerr += errs
    ok('D-4: 알림·서류함 보임', has_line and '유학생 서류함' in docs)
    c.close()
    # 4) F비자·한국인에게는 절대 안 보여요
    for who, tel in (('F비자', '+821099990000'), ('한국인', '+821055556666')):
        c, pg, errs, has_line, lt, dl_line, docs, dl_docs = app_view(b, pw, device, tel); allerr += errs
        ok(f'{who}: 공고 알림 없음', not has_line and pg.locator('.pm-line').count() == 0)
        ok(f'{who}: 서류함 없음', docs.strip() == '' and pg.locator('.pm-card').count() == 0)
        c.close()
    # 5) 가입 완료 화면 3단계 카드 (유학생만)
    c = ctx(b, pw, device, None); pg = c.new_page(); pg.on('pageerror', lambda e: allerr.append(str(e)))
    pg.goto(BASE + '/signup.html'); pg.wait_for_timeout(400)
    def complete(foreign):
        pg.evaluate("""f => { window.collectWorkerData = () => ({ name: 'x', foreign: f }); userType = 'worker';
          document.querySelectorAll('.step').forEach(s => s.classList.remove('active')); document.getElementById('step-7').classList.add('active'); return setupComplete(); }""", foreign)
        pg.wait_for_timeout(150); return pg.inner_text('#complete-permit')
    t = complete(STU)
    ok('가입완료 D-2: 3단계 카드', all(x in t for x in ('고용주 서명', '소속 대학 국제처 확인', '출입국 허가', 'Employer signs', 'Immigration permit')))
    ok('가입완료 D-2: 양식 다운로드·서울글로벌센터 링크', pg.locator('#complete-permit a.fx-dl').first.is_visible() and pg.locator('#complete-permit a.pm-link[href*="global.seoul.go.kr"]').count() == 1)
    pg.locator('#complete-permit').scroll_into_view_if_needed(); pg.screenshot(path=f'{OUT}/permit-{label}-signup.png')
    ok('가입완료: 가로 넘침 없음', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
    ok('가입완료 D-4: 카드 보임', '출입국 허가' in complete(TRAINEE))
    ok('가입완료 F비자: 카드 없음', complete({'on': True, 'status': 'free', 'korean': 'high', 'langs': []}).strip() == '')
    ok('가입완료 한국인: 카드 없음', complete(None).strip() == '' and complete({'on': False}).strip() == '')
    ok('가입완료 그 외 체류자격: 카드 없음', complete({'on': True, 'status': 'other'}).strip() == '')
    c.close()
    # 6) 공고 올리기: '외국인 가능' 체크할 때만 1줄 안내
    c = ctx(b, pw, device, '+821011112222'); pg = c.new_page(); pg.on('pageerror', lambda e: allerr.append(str(e)))
    pg.goto(BASE + '/post-job.html'); pg.wait_for_timeout(500)
    n = pg.locator('#fx-permit-note')
    hid = lambda: pg.evaluate("document.getElementById('fx-permit-note').hidden")
    ok('공고: 체크 전 안내 숨김', hid())
    pg.locator('#job-type-wrap .tag-chip', has_text='카페').click(); pg.fill('#start-time', '11:00'); pg.fill('#end-time', '14:00'); pg.locator('#form-1 .btn-main').click(); pg.wait_for_timeout(200)
    pg.locator('#foreign-ok').check()
    pg.locator('#fx-job').scroll_into_view_if_needed(); pg.screenshot(path=f'{OUT}/permit-{label}-postjob.png')
    ok('공고: 체크하면 안내', not hid() and '고용주 서명·사업자정보 기입 협조가 필요합니다' in n.inner_text())
    pg.evaluate("const c = document.getElementById('foreign-ok'); c.checked = false; c.dispatchEvent(new Event('change'))")
    ok('공고: 체크 풀면 다시 숨김', hid())
    c.close()
    # 7) DB로 가는 값에 민감정보 없음
    ok('민감정보 필드 없음', not any(k in json.dumps(state, ensure_ascii=False) for k in ('외국인등록번호', 'passport', 'arc', '여권번호')))
    b.close()
    ok('콘솔 오류 없음', not allerr)
    bad = [n for n, v in checks if not v]
    print(f"[{label}] {len(checks) - len(bad)}/{len(checks)} OK" + (f"  실패: {bad}" if bad else '') + (f"  오류: {allerr[:3]}" if allerr else ''))
    return not bad

with sync_playwright() as pw:
    res = [run(pw, 'pc', None), run(pw, 'android', 'Pixel 7'), run(pw, 'iphone', 'iPhone 14')]
srv.terminate()
print('ALL PASS' if all(res) else 'FAIL')
sys.exit(0 if all(res) else 1)
