import os, tempfile
IMG = OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
import json, sys, subprocess, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stubs import *
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8765', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = 'http://localhost:8765'

def route(ctx):
    ctx.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    ctx.route('**/firebase-firestore.js', lambda r: r.fulfill(body=FIRESTORE, content_type='application/javascript'))
    ctx.route('https://cdn.portone.io/**', lambda r: r.fulfill(body=PORTONE, content_type='application/javascript'))
    ctx.route('**/verifyBusiness', lambda r: r.fulfill(body=json.dumps({'valid': True, 'status': '계속사업자', 'vid': 'v1'}), content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}))
    ctx.route('**/postcode.v2.js', lambda r: r.fulfill(body=POSTCODE, content_type='application/javascript'))
    ctx.route('**/phoneStatus', lambda r: r.fulfill(body=json.dumps({'exists': '9999' in (r.request.post_data or '')}), content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}))
    ctx.route(lambda u: not u.startswith(BASE) and 'portone' not in u and 'firebase' not in u and 'verifyBusiness' not in u and 'postcode' not in u and 'phoneStatus' not in u, lambda r: r.abort())

def next_btn(page):
    page.locator('.step.active .btn-next').click()
    page.wait_for_timeout(250)

def run(pw, label, device, kind, newtab=False):
    b = pw.chromium.launch()
    opts = dict(pw.devices[device]) if device else {'viewport': {'width': 1280, 'height': 800}}
    if newtab:
        opts['user_agent'] = opts['user_agent'] + ' KAKAOTALK 10.8.0'
    ctx = b.new_context(**{**(opts), 'locale': 'ko-KR'})
    route(ctx)
    errs = []
    page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE + '/signup.html')
    page.evaluate('localStorage.clear()')
    if newtab: page.add_init_script('window.__newTab = true')
    page.reload()
    page.click('#type-' + kind); next_btn(page)
    page.fill('#idv-name', '김친구')
    page.locator('#phone-input').press_sequentially('01049914802')
    page.click('#btn-idv')
    if device:
        if newtab:
            page.wait_for_function('window.__redirect')
            url = page.evaluate('window.__redirect')
            page.close()
            page = ctx.new_page(); page.on('pageerror', lambda e: errs.append(str(e)))
            page.goto(url)
        else:
            page.wait_for_url('**identityVerificationId**', timeout=5000)
        page.wait_for_timeout(900)
    page.wait_for_selector('#btn-phone:not([disabled])', timeout=5000)
    next_btn(page)
    if kind == 'worker':
        page.set_input_files('#photo-input', IMG + '/big.jpg')
        page.select_option('#birth-y', '2000'); page.select_option('#birth-m', '5'); page.select_option('#birth-d', '17')
        next_btn(page)
        page.fill('#region-input', '마포구'); page.keyboard.press('Enter')
        page.locator('#job-wrap .tag-chip', has_text='카페').click(); next_btn(page)
        page.locator('#step-4-worker .tag-chip', has_text='화').click(); page.locator('#step-4-worker .time-chip', has_text='저녁').click(); next_btn(page)
        page.locator('#career-form .oc-add').click()
        page.fill('#career-form .oc-in', '파리바게뜨 망원점')
        page.select_option('#career-form [data-k=sy]', '2023'); page.select_option('#career-form [data-k=sm]', '5')
        page.select_option('#career-form [data-k=ey]', '2024'); page.select_option('#career-form [data-k=em]', '2')
        next_btn(page)
    else:
        page.locator('#biz-num').press_sequentially('1248100998')
        page.fill('#biz-owner', '김친구'); page.fill('#biz-open', '2020-01-01')
        page.locator('.step.active .btn-idv').click()
        page.wait_for_selector('#btn-biz:not([disabled])', timeout=5000)
        next_btn(page)
        page.fill('#step-3-employer input[placeholder="예: 강남 이탈리안 레스토랑"]', '친구네 카페')
        page.locator('.biz-chip', has_text='카페').click(); page.locator('.emp-chip', has_text='3~5명').click()
        next_btn(page)
        page.click('#addr-btn'); page.click('#pc-pick'); page.wait_for_timeout(200)
        next_btn(page)
        page.set_input_files('#store-photo', [IMG + '/big.jpg', IMG + '/shop.png'])
        next_btn(page)
    page.locator('.step.active .term-all').click()
    next_btn(page)
    page.wait_for_timeout(500)
    done = page.locator('#step-7').is_visible()
    db = page.evaluate("JSON.parse(localStorage.getItem('__db')||'{}')")
    col = 'workers' if kind == 'worker' else 'employers'
    docs = list((db.get(col) or {}).values())
    ok = done and len(docs) == 1 and docs[0].get('phone') == '010-4991-4802' and docs[0].get('status') == '가입완료' and (kind != 'worker' or (len(docs[0].get('careers') or []) == 1 and docs[0]['careers'][0]['end'] == '2024-02')) and ((docs[0].get('photo') or '').startswith('data:image/jpeg') and len(docs[0]['photo']) < 200000 if kind == 'worker' else len(docs[0].get('storePhotos') or []) == 2 and all(len(x) < 180000 for x in docs[0]['storePhotos'])) and (docs[0].get('birthDate') == '2000-05-17' and docs[0].get('regions') == ['마포구'] and docs[0].get('jobTypes') == ['카페'] if kind == 'worker' else docs[0].get('address','').startswith('서울 마포구 상암산로1길 52') and docs[0].get('zonecode') == '03925' and docs[0].get('bizType') == '카페·베이커리' and docs[0].get('employeeCount') == '3~5명') and (kind == 'worker' or (docs[0].get('bizCheck') or {}).get('status') == 'nts_ok')
    page.screenshot(path=f'{OUT}/{label}-{kind}.png')
    print(f"{'✅' if ok else '❌'} {label:22} {kind:8} 사진={len(docs[0].get('photo') or '')//1000 if docs else 0}KB 매장사진={len(docs[0].get('storePhotos') or []) if docs else 0}장 완료화면={done} 문서수={len(docs)} phone={docs[0].get('phone') if docs else None} status={docs[0].get('status') if docs else None} 거부={page.evaluate('window.__denied||0')} 오류={errs[:2]}")
    b.close()
    return ok

with sync_playwright() as pw:
    res = []
    for label, dev, nt in [('PC 크롬', None, False), ('안드로이드(Pixel 7)', 'Pixel 7', False), ('아이폰(iPhone 14)', 'iPhone 14', False), ('카카오톡 인앱(새 탭)', 'Galaxy S9+', True)]:
        for kind in ['worker', 'employer']:
            try: res.append(run(pw, label, dev, kind, nt))
            except Exception as e: print('❌', label, kind, 'EXC', str(e).split('\n')[0]); res.append(False)
srv.terminate()
print('ALL PASS' if all(res) else 'SOME FAIL')
