# 외국인 알바: 가입 칸(한·영), 공고 외국인 가능·언어 우대, 알바생 필터·업종 막기·허용시간 안내, 사장님 지원자 안내, 기본 정보 저장
import os, sys, json, time, subprocess, datetime, tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stubs import FIREBASE_APP, POSTCODE
OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8768', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = 'http://localhost:8768'
FN = 'https://asia-northeast3-ojob-75ce8.cloudfunctions.net/'
AUTH = r"""
export function getAuth(){ return {}; }
export function onAuthStateChanged(a, cb){ setTimeout(() => cb(window.__user ? { phoneNumber: window.__user, getIdToken: async () => 'tok-' + window.__user } : null), 50); return () => {}; }
export async function signOut(){}
export class RecaptchaVerifier { constructor(){} render(){ return Promise.resolve(1); } clear(){} }
export async function signInWithPhoneNumber(){ return { confirm: async () => ({}) }; }
"""
FS = r"""
export function getFirestore(){ return {}; } export function collection(){ return {}; } export function doc(){ return {}; }
export async function addDoc(c, d){ (window.__fs = window.__fs || []).push(d); return { id: 'd1' }; } export async function updateDoc(r, d){ (window.__fs = window.__fs || []).push(d); } export function serverTimestamp(){ return 0; }
"""
KST = datetime.datetime.now(datetime.UTC).replace(tzinfo=None) + datetime.timedelta(hours=9)
d = KST.date() + datetime.timedelta(days=1)
while d.weekday() >= 5: d += datetime.timedelta(days=1)
WEEKDAY = d.isoformat()
STU = {'on': True, 'status': 'student', 'course': 'ba12', 'topik': 3, 'bonus': False, 'permit': 'no', 'places': 0, 'korean': 'mid', 'langs': ['영어', '베트남어']}
JOBS = [
  {'id': 'j1', 'title': '카페 단기 알바', 'storeName': '친구네 카페', 'jobType': '카페', 'date': WEEKDAY, 'start': '10:00', 'end': '15:00', 'wage': 12000, 'status': 'open', 'foreignOk': True, 'langs': ['영어'], 'description': '음료 제조', 'lat': 37.57, 'lng': 126.88},
  {'id': 'j2', 'title': '배달 단기 알바', 'storeName': '분식집', 'jobType': '배달', 'date': WEEKDAY, 'start': '11:00', 'end': '14:00', 'wage': 12000, 'status': 'open', 'foreignOk': True, 'langs': [], 'description': '배달', 'lat': 37.57, 'lng': 126.88},
  {'id': 'j3', 'title': '홀서빙 단기 알바', 'storeName': '한식당', 'jobType': '홀서빙', 'date': WEEKDAY, 'start': '17:00', 'end': '21:00', 'wage': 12000, 'status': 'open', 'description': '서빙', 'lat': 37.57, 'lng': 126.88},
]
ACC = {
  'tok-+821077778888': [{'id': 'w7', 'type': 'worker', 'name': 'Nguyen An', 'status': '가입완료', 'regions': ['마포구'], 'jobTypes': ['카페'], 'availableDays': ['월'], 'availableTimes': ['오전'], 'foreign': STU}],
  'tok-+821011112222': [{'id': 'e1', 'type': 'employer', 'name': '김사장', 'storeName': '친구네 카페', 'status': '가입완료', 'bizType': '카페', 'address': '서울 마포구 상암산로1길 52', 'bizVerified': True}],
}
state = {}
def fn(route):
    req = route.request; url = req.url; tok = (req.headers.get('authorization') or '').replace('Bearer ', '')
    cors = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST'}
    J = lambda o, s=200: route.fulfill(status=s, body=json.dumps(o, ensure_ascii=False), content_type='application/json', headers=cors)
    if req.method == 'OPTIONS': return route.fulfill(status=204, headers=cors)
    if url.endswith('myAccount'): return J({'accounts': ACC.get(tok, [])})
    if url.endswith('listJobs'): return J({'jobs': JOBS})
    if url.endswith('applyJob'): return J({'applications': []}) if req.method == 'GET' else J({'ok': True})
    if url.endswith('updateProfile'):
        b = json.loads(req.post_data or '{}'); state['upd'] = b; return J({'ok': True})
    if url.endswith('employerJobs'):
        if req.method == 'GET':
            return J({'jobs': [{**JOBS[0], 'applicants': [{'appId': 'a1', 'name': 'Nguyen An', 'age': 24, 'phone': '010-7777-8888', 'regions': ['마포구'], 'jobTypes': ['카페'], 'availableDays': [], 'availableTimes': [], 'careers': [], 'foreign': STU, 'at': 1}]},
                                {**JOBS[1], 'applicants': [{'appId': 'a2', 'name': 'Tran', 'age': 22, 'phone': '010-1', 'careers': [], 'foreign': STU, 'at': 1}]}]})
        b = json.loads(req.post_data or '{}'); state['job'] = b; return J({'ok': True, 'id': 'jx', 'located': True})
    return J({}, 404)


