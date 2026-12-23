import os, tempfile, json, sys, subprocess, time
OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stubs import FIREBASE_APP
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8767', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = 'http://localhost:8767'
FN = 'https://asia-northeast3-ojob-75ce8.cloudfunctions.net/'
AUTH = r"""
export function getAuth(){ return {}; }
export function onAuthStateChanged(a, cb){ setTimeout(() => cb(window.__user ? { phoneNumber: window.__user, getIdToken: async () => 'tok' } : null), 50); return () => {}; }
export async function signOut(){ window.__user = null; }
"""
W = [{'id': 'w1', 'type': 'worker', 'name': '박알바', 'status': '가입완료', 'regions': ['마포구'], 'jobTypes': ['카페'], 'availableDays': [], 'availableTimes': []}]
KAKAO_UA = 'Mozilla/5.0 (Linux; Android 13; SM-S911N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 KAKAOTALK 10.4.5'

def fn(route):
    cors = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type'}
    if route.request.method == 'OPTIONS': return route.fulfill(status=204, headers=cors)
    body = {'accounts': W} if route.request.url.endswith('myAccount') else ({'jobs': []} if 'Jobs' in route.request.url else ({'applications': []} if 'applyJob' in route.request.url else {}))
    route.fulfill(status=200, body=json.dumps(body, ensure_ascii=False), content_type='application/json', headers=cors)

def ctx(b, pw, device, user, kakao=False):
    opts = dict(pw.devices[device]) if device else {'viewport': {'width': 1280, 'height': 800}}
    if kakao: opts['user_agent'] = KAKAO_UA
    c = b.new_context(**{**(opts), 'locale': 'ko-KR'})
    c.add_init_script(f"window.__user = {json.dumps(user)};")
    c.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    c.route('**/firebase-auth.js', lambda r: r.fulfill(body=AUTH, content_type='application/javascript'))
    c.route(FN + '**', fn)
    c.route(lambda u: not u.startswith(BASE) and not u.startswith(FN) and 'gstatic' not in u, lambda r: r.abort())
    return c

def run(pw, label, device, kakao=False):
    b = pw.chromium.launch(); errs = []; checks = []
    ok = lambda n, v: checks.append((n, bool(v)))
    vis = lambda pg, sel: pg.locator(sel).is_visible()
    # 1) 로그인 안 한 사람: 로그인·회원가입 보임
    c = ctx(b, pw, device, None, kakao); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(400)
    ok('비로그인 메인에 회원가입', vis(pg, '#nav-out .join') and not vis(pg, '#nav-in'))
    ok('비로그인 시작하기→가입', pg.locator('.door.d1').get_attribute('href') == 'signup.html?type=worker')
    # 예전 로그인 흔적만 남은 경우에도 로그아웃 상태로 바로잡힘
    pg.evaluate("localStorage.setItem('ojob_in','1')"); pg.reload(); pg.wait_for_timeout(400)
    ok('흔적만 있으면 로그인 버튼 복귀', vis(pg, '#nav-out .join') and not vis(pg, '#nav-in'))
    c.close()
    # 2) 로그인한 사람: 내 홈에서 왼쪽 위 로고 → 내 홈 그대로
    c = ctx(b, pw, device, '+821033334444', kakao); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_timeout(800)
    pg.click('.nav-logo'); pg.wait_for_timeout(800)
    ok('로고→내 홈 유지', pg.url.split('?')[0].endswith('/app.html') and pg.locator('text=알바로 시작하기').count() == 0)
    # 다른 화면(공고 목록 등)에서 메인 주소로 와도 바로 내 홈으로
    pg.goto(BASE + '/jobs.html'); pg.wait_for_timeout(300)
    pg.click('.nav-logo')  # 공고 목록의 OJOb 로고
    pg.wait_for_url('**/app.html', timeout=5000)
    ok('메인 주소→내 홈으로 이동', pg.url.endswith('/app.html'))
    pg.screenshot(path=f'{OUT}/home-{label}-loggedin.png')
    # 처음 로그인 직후(흔적 없음)에도 메인→내 홈
    pg.evaluate("localStorage.removeItem('ojob_in')"); pg.goto(BASE + '/index.html'); pg.wait_for_url('**/app.html', timeout=5000)
    ok('흔적 없어도 내 홈으로', pg.url.endswith('/app.html'))
    c.close(); b.close()
    allok = all(v for _, v in checks) and not errs
    print(f"{'✅' if allok else '❌'} {label:10} " + ' / '.join(f"{n}{'' if v else '❌'}" for n, v in checks) + (f" 오류={errs[:2]}" if errs else ''))
    return allok

with sync_playwright() as pw:
    res = []
    for label, dev, k in [('PC', None, False), ('안드로이드', 'Pixel 7', False), ('아이폰', 'iPhone 14', False), ('카카오톡', 'Galaxy S9+', True)]:
        try: res.append(run(pw, label, dev, k))
        except Exception as e: print('❌', label, 'EXC', str(e).split('\n')[0]); res.append(False)
srv.terminate(); print('ALL PASS' if all(res) else 'SOME FAIL')
