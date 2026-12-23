import os, tempfile
IMG = OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
import json, sys, subprocess, time, datetime
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stubs import FIREBASE_APP, POSTCODE
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8766', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
BASE = 'http://localhost:8766'
FN = 'https://asia-northeast3-ojob-75ce8.cloudfunctions.net/'
AUTH = r"""
export function getAuth(){ return {}; }
export function onAuthStateChanged(a, cb){ setTimeout(() => cb(window.__user ? { phoneNumber: window.__user, getIdToken: async () => 'tok-' + window.__user } : null), 50); return () => {}; }
export async function signOut(){}
export class RecaptchaVerifier { constructor(){} render(){ return Promise.resolve(1); } clear(){} }
export async function signInWithPhoneNumber(){ return { confirm: async () => ({}) }; }
"""
TODAY = (datetime.datetime.now(datetime.UTC).replace(tzinfo=None) + datetime.timedelta(hours=9)).date().isoformat()
state = {'jobs': [], 'n': 0}
EMP = '+821011112222'
ACCOUNTS = {
  'tok-' + EMP: [{'id': 'e1', 'type': 'employer', 'name': '김사장', 'storeName': '친구네 카페', 'status': '가입완료', 'bizType': '카페', 'address': '서울 마포구 상암산로1길 52', 'addressDetail': '1층', 'bizVerified': True}],
  'tok-+821055556666': [{'id': 'e9', 'type': 'employer', 'name': '이겸업', 'storeName': '겸업 분식', 'status': '가입완료', 'bizType': '음식점', 'address': '겸업 분식', 'bizVerified': True},
                        {'id': 'w9', 'type': 'worker', 'name': '이겸업', 'status': '가입완료', 'regions': ['송파구'], 'jobTypes': ['카페'], 'availableDays': [], 'availableTimes': []}],
  'tok-+821033334444': [{'id': 'w1', 'type': 'worker', 'name': '박알바', 'status': '가입완료', 'regions': ['마포구'], 'jobTypes': ['카페'], 'availableDays': [], 'availableTimes': []}],
}
def minwage(d): return 10700 if d >= '2027-01-01' else 10320
def fn(route):
    req = route.request; url = req.url; tok = (req.headers.get('authorization') or '').replace('Bearer ', '')
    cors = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST'}
    J = lambda o, s=200: route.fulfill(status=s, body=json.dumps(o, ensure_ascii=False), content_type='application/json', headers=cors)
    if req.method == 'OPTIONS': return route.fulfill(status=204, headers=cors)
    if url.endswith('myAccount'): return J({'accounts': ACCOUNTS.get(tok, [])})
    if url.endswith('applyJob'):
        wtok = tok
        if req.method == 'GET':
            return J({'applications': [{'appId': a['id'], 'at': 1, 'job': next(j for j in state['jobs'] if j['id'] == a['jobId'])} for a in state['apps'] if a['w'] == wtok and a['status'] != '취소']})
        b = json.loads(req.post_data or '{}')
        if b['action'] == 'cancel':
            for a in state['apps']:
                if a['jobId'] == b['jobId'] and a['w'] == wtok: a['status'] = '취소'
            return J({'ok': True})
        state['apps'] = [a for a in state['apps'] if not (a['jobId'] == b['jobId'] and a['w'] == wtok)] + [{'id': 'a%d' % len(state['apps']), 'jobId': b['jobId'], 'w': wtok, 'status': '지원', 'message': b.get('message', '')}]
        return J({'ok': True})
    if url.endswith('deleteAccount'):
        b = json.loads(req.post_data or '{}')
        if b.get('confirm') != '탈퇴': return J({'error': '확인'}, 400)
        state['deleted'] = tok; return J({'ok': True})
    if url.endswith('updateProfile'):
        b = json.loads(req.post_data or '{}')
        for k in ('careers', 'photo', 'storePhotos', 'basic', 'store', 'marketingConsent'):
            if k in b: state[k] = b[k]
        return J({'ok': True, **{k: v for k, v in b.items() if k != 'as'}})
    if url.endswith('listJobs'):
        st = {'photos': (state.get('storePhotos') or [])[:3], 'intro': state.get('store', {}).get('intro', ''), 'bizType': '카페', 'addressGuide': '상암역 2번 출구 3분', 'addressDetail': '1층', 'verified': True}
        return J({'jobs': [{**j, 'store': st} for j in state['jobs'] if j['status'] == 'open' and j['date'] >= TODAY]})
    if url.endswith('employerJobs'):
        if tok not in ACCOUNTS: return J({'error': '로그인이 필요해요'}, 401)
        if req.method == 'GET':
            W = ACCOUNTS['tok-+821033334444'][0]
            out = []
            for j in state['jobs']:
                if j['owner'] != tok: continue
                apps = [{'appId': a['id'], 'name': W['name'], 'age': 26, 'photo': state.get('photo', ''), 'phone': '010-3333-4444', 'jobTypes': W['jobTypes'], 'availableDays': ['화'], 'availableTimes': ['저녁'], 'careers': state.get('careers', []), 'regions': (state.get('basic') or {}).get('regions', ['마포구']), 'intro': (state.get('basic') or {}).get('intro', ''), 'message': a.get('message', ''), 'at': 1797900000000} for a in state['apps'] if a['jobId'] == j['id'] and a['status'] != '취소']
                out.append({**j, 'applicants': apps})
            return J({'jobs': out[::-1]})
        b = json.loads(req.post_data or '{}')
        if b.get('action') == 'close':
            for j in state['jobs']:
                if j['id'] == b['id'] and j['owner'] == tok: j['status'] = 'closed'; return J({'ok': True})
            return J({'error': '없음'}, 404)
        acc = [a for a in ACCOUNTS[tok] if a['type'] == 'employer' and a.get('bizVerified')]
        if not acc: return J({'error': '사업자 확인이 끝난 사장님만 공고를 올릴 수 있어요'}, 403)
        if b['date'] < TODAY: return J({'error': '근무 날짜를 확인해 주세요'}, 400)
        if b['wage'] < minwage(b['date']): return J({'error': '최저임금'}, 400)
        state['n'] += 1
        j = {**b, 'id': 'j%d' % state['n'], 'owner': tok, 'status': 'open', 'storeName': acc[0]['storeName'], 'title': b['jobType'] + ' 단기 알바', 'lat': 37.5795, 'lng': 126.8890, 'createdAt': state['n']}
        state['jobs'].append(j); return J({'ok': True, 'id': j['id'], 'located': True})
    return J({}, 404)