def ctx(b, pw, device, user, locale='ko-KR'):
    c = b.new_context(**{**(dict(pw.devices[device]) if device else {'viewport': {'width': 1280, 'height': 800}}), 'locale': locale})
    c.add_init_script(f"window.__user = {json.dumps(user)};")
    c.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    c.route('**/firebase-auth.js', lambda r: r.fulfill(body=AUTH, content_type='application/javascript'))
    c.route('**/firebase-firestore.js', lambda r: r.fulfill(body=FS, content_type='application/javascript'))
    c.route(FN + '**', fn)
    c.route('**/postcode.v2.js', lambda r: r.fulfill(body=POSTCODE, content_type='application/javascript'))
    c.route(lambda u: not u.startswith(BASE) and not u.startswith(FN) and 'gstatic' not in u, lambda r: r.abort())
    return c
LEFT = "(() => { const K=/[가-힣]/, out=[]; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){const p=n.parentElement; if(!p||['SCRIPT','STYLE'].includes(p.tagName)||p.closest('[data-i18n-skip],.notranslate')||!p.offsetParent) continue; const t=n.nodeValue.trim(); if(t&&K.test(t)) out.push(t);} return out; })()"
USER_DATA = ('마포구', '친구네', '분식집', '한식당', '음료 제조', 'Nguyen', '김')

