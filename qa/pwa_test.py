import os, tempfile, json, sys, subprocess, time
OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
from playwright.sync_api import sync_playwright
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stubs import FIREBASE_APP
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8768', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = 'http://localhost:8768'
FN = 'https://asia-northeast3-ojob-75ce8.cloudfunctions.net/'
AUTH = r"""
export function getAuth(){ return {}; }
export function onAuthStateChanged(a, cb){ setTimeout(() => cb(window.__user ? { phoneNumber: window.__user, getIdToken: async () => 'tok' } : null), 50); return () => {}; }
export async function signOut(){ window.__user = null; }
export class RecaptchaVerifier { constructor(){} render(){ return Promise.resolve(1); } clear(){} }
export async function signInWithPhoneNumber(){ return { confirm: async () => ({}) }; }
"""
W = [{'id': 'w1', 'type': 'worker', 'name': '박알바', 'status': '가입완료', 'regions': ['마포구'], 'jobTypes': ['카페'], 'availableDays': [], 'availableTimes': []}]
KAKAO_UA = 'Mozilla/5.0 (Linux; Android 13; SM-S911N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 KAKAOTALK 10.4.5'

def fn(route):
    cors = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type'}
    if route.request.method == 'OPTIONS': return route.fulfill(status=204, headers=cors)
    u = route.request.url
    body = {'accounts': W} if u.endswith('myAccount') else ({'jobs': []} if 'Jobs' in u else ({'applications': []} if 'applyJob' in u else {}))
    route.fulfill(status=200, body=json.dumps(body, ensure_ascii=False), content_type='application/json', headers=cors)

def ctx(b, pw, device, user=None, kakao=False):
    opts = dict(pw.devices[device]) if device else {'viewport': {'width': 1280, 'height': 800}}
    if kakao: opts['user_agent'] = KAKAO_UA
    c = b.new_context(**{**(opts), 'locale': 'ko-KR'})
    c.add_init_script(f"window.__user = {json.dumps(user)};")
    c.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    c.route('**/firebase-auth.js', lambda r: r.fulfill(body=AUTH, content_type='application/javascript'))
    c.route(FN + '**', fn)
    c.route(lambda u: not u.startswith(BASE) and not u.startswith(FN) and 'gstatic' not in u, lambda r: r.abort())
    return c

def common(pw):
    """기기와 무관한 점검: 웹앱 설정 파일, 아이콘, 크롬 '설치 가능' 판정, 오프라인 동작"""
    checks = []; ok = lambda n, v: checks.append((n, bool(v)))
    m = json.load(open(os.path.join(ROOT, 'manifest.json'), encoding='utf-8'))
    ok('웹앱 설정 필수 항목', all(m.get(k) for k in ('name', 'short_name', 'start_url', 'display', 'icons')) and m['display'] == 'standalone')
    sizes = {}
    for i in m['icons']:
        im = Image.open(os.path.join(ROOT, i['src'].lstrip('/'))); sizes[i['src']] = im.size
    ok('아이콘 크기 정확', all(f"{w}x{h}" in [i['sizes'] for i in m['icons'] if i['src'] == s] for s, (w, h) in sizes.items()) and any('maskable' in i.get('purpose', '') for i in m['icons']))
    a = Image.open(os.path.join(ROOT, 'icons/apple-touch-icon.png'))
    ok('아이폰 아이콘 180·모서리 채움', a.size == (180, 180) and a.mode == 'RGB')
    b = pw.chromium.launch(); c = ctx(b, pw, None, '+821033334444'); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller === null ? navigator.serviceWorker.ready.then(()=>true) : true", timeout=10000)
    pg.reload(); pg.wait_for_timeout(800)
    ok('서비스 워커 작동', pg.evaluate("!!navigator.serviceWorker.controller"))
    cdp = c.new_cdp_session(pg)
    inst = cdp.send('Page.getInstallabilityErrors')['installabilityErrors']
    ok('크롬 설치 가능 판정' + (f"({[e['errorId'] for e in inst]})" if inst else ''), not inst)
    man = cdp.send('Page.getAppManifest')
    ok('페이지에서 웹앱 설정 읽힘', man.get('url', '').endswith('/manifest.json') and not man.get('errors'))
    # 오프라인: 이미 본 화면은 저장본, 처음 보는 화면은 안내 페이지
    c.set_offline(True)
    pg.goto(BASE + '/app.html'); ok('오프라인에서 내 홈 열림', 'OJOb' in pg.title() and '인터넷에 연결' not in pg.content())
    pg.goto(BASE + '/terms.html'); ok('오프라인 안내 화면', '인터넷에 연결되어 있지 않아요' in pg.content())
    pg.screenshot(path=f'{OUT}/pwa-offline.png')
    c.set_offline(False)
    pg.goto(BASE + '/terms.html'); ok('다시 연결되면 정상', '이용약관' in pg.title())
    c.close(); b.close()
    allok = all(v for _, v in checks) and not errs
    print(f"{'✅' if allok else '❌'} {'공통':10} " + ' / '.join(f"{n}{'' if v else '❌'}" for n, v in checks) + (f" 오류={errs[:2]}" if errs else ''))
    return allok

