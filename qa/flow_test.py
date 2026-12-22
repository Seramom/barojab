# 이전 QA 항목: 가입 0단계 버튼, 가입 후 로그인 이어주기, 모바일 상단 로그인 링크, 샘플 포트폴리오 주소, 인쇄 시 토스트, 우편번호 스크립트 주소
import os, re, threading, http.server, functools
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Q, directory=ROOT)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}'
STUB = 'export const initializeApp=()=>({});export const getAuth=()=>({});export const onAuthStateChanged=(a,f)=>{};export const signOut=async()=>{};export class RecaptchaVerifier{constructor(){}render(){return Promise.resolve(1)}clear(){}};export const signInWithPhoneNumber=async()=>({});export const signInWithCustomToken=async()=>({});export const getFirestore=()=>({});export const doc=()=>({});export const setDoc=async()=>{};export const updateDoc=async()=>{};export const serverTimestamp=()=>0;export const collection=()=>({});export const addDoc=async()=>({id:"x"});export const getDoc=async()=>({exists:()=>false});'
checks = []; ok = lambda n, c: checks.append((n, bool(c)))
src = {f: open(os.path.join(ROOT, f), encoding='utf-8').read() for f in ('signup.html', 'app.html', 'post-job.html')}
ok('우편번호 스크립트 kakaocdn', all('t1.kakaocdn.net/mapjsapi' in s and 'daumcdn' not in s for s in src.values()))
ok('샘플 포트폴리오 주소 파일', os.path.exists(os.path.join(ROOT, 'p', 'sample', 'index.html')))
with sync_playwright() as pw:
    b = pw.chromium.launch()
    c = b.new_context(**{**(pw.devices['iPhone 14']), 'locale': 'ko-KR'})
    c.route(lambda u: 'gstatic' in u, lambda r: r.fulfill(body=STUB, content_type='application/javascript'))
    c.route(lambda u: not u.startswith(BASE) and 'gstatic' not in u, lambda r: r.abort())
    pg = c.new_page()
    pg.goto(BASE + '/signup.html'); pg.wait_for_timeout(500)
    ok('가입 0단계: 고르기 전 다음 버튼 꺼짐', pg.is_disabled('#btn-type'))
    pg.click('#type-worker'); ok('가입 0단계: 고르면 켜짐', pg.is_enabled('#btn-type') and pg.inner_text('#btn-type') == '다음으로')
    for path in ('/index.html', '/signup.html'):
        pg.goto(BASE + path); pg.wait_for_timeout(400)
        ok(f'390px 상단 로그인 보임 {path}', pg.locator('nav a', has_text='로그인').first.is_visible())
    pg.goto(BASE + '/login.html?joined=1&next=app&phone=01049914802'); pg.wait_for_timeout(400)
    ok('가입 후 로그인: 번호 미리 채움·안내', pg.input_value('#phone') == '010-4991-4802' and '가입을 마쳤어요' in pg.inner_text('#card-title'))
    pg.goto(BASE + '/index.html'); pg.wait_for_timeout(400)
    ok('첫 화면 외국인 안내 한 줄(한·영)', pg.locator('.fx-line').is_visible() and '외국인·유학생도 가입할 수 있어요' in pg.inner_text('.fx-line') and 'Foreigners' in pg.inner_text('.fx-line') and pg.locator('.fx-line a[lang="en"]').count() == 1)
    pg.goto(BASE + '/signup.html?type=worker&fx=1'); pg.wait_for_timeout(500)
    ok('외국인 안내로 들어오면 체크됨', pg.evaluate("document.querySelector('#fx-signup .fx-toggle').checked"))
    pg.goto(BASE + '/p/ojob/'); pg.wait_for_url('**/portfolio.html', timeout=5000)
    ok('/p/ojob → 샘플 포트폴리오', pg.url.endswith('/portfolio.html'))
    pg.goto(BASE + '/p/sample/'); pg.wait_for_url('**/portfolio.html', timeout=5000)
    ok('/p/sample → 샘플 포트폴리오', pg.url.endswith('/portfolio.html'))
    pg.evaluate("showToast('테스트')"); pg.emulate_media(media='print')
    ok('인쇄할 때 토스트 안 찍힘', pg.evaluate("[...document.querySelectorAll('.toast')].every(t => getComputedStyle(t).display === 'none')"))
    b.close()
srv.shutdown()
allok = all(v for _, v in checks)
print(f"{'✅' if allok else '❌'} 공통      " + ' / '.join(f"{n}{'' if v else '❌'}" for n, v in checks))
print('ALL PASS' if allok else 'SOME FAIL')