def run(pw, label, device):
    b = pw.chromium.launch(); errs = []; checks = []; state.clear()
    ok = lambda n, c: checks.append((n, bool(c)))
    clean = lambda xs: [x for x in xs if not any(u in x for u in USER_DATA)]
    # 1) 한국어 브라우저는 그대로 한국어, 버튼으로 영어 전환
    c = ctx(b, pw, device, None); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(400)
    ok('한국어 브라우저 그대로', pg.evaluate('document.documentElement.lang') == 'ko' and '알바로 시작하기' in pg.inner_text('body'))
    ok('첫 화면 외국인 안내 한 줄', pg.locator('.fx-line a[href*="lang=en"]').count() == 1 and pg.locator('.fx-line a[href*="lang=ko"]').count() == 1 and pg.locator('.fx-line').is_visible())
    ok('[한국어 | EN] 전환', pg.locator('#lang-sel button').count() == 2 and pg.get_attribute('#lang-sel button[data-l="ko"]', 'aria-pressed') == 'true')
    pg.click('#lang-sel button[data-l="en"]'); pg.wait_for_load_state(); pg.wait_for_timeout(500)
    ok('영어로 바꾸면 화면 전체 영어', pg.evaluate('document.documentElement.lang') == 'en' and 'Start as a worker' in pg.inner_text('body') and not clean(pg.evaluate(LEFT)))
    pg.click('#lang-sel button[data-l="ko"]'); pg.wait_for_load_state(); pg.wait_for_timeout(400)
    ok('다시 한국어', pg.evaluate('document.documentElement.lang') == 'ko')
    c.close()
    # 1-2) 한국어 브라우저라도 외국인 링크(fx=1)는 영어로 시작, 유령 문서 없음
    c = ctx(b, pw, device, None); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/signup.html?type=worker&fx=1'); pg.wait_for_timeout(1200)
    ok('fx=1 링크는 영어로 시작', pg.evaluate('document.documentElement.lang') == 'en')
    ok('QR 진입만으로는 저장 안 함', not pg.evaluate('window.__fs || []') and pg.is_visible('#step-1'))
    ok('1단계 휴대폰 안내(한·영)', pg.is_visible('#idv-fx') and 'Korean mobile number in your name required' in pg.inner_text('#idv-fx'))
    pg.fill('#idv-name', 'Nguyen Van An Long Name Example'); pg.fill('#phone-input', '01012345678')
    pg.evaluate("PORTONE.storeId = ''")  # 테스트는 데모 인증
    pg.click('#btn-idv'); pg.wait_for_timeout(1300); pg.click('#btn-phone'); pg.wait_for_timeout(800)
    fs = pg.evaluate('window.__fs || []')
    ok('1단계 다음에서 처음 저장', len(fs) == 1 and fs[0].get('type') == 'worker' and pg.is_visible('#step-2-worker'))
    ok('긴 영문 이름 안 잘림', pg.input_value('#step-2-worker input[type=text][maxlength="40"]') == 'Nguyen Van An Long Name Example')
    c.close()
    # 1-3) 모바일 본인인증 후 돌아와도 fx=1·외국인 체크 유지
    c = ctx(b, pw, device, None); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/signup.html'); pg.wait_for_timeout(300)
    pg.evaluate("window.ojobKeep.set('ojob_idv', { type: 'worker', name: 'An', phone: '010-1234-5678', idvId: 'idv-x', fx: true })")
    pg.goto(BASE + '/signup.html?identityVerificationId=idv-x'); pg.wait_for_timeout(1000)
    ok('인증 후 주소에 fx=1 유지', 'fx=1' in pg.url and 'type=worker' in pg.url)
    ok('인증 후 외국인 체크 유지', pg.evaluate("document.querySelector('#fx-signup .fx-toggle').checked"))
    c.close()
    # 2) 한국어가 아닌 브라우저(베트남어)는 자동 영어, 영어로 가입
    c = ctx(b, pw, device, None, 'vi-VN'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(400)
    ok('외국어 브라우저 자동 영어', pg.evaluate('document.documentElement.lang') == 'en')
    pg.goto(BASE + '/' + pg.get_attribute('.fx-line a[lang="en"]', 'href')); pg.wait_for_load_state(); pg.wait_for_timeout(600)
    ok('영어 가입 화면', 'Welcome to OJOb' in pg.text_content('#step-0'))
    pg.evaluate("document.querySelectorAll('.step').forEach(e=>e.classList.remove('active'));document.getElementById('step-1').classList.add('active')")
    ok('본인인증 외국인 안내', pg.is_visible('#idv-fx') and 'PASS' in pg.inner_text('#idv-fx') and 'alien registration' in pg.inner_text('#idv-fx'))
    pg.evaluate("document.querySelectorAll('.step').forEach(e=>e.classList.remove('active'));document.getElementById('step-2-worker').classList.add('active')")
    ok('외국인 칸 자동 체크·영어', pg.is_checked('#fx-signup .fx-toggle') and 'I am a foreign national' in pg.inner_text('#fx-signup'))
    pg.select_option('#fx-signup .fx-status', 'student'); pg.select_option('#fx-signup .fx-course', 'ba34'); pg.select_option('#fx-signup .fx-topik', '4')
    ok('허용 시간 영어', 'up to 25 hours' in pg.inner_text('#fx-signup .fx-cap'))
    pg.evaluate("document.querySelectorAll('.step').forEach(e=>e.classList.remove('active'));document.getElementById('step-3-worker').classList.add('active')")
    pg.locator('#job-wrap .tag-chip', has_text='Cafe').click()
    pg.evaluate("document.querySelectorAll('.step').forEach(e=>e.classList.remove('active'));document.getElementById('step-4-worker').classList.add('active')")
    pg.locator('#step-4-worker .tag-wrap .tag-chip', has_text='Sat').click()
    pg.locator('#step-4-worker .time-chip').first.click()
    d3 = pg.evaluate('collectStepData(3)'); d4 = pg.evaluate('collectStepData(4)'); d2 = pg.evaluate('collectStepData(2)')
    ok('저장 값은 한국어 그대로', '카페' in d3.get('jobTypes', []) and '토' in d4.get('availableDays', []) and all(any('가' <= ch <= '힣' for ch in x) for x in d4.get('availableTimes', [])) and d2.get('foreign', {}).get('course') == 'ba34')
    ok('가입 화면 남은 한국어 없음', not clean(pg.evaluate(LEFT)))
    pg.screenshot(path=f'{OUT}/i18n-{label}-en-signup.png')
    ok('가로 넘침 없음', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
    c.close()
    # 3) 영어 알바 화면: 지원·저장
    c = ctx(b, pw, device, '+821077778888'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html?lang=en'); pg.wait_for_selector('#job-list .job', timeout=8000)
    pg.locator('#dist-chips .chip[data-km="0"]').click()
    ok('영어 탭', 'Nearby jobs' in pg.inner_text('#worker'))
    cafe = pg.locator('#job-list .job').first; cafe.locator('.t').click()
    ok('공고 안내 영어', 'Foreigners welcome' in cafe.inner_text() and 'up to 25 hours' in cafe.inner_text() and 'verified directly with the employer' in cafe.inner_text())
    ok('한국어 공고 안내 문구', 'written in Korean' in pg.inner_text('#job-list'))
    cafe.locator('button.call').click(); pg.wait_for_timeout(500)
    ok('지원 동작·알림 영어', 'Applied.' in pg.inner_text('body'))
    ok('설치 안내도 영어', not pg.locator('#pwa-banner').count() or 'home screen' in pg.inner_text('#pwa-banner').lower() or 'install' in pg.inner_text('#pwa-banner').lower())
    pg.evaluate("document.getElementById('pwa-banner') && document.getElementById('pwa-banner').remove()")
    pg.locator('.tab[data-p="w-profile"]').click(); pg.click('#w-basic-btn'); pg.wait_for_timeout(200)
    pg.locator('#w-basic .btn', has_text='Save').click(); pg.wait_for_timeout(500)
    bs = (state.get('upd') or {}).get('basic', {})
    ok('저장 값 한국어(직종·요일)', bs.get('jobTypes') == ['카페'] and bs.get('availableDays') == ['월'] and bs.get('foreign', {}).get('status') == 'student')
    ok('알바 화면 남은 한국어 없음', not clean(pg.evaluate(LEFT)))
    pg.screenshot(path=f'{OUT}/i18n-{label}-en-app.png', full_page=True)
    c.close()
    # 4) 사장님 화면은 한국어 그대로
    c = ctx(b, pw, device, '+821011112222', 'en-US'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_timeout(1200)
    ok('사장님 화면은 한국어', '내 공고' in pg.inner_text('#employer'))
    c.close(); b.close()
    allok = all(v for _, v in checks) and not errs
    print(f"{'✅' if allok else '❌'} {label:8s} " + ' / '.join(f"{n}{'' if v else '❌'}" for n, v in checks) + (f"  오류: {errs[:2]}" if errs else ''))
    return allok

try:
    with sync_playwright() as pw:
        res = [run(pw, n, d) for n, d in [('PC', None), ('안드로이드', 'Pixel 7'), ('아이폰', 'iPhone 14')]]
    print('ALL PASS' if all(res) else 'SOME FAIL')
finally:
    srv.terminate()