def device(pw, label, dev, kakao=False):
    checks = []; ok = lambda n, v: checks.append((n, bool(v))); errs = []
    b = pw.chromium.launch(); c = ctx(b, pw, dev, None, kakao); pg = c.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(600)
    ios = dev and 'iPhone' in dev
    if kakao:
        ok('카톡: 다른 브라우저로 열기 안내', pg.locator('#pwa-banner').is_visible() and '다른 브라우저로 열기' in pg.inner_text('#pwa-banner'))
    elif ios:
        ok('아이폰: 홈 화면에 추가 안내', pg.locator('#pwa-banner').is_visible() and '홈 화면에 추가' in pg.inner_text('#pwa-banner'))
    else:
        ok('설치 요청 전엔 안내 없음', pg.locator('#pwa-banner').count() == 0)
        # 크롬이 설치 가능하다고 알려 주는 순간을 재현
        pg.evaluate("""() => { const e = new Event('beforeinstallprompt'); e.prompt = () => { window.__prompted = true; }; e.userChoice = Promise.resolve({outcome:'accepted'}); dispatchEvent(e); }""")
        pg.wait_for_timeout(200)
        ok('설치 버튼 표시', pg.locator('#pwa-go').is_visible())
        pg.click('#pwa-go'); pg.wait_for_timeout(200)
        ok('설치 버튼→설치 창', pg.evaluate('window.__prompted === true') and pg.locator('#pwa-banner').count() == 0)
        pg.reload(); pg.wait_for_timeout(400)
        pg.evaluate("""() => { const e = new Event('beforeinstallprompt'); e.prompt = () => {}; e.userChoice = Promise.resolve({}); dispatchEvent(e); }"""); pg.wait_for_timeout(200)
    pg.screenshot(path=f'{OUT}/pwa-{label}-banner.png')
    if pg.locator('#pwa-banner').count():
        # 안내가 로그인·내 홈 버튼을 가리지 않는지
        bb = pg.locator('#pwa-banner').bounding_box(); nb = pg.locator('#nav-out .join').bounding_box()
        ok('안내가 상단 버튼 안 가림', nb and bb and bb['y'] > nb['y'] + nb['height'])
        pg.click('#pwa-x'); pg.reload(); pg.wait_for_timeout(600)
        ok('닫으면 7일간 안 뜸', pg.locator('#pwa-banner').count() == 0)
    # 이미 앱으로 설치해서 연 경우엔 안내 없음
    c2 = ctx(b, pw, dev, '+821033334444', kakao)
    c2.add_init_script("Object.defineProperty(window, 'matchMedia', {value: q => ({matches: q.includes('standalone'), addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){}})});")
    p2 = c2.new_page(); p2.on('pageerror', lambda e: errs.append(str(e)))
    p2.goto(BASE + '/app.html?src=pwa'); p2.wait_for_timeout(800)
    ok('앱으로 열면 안내 없음', p2.locator('#pwa-banner').count() == 0)
    ok('앱 시작 화면=내 홈', '/app.html' in p2.url)
    p2.screenshot(path=f'{OUT}/pwa-{label}-app.png')
    c2.close(); c.close(); b.close()
    allok = all(v for _, v in checks) and not errs
    print(f"{'✅' if allok else '❌'} {label:10} " + ' / '.join(f"{n}{'' if v else '❌'}" for n, v in checks) + (f" 오류={errs[:2]}" if errs else ''))
    return allok

with sync_playwright() as pw:
    res = []
    try: res.append(common(pw))
    except Exception as e: print('❌ 공통 EXC', str(e).split('\n')[0]); res.append(False)
    for label, dev, k in [('PC', None, False), ('안드로이드', 'Pixel 7', False), ('아이폰', 'iPhone 14', False), ('카카오톡', 'Galaxy S9+', True)]:
        try: res.append(device(pw, label, dev, k))
        except Exception as e: print('❌', label, 'EXC', str(e).split('\n')[0]); res.append(False)
srv.terminate(); print('ALL PASS' if all(res) else 'SOME FAIL')
