import os, tempfile, json, sys, subprocess, time
from urllib.parse import urlparse, parse_qs
OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stubs import FIREBASE_APP
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8769', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = 'http://localhost:8769'
FN = 'https://asia-northeast3-ojob-75ce8.cloudfunctions.net/'
# 로그인 상태를 페이지 이동 사이에도 기억하는 인증 대역 (실제 Firebase처럼 브라우저에 저장)
AUTH = r"""
const KEY = '__stub_user';
const subs = [];
function cur(){ try { return JSON.parse(localStorage.getItem(KEY)); } catch(e){ return null; } }
function wrap(u){ return u ? { uid: u.uid, phoneNumber: u.phoneNumber || null, getIdToken: async () => 'idtok-' + u.uid } : null; }
function setUser(u){ localStorage.setItem(KEY, JSON.stringify(u)); subs.forEach(cb => cb(wrap(u))); }
export function getAuth(){ return {}; }
export function onAuthStateChanged(a, cb){ subs.push(cb); setTimeout(() => cb(wrap(cur())), 30); return () => {}; }
export async function signOut(){ localStorage.removeItem(KEY); }
export class RecaptchaVerifier { constructor(){} render(){ return Promise.resolve(1); } clear(){} }
export async function signInWithPhoneNumber(a, phone){ return { confirm: async (code) => { if (code !== '123456') throw new Error('bad'); setUser({ uid: 'uid-phone', phoneNumber: phone }); } }; }
export async function signInWithCustomToken(a, t){ if (t !== 'custom-token-ok') throw new Error('bad token'); setUser({ uid: 'uid-phone', phoneNumber: '+821033334444' }); }
"""
KAKAO_UA = 'Mozilla/5.0 (Linux; Android 13; SM-S911N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 KAKAOTALK 10.4.5'

def ctx(b, pw, device, scenario, log, kakao=False, kakao_result='code'):
    opts = dict(pw.devices[device]) if device else {'viewport': {'width': 1280, 'height': 800}}
    if kakao: opts['user_agent'] = KAKAO_UA
    c = b.new_context(**{**(opts), 'locale': 'ko-KR'})
    c.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    c.route('**/firebase-auth.js', lambda r: r.fulfill(body=AUTH, content_type='application/javascript'))
    def kauth(route):
        q = parse_qs(urlparse(route.request.url).query)
        log.append(('authorize', q.get('client_id', [''])[0], q.get('redirect_uri', [''])[0]))
        st = q.get('state', [''])[0]
        loc = f'{BASE}/login.html?error=access_denied&state={st}' if kakao_result == 'deny' else (f'{BASE}/login.html?code=kakaocode123456&state=WRONG' if kakao_result == 'badstate' else f'{BASE}/login.html?code=kakaocode123456&state={st}')
        route.fulfill(status=302, headers={'Location': loc})
    c.route('https://kauth.kakao.com/**', kauth)
    def fn(route):
        cors = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type'}
        if route.request.method == 'OPTIONS': return route.fulfill(status=204, headers=cors)
        u = route.request.url; body = {}
        if u.endswith('kakaoLogin'):
            log.append(('kakaoLogin', json.loads(route.request.post_data or '{}').get('code')))
            body = {'token': 'custom-token-ok'} if scenario == 'linked' else {'needLink': True, 'ticket': 'ab' * 24}
        elif u.endswith('kakaoLink'):
            log.append(('kakaoLink', json.loads(route.request.post_data or '{}').get('ticket'), route.request.headers.get('authorization')))
            body = {'ok': True}
        elif u.endswith('myAccount'):
            body = {'accounts': [{'id': 'w1', 'type': 'worker', 'name': '박알바', 'status': '가입완료', 'regions': ['마포구'], 'jobTypes': ['카페'], 'availableDays': [], 'availableTimes': []}]}
        else:
            body = {'jobs': [], 'applications': []}
        route.fulfill(status=200, body=json.dumps(body, ensure_ascii=False), content_type='application/json', headers=cors)
    c.route(FN + '**', fn)
    c.route(lambda u: not u.startswith(BASE) and not u.startswith(FN) and 'gstatic' not in u and 'kauth.kakao.com' not in u, lambda r: r.abort())
    return c

def run(pw, label, device, kakao=False):
    b = pw.chromium.launch(); errs = []; checks = []
    ok = lambda n, v: checks.append((n, bool(v)))
    # 1) 처음 카카오 로그인 → 휴대폰 한 번 확인 → 연결 → 내 홈
    log = []; c = ctx(b, pw, device, 'new', log, kakao); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/login.html'); pg.wait_for_timeout(300)
    ok('카카오 버튼 보임', pg.locator('#kakao-btn').is_visible())
    pg.screenshot(path=f'{OUT}/kakao-{label}-login.png')
    pg.click('#kakao-btn'); pg.wait_for_selector('#kakao-note', state='visible', timeout=8000)
    ok('카카오로 이동(키·주소 정확)', log and log[0] == ('authorize', '9408afdb7506bdc3f8e4a28e8c203d86', 'https://ojob.co.kr/login.html'))
    ok('서버에 code 전달', ('kakaoLogin', 'kakaocode123456') in log)
    ok('처음이면 휴대폰 확인 안내', pg.locator('#kakao-note').is_visible() and not pg.locator('#kakao-btn').is_visible())
    ok('주소창에서 code 지움', 'code=' not in pg.url)
    pg.screenshot(path=f'{OUT}/kakao-{label}-link.png')
    pg.fill('#phone', '01033334444'); pg.click('#send-btn'); pg.wait_for_selector('#code', state='visible')
    pg.fill('#code', '123456'); pg.click('#login-btn')
    pg.wait_for_url('**/app.html', timeout=8000)
    link = [l for l in log if l[0] == 'kakaoLink']
    ok('휴대폰 확인 후 카카오 연결', link and link[0][1] == 'ab' * 24 and link[0][2] == 'Bearer idtok-uid-phone')
    ok('연결 후 내 홈', pg.url.endswith('/app.html'))
    c.close()
    # 2) 이미 연결된 사람 → 카카오 버튼 한 번으로 내 홈
    log = []; c = ctx(b, pw, device, 'linked', log, kakao); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/login.html?next=post-job'); pg.wait_for_timeout(300)
    pg.click('#kakao-btn'); pg.wait_for_url('**/post-job.html', timeout=8000)
    ok('다음부터 버튼 한 번(공고 올리기로 복귀)', pg.url.endswith('/post-job.html') and not any(l[0] == 'kakaoLink' for l in log))
    c.close()
    # 3) 카카오 화면에서 취소
    log = []; c = ctx(b, pw, device, 'new', log, kakao, 'deny'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/login.html'); pg.click('#kakao-btn'); pg.wait_for_function("document.getElementById('msg') && document.getElementById('msg').textContent.includes('취소')", timeout=8000)
    ok('취소하면 안내', '취소' in pg.inner_text('#msg') and not any(l[0] == 'kakaoLogin' for l in log))
    c.close()
    # 4) 위조된 state → 서버 호출 없이 거절
    log = []; c = ctx(b, pw, device, 'new', log, kakao, 'badstate'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/login.html'); pg.click('#kakao-btn'); pg.wait_for_function("document.getElementById('msg') && document.getElementById('msg').textContent.length > 0", timeout=8000)
    ok('위조 요청 거절', '맞지 않아요' in pg.inner_text('#msg') and not any(l[0] == 'kakaoLogin' for l in log))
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