def ctx_for(b, pw, device, user, geo=None):
    opts = dict(pw.devices[device]) if device else {'viewport': {'width': 1280, 'height': 800}}
    if geo: opts.update(geolocation=geo, permissions=['geolocation'])
    c = b.new_context(**{**(opts), 'locale': 'ko-KR'})
    c.add_init_script(f"window.__user = {json.dumps(user)};")
    c.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    c.route('**/firebase-auth.js', lambda r: r.fulfill(body=AUTH, content_type='application/javascript'))
    c.route(FN + '**', fn)
    c.route('**/postcode.v2.js', lambda r: r.fulfill(body=POSTCODE, content_type='application/javascript'))
    c.route(lambda u: not u.startswith(BASE) and not u.startswith(FN) and 'gstatic' not in u and 'postcode' not in u, lambda r: r.abort())
    return c

def run(pw, label, device):
    state['jobs'].clear(); state['apps'] = []; state.pop('deleted', None); [state.pop(k, None) for k in ('basic','store','marketingConsent')]; [state.pop(k, None) for k in ('careers','photo','storePhotos')]
    b = pw.chromium.launch(); errs = []; checks = []
    ok = lambda name, cond: checks.append((name, bool(cond)))
    # 1) 사장님 공고 올리기
    c = ctx_for(b, pw, device, EMP); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/post-job.html'); pg.wait_for_timeout(500)
    ok('로그인 안내창 안 뜸', not pg.locator('#gate-modal.show').count())
    pg.click('#type-etc')
    ok('기타 고르면 직접 입력 칸', pg.is_visible('#etc-type'))
    pg.fill('#etc-type', '아쿠아리움 안내데스크')
    pg.fill('#start-time', '18:00'); pg.fill('#end-time', '23:00')
    pg.locator('#form-1 .btn-main').click()
    pg.fill('#hourly-pay', '9000'); pg.locator('#hourly-pay').dispatch_event('input')
    pg.locator('#form-2 .btn-main').click()
    pg.fill('#desc', '음료 제조와 손님 응대')
    pg.locator('#task-wrap .tag-chip', has_text='손님 응대').click(); pg.locator('#task-wrap .tag-chip', has_text='청소·정리').click()
    pg.click('#sched-add'); pg.locator('#sched-rows .sched-row input[type=text]').first.fill('출근·인수인계')
    pg.click('#sched-add'); pg.locator('#sched-rows .sched-row input[type=time]').nth(1).fill('21:00'); pg.locator('#sched-rows .sched-row input[type=text]').nth(1).fill('마감 정리')
    ok('주소 자동 입력', pg.input_value('#addr') == '서울 마포구 상암산로1길 52 1층')
    ok('연락처 자동 입력', pg.input_value('#contact') == '010-1111-2222')
    pg.locator('#form-3 .btn-main').click()
    ok('최종 확인에 시급 표시', '9,000' in pg.inner_text('#confirm-list'))
    pg.click('#submit-btn'); pg.wait_for_timeout(300)
    ok('최저임금 미만 차단', '최저임금' in pg.inner_text('#submit-msg') and not state['jobs'])
    pg.locator('#form-4 .btn-sub').click(); pg.locator('#form-3 .btn-sub').click()
    pg.locator('.pay-preset', has_text='13,600').click()
    pg.locator('#form-2 .btn-main').click()
    pg.fill('#addr', '에스제이아쿠아'); pg.locator('#form-3 .btn-main').click()
    pg.click('#submit-btn'); pg.wait_for_timeout(300)
    ok('매장 이름만 쓰면 주소 안내', '도로명' in pg.inner_text('#submit-msg') and not state['jobs'])
    pg.locator('#form-4 .btn-sub').click()
    pg.click('#addr-find'); pg.click('#pc-pick'); pg.wait_for_timeout(200)
    ok('주소 찾기로 채움', pg.input_value('#addr').startswith('서울 마포구 상암산로1길 52'))
    pg.locator('#form-3 .btn-main').click()
    pg.click('#submit-btn'); pg.wait_for_selector('#success-modal.show', timeout=5000)
    ok('공고 저장됨', len(state['jobs']) == 1 and state['jobs'][0]['wage'] == 13600 and state['jobs'][0]['date'] == TODAY and state['jobs'][0]['contact'] == '010-1111-2222' and state['jobs'][0]['jobType'] == '아쿠아리움 안내데스크')
    ok('하는 일·하루 흐름 저장', state['jobs'][0].get('tasks') == ['손님 응대', '청소·정리'] and [x['w'] for x in state['jobs'][0].get('schedule', [])] == ['출근·인수인계', '마감 정리'] and state['jobs'][0]['schedule'][0]['t'] == '18:00')
    pg.screenshot(path=f'{OUT}/jobs-{label}-1posted.png')
    # 2) 사장님 내 공고
    pg.goto(BASE + '/app.html'); pg.wait_for_selector('#e-joblist .job', timeout=5000)
    pg.locator('.tab[data-p="e-store"]').click()
    pg.set_input_files('#e-photo-in', [IMG + '/big.jpg', IMG + '/shop.png']); pg.wait_for_timeout(1500)
    ok('매장 사진 2장 저장', len(state.get('storePhotos') or []) == 2 and pg.locator('#e-photos img').count() == 2)
    pg.locator('#e-photos button').first.click(); pg.wait_for_timeout(500)
    ok('매장 사진 지우기', len(state.get('storePhotos') or []) == 1)
    pg.locator('.tab[data-p="e-jobs"]').click()
    ok('내 공고 목록 1개', pg.locator('#e-joblist .job').count() == 1)
    pg.locator('#e-joblist .job').first.click(); pg.locator('#e-joblist button', has_text='지원자에게 보이는 모습').click(); pg.wait_for_timeout(300)
    ok('사장님 미리보기(사진·지도)', pg.locator('#e-joblist .pv .store .bg').count() == 1 and 'openstreetmap' in (pg.get_attribute('#e-joblist .pv iframe', 'src') or '') and '매장 사진과 소개' in pg.inner_text('#e-joblist .pv'))
    pg.screenshot(path=f'{OUT}/jobs-{label}-2mine.png'); c.close()
    # 3) 알바: 근처 공고 + 연락처
    c = ctx_for(b, pw, device, '+821033334444', geo={'latitude': 37.5665, 'longitude': 126.9780})  # 시청, 약 8km
    pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_selector('#job-list', timeout=5000)
    pg.click('#w-locbtn'); pg.wait_for_timeout(600)
    ok('5km 밖이면 안 보임', pg.locator('#job-list .job').count() == 0)
    pg.locator('#dist-chips .chip[data-km="10"]').click()
    ok('10km면 보임', pg.locator('#job-list .job').count() == 1)
    pg.locator('#date-chips .chip[data-d="tomorrow"]').click()
    ok('내일 필터면 안 보임', pg.locator('#job-list .job').count() == 0 and '내일' in pg.inner_text('#job-list'))
    pg.locator('#date-chips .chip[data-d="today"]').click()
    ok('오늘 필터면 보임', pg.locator('#job-list .job').count() == 1)
    pg.locator('#time-chips .chip[data-b="m"]').click()
    ok('오전 필터면 안 보임', pg.locator('#job-list .job').count() == 0)
    pg.locator('#time-chips .chip[data-b="e"]').click()
    ok('저녁 필터면 보임', pg.locator('#job-list .job').count() == 1)
    pg.locator('#date-chips .chip[data-d=""]').click(); pg.locator('#time-chips .chip[data-b=""]').click()
    pg.locator('#job-list .job').first.click()
    ok('매장 사진·지도·길찾기', pg.locator('#job-list .job.open .store .bg').count() == 1 and 'openstreetmap' in (pg.get_attribute('#job-list .job.open iframe', 'src') or '') and pg.locator('#job-list .job.open a[href*="map.kakao.com/link/to/"]').count() == 1 and '상암역 2번 출구' in pg.inner_text('#job-list .job.open .more'))
    ok('상세에 업무·하루 흐름', '청소·정리' in pg.inner_text('#job-list .job.open .more') and '마감 정리' in pg.inner_text('#job-list .job.open .jd-s'))
    ok('사장님으로도 가입 안내', pg.get_attribute('#role-switch', 'href') == 'signup.html?type=employer' and '사장님으로도' in pg.inner_text('#role-switch'))
    ok('상세·지원·전화 버튼', pg.locator('#job-list .job.open button', has_text='지원하기').count() == 1 and pg.locator('#job-list .job.open a[href="tel:01011112222"]').count() == 1 and '음료 제조' in pg.inner_text('#job-list .job.open .more'))
    pg.evaluate("document.getElementById('pwa-banner') && document.getElementById('pwa-banner').remove()"); pg.screenshot(path=f'{OUT}/jobs-{label}-3worker.png', full_page=True)
    pg.locator('.tab[data-p="w-profile"]').click()
    pg.set_input_files('#w-photo-in', IMG + '/big.jpg'); pg.wait_for_timeout(1200)
    ok('프로필 사진 저장', (state.get('photo') or '').startswith('data:image/jpeg') and 'url(' in pg.eval_on_selector('#w-photo', 'e => e.style.backgroundImage'))
    pg.locator('#career-edit-btn').click()
    pg.fill('#career-form .oc-in', '스타벅스 상암점')
    pg.locator('#career-form .oc-chip', has_text='카페').click()
    pg.select_option('#career-form [data-k=sy]', '2024'); pg.select_option('#career-form [data-k=sm]', '3')
    ok('상단 메뉴 화면 안에 들어감', pg.evaluate("(() => { const n = document.querySelector('nav'); return n.scrollWidth <= n.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; })()"))
    pg.click('#career-save'); pg.wait_for_timeout(300)
    ok('끝 날짜 없으면 안내', '끝난' in pg.inner_text('#career-form .oc-err'))
    pg.locator('#career-form .oc-now input').check()
    pg.fill('#career-form .oc-ta', '음료 제조, 마감')
    pg.click('#career-save'); pg.wait_for_selector('#career-view .oc-view', timeout=5000)
    ok('프로필 경력 저장·표시', state.get('careers') and state['careers'][0]['place'] == '스타벅스 상암점' and state['careers'][0]['current'] and '지금 일하는 중' in pg.inner_text('#career-view') and '1곳' in pg.inner_text('#w-kv'))
    pg.screenshot(path=f'{OUT}/jobs-{label}-4career.png', full_page=True)
    # 기본 정보 고치기
    pg.click('#w-basic-btn'); pg.fill('#eb-name', '박알바2'); pg.fill('#eb-regions', '마포구, 은평구'); pg.fill('#eb-intro', '카페 1년 경험, 주말 오전 가능해요')
    pg.locator('#w-basic .chips[data-name="days"] .chip', has_text='토').click(); pg.locator('#w-basic .chips[data-name="times"] .chip', has_text='오후').click()
    pg.locator('#w-basic .btn', has_text='저장하기').click(); pg.wait_for_timeout(400)
    ok('기본 정보 저장', state.get('basic', {}).get('name') == '박알바2' and state['basic']['regions'] == ['마포구', '은평구'] and '박알바2' in pg.inner_text('#w-kv') and state['basic'].get('intro') == '카페 1년 경험, 주말 오전 가능해요' and '주말 오전 가능' in pg.inner_text('#w-kv'))
    # 지원하기
    pg.locator('.tab[data-p="w-near"]').click()
    if not pg.locator('#job-list .job.open').count(): pg.locator('#job-list .job').first.click()
    pg.fill('#job-list .job.open .ap-msg textarea', '근처라 바로 출근 가능해요')
    pg.locator('#job-list .job.open button.call', has_text='지원하기').click(); pg.wait_for_timeout(600)
    ok('지원하기', len(state['apps']) == 1 and pg.locator('#job-list .job button', has_text='지원 완료').count() == 1)
    pg.locator('.tab[data-p="w-apply"]').click()
    ok('지원 현황에 표시', pg.locator('#w-applist .job').count() == 1)
    # 설정: 마케팅 토글
    pg.locator('.tab[data-p="w-alert"]').click(); pg.locator('#w-alert .sw').click(); pg.wait_for_timeout(400)
    ok('소식 받기 저장', state.get('marketingConsent') is True)
    c.close()
    # 사장님: 지원자 확인
    c = ctx_for(b, pw, device, EMP); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_selector('#e-joblist .job', timeout=5000)
    ok('내 공고에 지원자 수', '지원자 1명' in pg.inner_text('#e-joblist'))
    pg.locator('.tab[data-p="e-applicants"]').click()
    t = pg.inner_text('#e-applist')
    ok('지원자 프로필·경력·전화', '박알바' in t and '만 26세' in t and '스타벅스 상암점' in t and pg.locator('#e-applist a[href="tel:01033334444"]').count() == 1)
    ok('지원자 한마디·자기소개·관심 지역', '근처라 바로 출근 가능해요' in t and '주말 오전 가능해요' in t and '은평구' in t)
    pg.screenshot(path=f'{OUT}/jobs-{label}-5applicants.png', full_page=True)
    # 매장 정보 고치기
    pg.locator('.tab[data-p="e-store"]').click(); pg.click('#e-store-btn'); pg.fill('#es-name', '친구네 카페 2호점'); pg.fill('#es-intro', '상암동 작은 카페예요. 처음이어도 알려드려요.')
    pg.click('#es-addr'); pg.click('#pc-pick'); pg.wait_for_timeout(200)
    pg.locator('#e-storeform .btn', has_text='저장하기').click(); pg.wait_for_timeout(400)
    ok('매장 정보 저장', state.get('store', {}).get('storeName') == '친구네 카페 2호점' and state['store']['address'].startswith('서울 마포구 상암산로1길 52') and '2호점' in pg.inner_text('#e-kv') and state['store'].get('intro', '').startswith('상암동 작은 카페') and '처음이어도' in pg.inner_text('#e-kv'))
    c.close()
    # 알바: 지원 취소 → 탈퇴
    c = ctx_for(b, pw, device, '+821033334444'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('dialog', lambda d: d.accept())
    pg.goto(BASE + '/app.html'); pg.wait_for_timeout(800)
    pg.locator('.tab[data-p="w-apply"]').click(); pg.locator('#w-applist .job').first.click(); pg.locator('#w-applist .close').click(); pg.wait_for_timeout(500)
    ok('지원 취소', state['apps'][0]['status'] == '취소' and pg.locator('#w-applist .job').count() == 0)
    pg.locator('.tab[data-p="w-alert"]').click(); pg.locator('#w-alert .btn', has_text='회원 탈퇴').click()
    pg.fill('#wd-in', '탈퇴할래'); pg.click('#wd-go'); ok('탈퇴 확인 문구 틀리면 막힘', 'deleted' not in state)
    pg.fill('#wd-in', '탈퇴'); pg.click('#wd-go'); pg.wait_for_url('**/index.html', timeout=5000)
    ok('회원 탈퇴', state.get('deleted') == 'tok-+821033334444')
    c.close()
    # 4) 사장님 마감 → 알바 목록에서 빠짐
    c = ctx_for(b, pw, device, EMP); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_selector('#e-joblist .job', timeout=5000)
    pg.locator('#e-joblist .job').first.click(); pg.locator('#e-joblist .close').click(); pg.wait_for_timeout(500)
    ok('마감 처리', state['jobs'][0]['status'] == 'closed' and '마감' in pg.inner_text('#e-joblist'))
    c.close()
    # 5) 같은 번호로 사장님·알바 둘 다 가입: 오가기
    c = ctx_for(b, pw, device, '+821055556666'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + '/app.html'); pg.wait_for_selector('#role-switch:visible', timeout=5000)
    ok('매장 주소가 이름뿐이면 고치기 안내', pg.is_visible('#e-addr-warn') and '매장 주소 고치기' in pg.inner_text('#e-addr-warn'))
    ok('사장님 화면에서 알바로 보기', pg.is_visible('#employer') and pg.inner_text('#role-switch') == '알바로 보기')
    pg.click('#role-switch'); pg.wait_for_selector('#worker', state='visible', timeout=5000)
    ok('알바 화면으로 전환', pg.is_visible('#worker') and pg.inner_text('#role-switch') == '사장님으로 보기')
    c.close(); b.close()
    allok = all(v for _, v in checks) and not errs
    print(f"{'✅' if allok else '❌'} {label:10} " + ' / '.join(f"{n}{'' if v else '❌'}" for n, v in checks) + (f" 오류={errs[:2]}" if errs else ''))
    return allok

with sync_playwright() as pw:
    res = []
    for label, dev in [('카카오톡', 'Galaxy S9+')] if os.environ.get('ONLY_KT') else [('PC', None), ('안드로이드', 'Pixel 7'), ('아이폰', 'iPhone 14'), ('카카오톡', 'Galaxy S9+')]:
        try: res.append(run(pw, label, dev))
        except Exception as e: print('❌', label, 'EXC', str(e)[:900]); res.append(False)
srv.terminate(); print('ALL PASS' if all(res) else 'SOME FAIL')
