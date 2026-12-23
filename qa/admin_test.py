# 외국인 알바: 가입 칸(한·영), 공고 외국인 가능·언어 우대, 알바생 필터·업종 막기·허용시간 안내, 사장님 지원자 안내, 기본 정보 저장
import os, sys, json, time, subprocess, datetime, tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stubs import FIREBASE_APP, POSTCODE
OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8769', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = 'http://localhost:8769'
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

import random
DAYS = [(datetime.date.fromisoformat(KST.date().isoformat()) - datetime.timedelta(days=13 - i)).isoformat() for i in range(14)]
STATS = {'today': DAYS[-1], 'countingSince': '2026-12-23',
  'days': [{'date': d, 'startW': i % 4, 'startE': i % 2, 'doneW': i % 3, 'doneE': i % 2, 'doneFx': 1 if i == 13 else 0, 'withdraw': 1 if i == 12 else 0, 'views': 20 + i * 3, 'uniques': 8 + i, 'jobs': i % 2, 'apps': i % 3} for i, d in enumerate(DAYS)],
  'total': {'workers': 31, 'employers': 7, 'foreignWorkers': 4, 'inProgress': 6, 'ghost': 3, 'openJobs': 5, 'jobs': 9, 'foreignJobs': 2, 'apps': 14},
  'visa': {'free': 1, 'student': 2, 'trainee': 1, 'other': 0},
  'todayList': [{'type': '알바', 'name': 'Nguyen An', 'region': '마포구', 'at': 1797990000000, 'foreign': 'student', 'school': True}, {'type': '사장님', 'name': '친구네 카페', 'region': '서울 마포구', 'at': 1797980000000, 'foreign': '', 'school': False}],
  'funnel': {'workers': [0, 20, 16, 12, 11, 10, 9], 'employers': [0, 6, 5, 4, 3, 3, 3]},
  'stuck': [{'type': '알바', 'step': 2, 'at': 1797990000000}, {'type': '사장님', 'step': 4, 'at': 1797980000000}]}
state = {}
def fn(route):
    req = route.request; tok = (req.headers.get('authorization') or '').replace('Bearer ', '')
    cors = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type'}
    if req.method == 'OPTIONS': return route.fulfill(status=204, headers=cors)
    if req.url.endswith('track'): state['track'] = True; return route.fulfill(status=204, headers=cors)
    if req.url.endswith('adminStats'):
        if tok == 'tok-+821088880000': return route.fulfill(status=200, body=json.dumps(STATS, ensure_ascii=False), content_type='application/json', headers=cors)
        return route.fulfill(status=403, body=json.dumps({'error': '관리자만 볼 수 있어요'}, ensure_ascii=False), content_type='application/json', headers=cors)
    return route.fulfill(status=404, body='{}', headers=cors)

def ctx(b, pw, device, user):
    c = b.new_context(**{**(dict(pw.devices[device]) if device else {'viewport': {'width': 1280, 'height': 800}}), 'locale': 'ko-KR'})
    c.add_init_script(f"window.__user = {json.dumps(user)};")
    c.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    c.route('**/firebase-auth.js', lambda r: r.fulfill(body=AUTH, content_type='application/javascript'))
    c.route(FN + '**', fn)
    c.route(lambda u: not u.startswith(BASE) and not u.startswith(FN) and 'gstatic' not in u, lambda r: r.abort())
    return c

def run(pw, label, device):
    b = pw.chromium.launch(); errs = []; checks = []; state.clear()
    ok = lambda n, c: checks.append((n, bool(c)))
    c = ctx(b, pw, device, None); pg = c.new_page()
    pg.goto(BASE + '/admin.html'); pg.wait_for_timeout(800)
    ok('로그인 안 하면 로그인으로', 'login.html?next=admin' in pg.url)
    c.close()
    c = ctx(b, pw, device, '+821011112222'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/admin.html'); pg.wait_for_timeout(800)
    ok('관리자 아니면 안내만', '관리자만 볼 수 있어요' in pg.inner_text('main') and not pg.locator('.kpis').count())
    c.close()
    c = ctx(b, pw, device, '+821088880000'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/admin.html'); pg.wait_for_selector('.kpis', timeout=5000)
    t = pg.inner_text('main')
    k = pg.inner_text('.kpis.five')
    ok('숫자 4칸: 알바·외국인·사장님·공고', '31' in k and 'D-2 유학생 2' in k and 'F비자 (F-2·4·5·6) 1' in k and '7' in k and '외국인 가능 2' in k)
    ok('오늘 가입자 목록·학교 인증', pg.locator('table.tl tbody tr').count() == 2 and '학교 인증' in pg.inner_text('table.tl') and 'Nguyen An' in pg.inner_text('table.tl'))
    ok('최근 7일 추이', pg.locator('.chart.seven .c').count() == 7)
    ok('오늘 방문자·탈퇴', '오늘 방문자' in t and '오늘 탈퇴' in t)
    ok('이탈율', '가입 이탈율 55%' in t and '가입 이탈율 50%' in t)
    ok('14일 표', pg.locator('details tbody tr').count() == 14 and pg.locator('tr.today').count() == 1)
    ok('검색 노출 안 됨', pg.get_attribute('meta[name=robots]', 'content') == 'noindex, nofollow')
    ok('가로 넘침 없음', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'))
    ok('로컬에선 방문 집계 안 보냄', not state.get('track'))
    pg.screenshot(path=f'{OUT}/admin-{label}.png', full_page=True)
    c.close(); b.close()
    allok = all(v for _, v in checks) and not errs
    print(f"{'✅' if allok else '❌'} {label:8s} " + ' / '.join(f"{n}{'' if v else '❌'}" for n, v in checks) + (f"  오류: {errs[:2]}" if errs else ''))
    return allok

try:
    with sync_playwright() as pw:
        res = [run(pw, n, d) for n, d in [('PC', None), ('안드로이드', 'Pixel 7'), ('아이폰', 'iPhone 14')]]
    srv_ok = subprocess.run(['node', os.path.join(ROOT, 'qa', 'server_admin_test.js')], capture_output=True, text=True).stdout
    print(srv_ok.strip().split('\n')[0][:200]); res.append('ALL PASS' in srv_ok)
    print('ALL PASS' if all(res) else 'SOME FAIL')
finally:
    srv.terminate()
