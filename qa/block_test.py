import os, tempfile
IMG = OUT = os.environ.get('QA_OUT') or tempfile.mkdtemp()
# 막혀야 하는 것들: 빈 칸, 만 15세 미만, 필수 약관 미동의, 이미 가입한 번호
import sys, subprocess, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from stubs import *
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['python3','-m','http.server','8769','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
B='http://localhost:8769'; res=[]
def ctx(b, dev):
    c=b.new_context(**{**((dict(pw.devices[dev]) if dev else {})), 'locale': 'ko-KR'})
    c.route('**/firebase-app.js', lambda r: r.fulfill(body=FIREBASE_APP, content_type='application/javascript'))
    c.route('**/firebase-firestore.js', lambda r: r.fulfill(body=FIRESTORE, content_type='application/javascript'))
    c.route('https://cdn.portone.io/**', lambda r: r.fulfill(body=PORTONE.replace("const mobile = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent);","const mobile=false;"), content_type='application/javascript'))
    c.route('**/postcode.v2.js', lambda r: r.fulfill(body=POSTCODE, content_type='application/javascript'))
    c.route('**/phoneStatus', lambda r: r.fulfill(body=json.dumps({'exists': '9999' in (r.request.post_data or '')}), content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}))
    c.route('**/verifyBusiness', lambda r: r.fulfill(body=json.dumps({'valid':True,'vid':'v'}), content_type='application/json', headers={'Access-Control-Allow-Origin':'*'}))
    return c
def step(pg): return pg.evaluate("document.querySelector('.step.active').id")
def nxt(pg): pg.locator('.step.active .btn-next').click(); pg.wait_for_timeout(250)
def msg(pg): return pg.evaluate("(document.getElementById('save-error')||{}).textContent||''")
with sync_playwright() as pw:
  b=pw.chromium.launch()
  for label, dev in [('PC',None),('아이폰','iPhone 14')]:
    for kind, phone in [('worker','01011112222'),('employer','01011112222'),('worker','01099998888')]:
      c=ctx(b,dev); pg=c.new_page(); pg.goto(B+'/signup.html'); pg.evaluate('localStorage.clear()')
      pg.click('#type-'+kind); nxt(pg)
      pg.fill('#idv-name','김'); pg.locator('#phone-input').press_sequentially(phone); pg.click('#btn-idv'); pg.wait_for_selector('#btn-phone:not([disabled])'); nxt(pg)
      if '9999' in phone:
          ok = step(pg)=='step-1' and '이미' in pg.inner_text('#idv-status') and pg.locator('#idv-status a[href="login.html"]').count()==1
          res.append(ok); print('✅' if ok else '❌', label, '이미 가입한 번호 → 로그인 안내'); c.close(); continue
      if kind=='worker':
          pg.fill('#step-2-worker input[placeholder="실명 입력"]',''); nxt(pg); r1 = step(pg)=='step-2-worker' and '이름' in msg(pg)
          pg.fill('#step-2-worker input[placeholder="실명 입력"]','김'); nxt(pg); r2 = step(pg)=='step-2-worker' and '생년월일' in msg(pg)
          import datetime; y=datetime.date.today().year-14
          pg.select_option('#birth-y', str(y)); pg.select_option('#birth-m','1'); pg.select_option('#birth-d','1'); nxt(pg); r3 = step(pg)=='step-2-worker' and '15세' in msg(pg)
          pg.select_option('#birth-y', str(datetime.date.today().year-16)); r3b = '친권자' in pg.inner_text('#birth-hint')
          pg.select_option('#birth-y','2000'); nxt(pg)
          nxt(pg); r4 = step(pg)=='step-3-worker' and '지역' in msg(pg)
          pg.fill('#region-input','마포구'); nxt(pg); r5 = step(pg)=='step-3-worker' and '직종' in msg(pg)
          pg.locator('#job-wrap .tag-chip').first.click(); nxt(pg)
          nxt(pg); r6 = step(pg)=='step-4-worker' and '요일' in msg(pg)
          pg.locator('#step-4-worker .tag-chip').first.click(); nxt(pg); r7 = step(pg)=='step-4-worker' and '시간대' in msg(pg)
          pg.locator('#step-4-worker .time-chip').first.click(); nxt(pg)
          pg.locator('#step-5-worker .btn-back', has_text='건너뛰기').click(); pg.wait_for_timeout(300)
          nxt(pg); r8 = step(pg)=='step-6-worker' and '약관' in msg(pg)
          pg.locator('.step.active .term-item', has_text='마케팅').click(); nxt(pg); r9 = step(pg)=='step-6-worker'
          links = pg.eval_on_selector_all('#step-6-worker a.term-link','els=>els.map(e=>e.getAttribute("href"))')
          checks = dict(이름=r1, 생년월일=r2, 만15세미만=r3, 연소자안내=r3b, 지역=r4, 직종=r5, 요일=r6, 시간대=r7, 약관=r8, 선택약관만=r9, 약관링크=links==['terms.html','privacy.html','terms.html#marketing'])
      else:
          pg.locator('#biz-num').press_sequentially('1248100998'); pg.fill('#biz-owner','김'); pg.fill('#biz-open','2020-01-01'); pg.locator('.step.active .btn-idv').click(); pg.wait_for_selector('#btn-biz:not([disabled])'); nxt(pg)
          nxt(pg); r1 = step(pg)=='step-3-employer' and '매장명' in msg(pg)
          pg.fill('#step-3-employer input[placeholder="예: 강남 이탈리안 레스토랑"]','가게'); nxt(pg); r2 = step(pg)=='step-3-employer' and '업종' in msg(pg)
          pg.locator('.biz-chip').first.click(); nxt(pg)
          nxt(pg); r3 = step(pg)=='step-4-employer' and '주소' in msg(pg)
          pg.click('#addr-btn'); pg.click('#pc-pick'); nxt(pg); nxt(pg)
          pg.locator('.step.active .term-item', has_text='[필수] 서비스 이용약관').click(); pg.locator('.step.active .term-item', has_text='개인정보').click()
          nxt(pg); r4 = step(pg)=='step-6-employer' and '약관' in msg(pg)
          pg.locator('.step.active .term-item', has_text='사업자 서비스').click(); nxt(pg); r5 = step(pg)=='step-7'
          checks = dict(매장명=r1, 업종=r2, 주소=r3, 사업자약관=r4, 모두동의후완료=r5)
      ok = all(checks.values()); res.append(ok)
      print('✅' if ok else '❌', label, kind, ' '.join(f"{k}{'' if v else '❌'}" for k,v in checks.items()))
      c.close()
  b.close()
srv.terminate(); print('ALL PASS' if all(res) else 'SOME FAIL')
