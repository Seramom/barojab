# 외국인 알바: 가입 칸(한·영), 공고 외국인 가능·언어 우대, 알바생 필터·업종 막기·허용시간 안내, 사장님 지원자 안내, 기본 정보 저장
import os, sys, json, time, subprocess, datetime, tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stubs import FIREBASE_APP, POSTCODE
OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8767', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = 'http://localhost:8767'
FN = 'https://asia-northeast3-ojob-75ce8.cloudfunctions.net/'
AUTH = r"""
const A = {};
export function getAuth(){ return A; }
export function onAuthStateChanged(a, cb){ setTimeout(() => { const u = window.__user ? { phoneNumber: window.__user, getIdToken: async () => 'tok-' + window.__user, reload: async () => {} } : null; A.currentUser = u; cb(u); }, 50); return () => {}; }
export async function verifyBeforeUpdateEmail(u, email, s){ window.__mail = { email, url: s && s.url }; }
export async function signOut(){}
export class RecaptchaVerifier { constructor(){} render(){ return Promise.resolve(1); } clear(){} }
export async function signInWithPhoneNumber(){ return { confirm: async () => ({}) }; }
"""
FS = r"""
export function getFirestore(){ return {}; } export function collection(){ return {}; } export function doc(){ return {}; }
export async function addDoc(){ return { id: 'd1' }; } export async function updateDoc(){} export function serverTimestamp(){ return 0; }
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
  'tok-+821099990000': [{'id': 'w8', 'type': 'worker', 'name': 'Anna Kim', 'status': '가입완료', 'regions': ['마포구'], 'jobTypes': ['카페'], 'availableDays': ['월'], 'availableTimes': ['오전'], 'foreign': {'on': True, 'status': 'free', 'korean': 'high', 'langs': ['영어']}}],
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
        b = json.loads(req.post_data or '{}')
        if b.get('schoolCheck'):
            state['school'] = True; return J({'ok': True, 'school': {'domain': 'snu.ac.kr'}})
        state['upd'] = b; return J({'ok': True})
    if url.endswith('employerJobs'):
        if req.method == 'GET':
            return J({'jobs': [{**JOBS[0], 'applicants': [{'appId': 'a1', 'name': 'Nguyen An', 'age': 24, 'phone': '010-7777-8888', 'regions': ['마포구'], 'jobTypes': ['카페'], 'availableDays': [], 'availableTimes': [], 'careers': [], 'foreign': STU, 'school': {'domain': 'snu.ac.kr'}, 'at': 1},
                                                  {'appId': 'a3', 'name': 'Anna Kim', 'age': 30, 'phone': '010-9999-0000', 'careers': [], 'foreign': {'on': True, 'status': 'free', 'korean': 'high', 'langs': []}, 'school': None, 'at': 1}]},
                                {**JOBS[1], 'applicants': [{'appId': 'a2', 'name': 'Tran', 'age': 22, 'phone': '010-1', 'careers': [], 'foreign': STU, 'at': 1}]}]})
        b = json.loads(req.post_data or '{}'); state['job'] = b; return J({'ok': True, 'id': 'jx', 'located': True})
    return J({}, 404)

def ctx(b, pw, device, user):
    c = b.new_context(**{**((dict(pw.devices[device]) if device else {'viewport': {'width': 1280, 'height': 800}})), 'locale': 'ko-KR'})
    c.add_init_script(f"window.__user = {json.dumps(user)};")
    c.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    c.route('**/firebase-auth.js', lambda r: r.fulfill(body=AUTH, content_type='application/javascript'))
    c.route('**/firebase-firestore.js', lambda r: r.fulfill(body=FS, content_type='application/javascript'))
    c.route(FN + '**', fn)
    c.route('**/postcode.v2.js', lambda r: r.fulfill(body=POSTCODE, content_type='application/javascript'))
    c.route(lambda u: not u.startswith(BASE) and not u.startswith(FN) and 'gstatic' not in u, lambda r: r.abort())
    return c

def run(pw, label, device):
    b = pw.chromium.launch(); errs = []; checks = []; state.clear()
    ok = lambda n, c: checks.append((n, bool(c)))
    # 1) 가입 화면의 외국인 칸
    c = ctx(b, pw, device, None); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/signup.html'); pg.wait_for_timeout(400)
    pg.evaluate("document.getElementById('step-0').classList.remove('active');document.getElementById('step-2-worker').classList.add('active')")
    fx = pg.locator('#fx-signup')
    ok('가입: 외국인 칸 한·영', 'I am a foreign national' in fx.inner_text() and not pg.locator('#fx-signup .fx-body').is_visible())
    pg.evaluate("document.querySelector('#fx-signup .fx-toggle').click()")
    ok('가입: 체크하면 열림', pg.locator('#fx-signup .fx-body').is_visible())
    ok('가입: 체류 구분 없으면 막음', 'Please choose your visa status' in pg.evaluate("OJobForeign.error(OJobForeign.read(document.getElementById('fx-signup')))"))
    pg.select_option('#fx-signup .fx-status', 'student'); pg.select_option('#fx-signup .fx-course', 'ba12'); pg.select_option('#fx-signup .fx-topik', '3'); pg.select_option('#fx-signup .fx-korean', 'mid')
    cap = pg.inner_text('#fx-signup .fx-cap')
    ok('가입: 학사1~2 TOPIK3 → 평일 25시간·영문', '평일 주 25시간' in cap and 'Up to 25 hours' in cap and 'permit is approved' in cap)
    pg.select_option('#fx-signup .fx-topik', '2')
    ok('가입: TOPIK 미달 → 10시간', '평일 주 10시간' in pg.inner_text('#fx-signup .fx-cap'))
    f = pg.evaluate("OJobForeign.clean(OJobForeign.read(document.getElementById('fx-signup')))")
    ok('가입: 저장값 정리', f.get('status') == 'student' and f.get('course') == 'ba12' and f.get('topik') == 2 and 'phone' not in f)
    pg.locator('#fx-signup').scroll_into_view_if_needed(); pg.screenshot(path=f'{OUT}/foreign-{label}-1signup.png')
    ok('가입: 가로 넘침 없음', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
    c.close()
    # 2) 사장님 공고: 외국인 가능 + 언어 우대
    c = ctx(b, pw, device, '+821011112222'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/post-job.html'); pg.wait_for_timeout(500)
    pg.locator('#job-type-wrap .tag-chip', has_text='배달').click()
    pg.fill('#start-time', '11:00'); pg.fill('#end-time', '14:00'); pg.locator('#form-1 .btn-main').click()
    ok('공고: 배달이면 유학생 불가 안내', '유학생' in pg.inner_text('#fx-job-note') and '할 수 없어요' in pg.inner_text('#fx-job-note'))
    pg.check('#foreign-ok'); pg.locator('#lang-wrap .tag-chip', has_text='영어').click()
    pg.locator('#form-2 .btn-main').click(); pg.fill('#desc', '분식 배달과 포장 정리')
    pg.locator('#form-3 .btn-main').click(); pg.wait_for_timeout(200)
    ok('공고: 확인 화면 외국인 줄', '지원 가능' in pg.inner_text('#confirm-list') and '영어 우대' in pg.inner_text('#confirm-list'))
    pg.evaluate("document.getElementById('addr').value='서울 마포구 상암산로1길 52';document.getElementById('contact').value='010-1111-2222'")
    pg.click('#submit-btn'); pg.wait_for_timeout(500)
    ok('공고: foreignOk·langs 전송', state.get('job', {}).get('foreignOk') is True and state['job'].get('langs') == ['영어'])
    c.close()
    # 3) 외국인 유학생 알바 화면
    c = ctx(b, pw, device, '+821077778888'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_selector('#job-list .job', timeout=8000)
    pg.locator('#dist-chips .chip[data-km="0"]').click()
    ok('알바: 외국인 필터 보임', pg.is_visible('#fx-fl') and 'Foreigners welcome' in pg.inner_text('#fx-fl'))
    ok('알바: 처음엔 3개', pg.locator('#job-list .job').count() == 3)
    pg.locator('#fx-chips .chip[data-f="ok"]').click()
    ok('알바: 외국인 가능만 2개', pg.locator('#job-list .job').count() == 2)
    cafe = pg.locator('#job-list .job', has_text='카페 단기 알바'); cafe.locator('.t').click()
    t = cafe.inner_text()
    ok('알바: 카페 공고 태그·안내 한·영', 'Foreigners welcome' in t and 'English speakers preferred' in t and '허가' in t and 'Up to 25 hours' in t and '5시간' in t)
    ok('알바: 카페는 지원 가능', cafe.locator('button.call').count() == 1)
    ok('알바: 공통 안내 문구(한·영)', '실제 취업 가능 비자·시간제취업 허가서 확인은 근무 전 사장님과 직접 진행합니다.' in t and 'verified directly with the employer before working' in t)
    deli = pg.locator('#job-list .job', has_text='배달 단기 알바'); deli.locator('.t').click()
    ok('알바: 배달은 지원 막힘', 'Not allowed' in deli.inner_text() and deli.locator('button.call').count() == 0 and 'Delivery rider' in deli.inner_text())
    pg.screenshot(path=f'{OUT}/foreign-{label}-2jobs.png', full_page=True)
    ok('알바: 가로 넘침 없음', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
    pg.locator('.tab[data-p="w-profile"]').click()
    ok('알바: 프로필에 외국인 정보', '유학생 D-2' in pg.inner_text('#w-kv') and 'TOPIK 3급' in pg.inner_text('#w-kv'))
    ok('알바: 학교 인증 전엔 배지 없음·인증 칸', not pg.locator('#w-badges .fx-badge').count() and pg.locator('#w-school .fx-email').is_visible())
    pg.fill('#w-school .fx-email', 'an@gmail.com'); pg.click('#w-school .fx-send')
    ok('알바: .ac.kr 아니면 막음', '.ac.kr' in pg.inner_text('#w-school .fx-msg') and not pg.evaluate('window.__mail'))
    pg.fill('#w-school .fx-email', 'an@snu.ac.kr'); pg.click('#w-school .fx-send'); pg.wait_for_timeout(300)
    ok('알바: 학교 메일로 인증 링크 발송', (pg.evaluate('window.__mail') or {}).get('email') == 'an@snu.ac.kr' and 'school=1' in (pg.evaluate('window.__mail') or {}).get('url', '') and pg.is_visible('#w-school .fx-check'))
    pg.click('#w-school .fx-check'); pg.wait_for_timeout(500)
    ok('알바: 학교 인증 배지(헤더·프로필)', state.get('school') and '학교 인증' in pg.inner_text('#w-badges') and 'snu.ac.kr' in pg.inner_text('#w-school'))
    pg.click('#w-basic-btn')
    ok('알바: 고치기 폼에 값 채워짐', pg.input_value('#eb-fx .fx-course') == 'ba12' and pg.is_checked('#eb-fx .fx-toggle'))
    pg.select_option('#eb-fx .fx-permit', 'yes'); pg.select_option('#eb-fx .fx-places', '1')
    pg.locator('#w-basic .btn', has_text='저장하기').click(); pg.wait_for_timeout(500)
    fo = (state.get('upd') or {}).get('basic', {}).get('foreign', {})
    ok('알바: 외국인 정보 저장 전송', fo.get('permit') == 'yes' and fo.get('places') == 1 and fo.get('status') == 'student')
    c.close()
    # 3-2) F비자 알바: 자가신고 배지
    c = ctx(b, pw, device, '+821099990000'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_selector('#job-list .job', timeout=8000)
    ok('F비자: 취업 제한 없음 배지', '취업 제한 없음 (자가신고)' in pg.inner_text('#w-badges') and not pg.locator('#w-school .fx-email').count())
    c.close()
    # 4) 사장님 지원자 카드
    c = ctx(b, pw, device, '+821011112222'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_timeout(1200)
    pg.locator('.tab[data-p="e-applicants"]').click(); pg.wait_for_timeout(300)
    t = pg.inner_text('#e-applist')
    ok('사장님: 학교 인증 배지', '학교 인증' in t and 'snu.ac.kr' in t)
    ok('사장님: F비자 배지', '✓ 취업 제한 없음 (자가신고)' in t)
    ok('사장님: 공통 안내 문구', t.count('실제 취업 가능 비자·시간제취업 허가서 확인은 근무 전 사장님과 직접 진행합니다.') >= 2)
    ok('사장님: 외국인 지원자 표시', '외국인 지원자' in t and '유학생 D-2' in t and '근무 전 시간제취업 허가가 필요해요' in t)
    ok('사장님: 배달 공고 유학생 경고', "'배달' 업종에서 일할 수 없어요" in t)
    pg.locator('#e-applist .fx-guide summary').first.click()
    ok('사장님: 서류 안내', '표준근로계약서' in pg.inner_text('#e-applist') and '사업자등록증' in pg.inner_text('#e-applist'))
    pg.screenshot(path=f'{OUT}/foreign-{label}-3applicants.png', full_page=True)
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
