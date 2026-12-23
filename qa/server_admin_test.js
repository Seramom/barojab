// 서버 어드민 현황·방문 집계·탈퇴 집계를 가짜 DB로 확인 (firebase 없이 node로 실행)
const Module = require('module');
const path = require('path');
const store = {}; // { col: { id: data } }
const INC = Symbol('inc');
const now = Date.now();
const ts = ms => ({ toMillis: () => ms });
const kst = ms => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);
function setPath(obj, key, val) {
  const parts = key.split('.'); let o = obj;
  for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]] = o[parts[i]] || {};
  const k = parts[parts.length - 1];
  o[k] = val && val[INC] !== undefined ? (o[k] || 0) + val[INC] : val;
}
function merge(dst, src) { for (const [k, v] of Object.entries(src)) { if (v && typeof v === 'object' && v[INC] === undefined && !Array.isArray(v) && !v.toMillis) { dst[k] = dst[k] || {}; merge(dst[k], v); } else setPath(dst, k, v); } }
function docRef(col, id) {
  return { id, col, ref: null,
    async get() { const d = (store[col] || {})[id]; return { id, exists: !!d, data: () => d }; },
    async set(data, opt) { store[col] = store[col] || {}; if (opt && opt.merge && store[col][id]) merge(store[col][id], data); else { store[col][id] = {}; merge(store[col][id], data); } },
    async update(data) { if (!(store[col] || {})[id]) throw new Error('no doc'); for (const [k, v] of Object.entries(data)) setPath(store[col][id], k, v); },
    async delete() { if (store[col]) delete store[col][id]; } };
}
function query(col, filters = []) {
  const q = {
    where(f, op, v) { return query(col, [...filters, [f, v]]); }, limit() { return q; }, select() { return q; },
    async get() {
      const docs = Object.entries(store[col] || {}).filter(([, d]) => filters.every(([f, v]) => d[f] === v))
        .map(([id, d]) => { const r = docRef(col, id); return { id, exists: true, data: () => d, ref: r }; });
      return { docs, size: docs.length, forEach: fn => docs.forEach(fn) };
    } };
  return q;
}
const db = {
  collection: col => Object.assign(query(col), { doc: id => docRef(col, id) }),
  getAll: (...refs) => Promise.all(refs.map(r => r.get())),
  batch() { const ops = []; return { delete: r => ops.push(r), commit: () => Promise.all(ops.map(r => r.delete())) }; },
};
let currentUser = null;
const adminMock = {
  initializeApp() {}, firestore: Object.assign(() => db, { FieldValue: { increment: n => ({ [INC]: n }), serverTimestamp: () => ts(now) } }),
  auth: () => ({ verifyIdToken: async () => currentUser, deleteUser: async () => {} }),
};
const handlers = {};
const fnMock = { onRequest: (opt, h) => h || opt };
const origLoad = Module._load;
Module._load = function (req, parent, isMain) {
  if (req === 'firebase-admin') return adminMock;
  if (req === 'firebase-functions/v2/https') return fnMock;
  if (req === 'firebase-functions/params') return { defineSecret: () => ({ value: () => '' }) };
  return origLoad.apply(this, arguments);
};
const F = require(path.join(__dirname, '..', 'functions', 'index.js'));

function call(fn, { method = 'GET', body, token = 'x', origin = 'https://ojob.co.kr' } = {}) {
  return new Promise(resolve => {
    const req = { method, body, get: h => (h.toLowerCase() === 'origin' ? origin : h.toLowerCase() === 'authorization' ? 'Bearer ' + token : ''), headers: { authorization: 'Bearer ' + token } };
    const res = { _s: 200, set() { return res; }, status(s) { res._s = s; return res; }, json(j) { resolve({ status: res._s, json: j }); }, send(b) { resolve({ status: res._s, body: b }); }, end() { resolve({ status: res._s }); } };
    fn(req, res);
  });
}

(async () => {
  const checks = []; const ok = (n, c) => checks.push([n, !!c]);
  const day = 86400e3;
  store.workers = {
    w1: { status: '가입완료', name: '응우옌', regions: ['마포구'], phone: '010-1111-0001', createdAt: ts(now - 1000), registeredAt: new Date(now - 500).toISOString(), foreign: { on: true, status: 'student' } },
    w2: { status: '가입중', phone: '010-1111-0002', birthDate: '2000-01-01', createdAt: ts(now - 2000) },               // 2단계까지
    w3: { status: '가입중', phone: '010-1111-0003', createdAt: ts(now - 3 * day) },                                      // 1단계까지
    w4: { status: '가입중', type: 'worker', createdAt: ts(now - 3000) },                                                  // 예전 빈 기록
    w5: { status: '가입완료', phone: '010-1111-0005', createdAt: ts(now - 20 * day), registeredAt: new Date(now - 20 * day).toISOString() },
  };
  store.employers = { e1: { status: '가입완료', phone: '010-2222-0001', storeName: 'A', address: 'x', storePhotos: [], createdAt: ts(now - 1 * day), registeredAt: new Date(now - day).toISOString() } };
  store.schoolChecks = { w1: { domain: 'snu.ac.kr' } };
  store.jobs = { j1: { status: 'open', foreignOk: true, createdAt: ts(now - 100) }, j2: { status: 'closed', createdAt: ts(now - 5 * day) } };
  store.applications = { a1: { status: '지원', createdAt: ts(now - 100) }, a2: { status: '취소', createdAt: ts(now - 100) } };

  // 방문 집계
  for (const b of [{ p: 'index', u: 1 }, { p: 'index', u: 0 }, { p: 'signup', u: 0 }, { p: 'evil', u: 1 }])
    await call(F.track, { method: 'POST', body: JSON.stringify(b) });
  const sd = store.statsDaily[kst(now)];
  ok('방문: 페이지뷰 3·방문자 1·허용 안 된 페이지 무시', sd.views === 3 && sd.uniques === 1 && sd.visits.index === 2 && sd.visits.signup === 1 && !sd.visits.evil);
  ok('방문: 개인정보 없음', Object.keys(sd).every(k => ['views', 'uniques', 'visits'].includes(k)));

  // 관리자 아닌 사람
  process.env.ADMIN_PHONES = '010-9999-0000, 010-8888-0000';
  currentUser = { uid: 'u1', phone_number: '+821011110001' };
  let r = await call(F.adminStats);
  ok('관리자 아니면 403', r.status === 403);
  currentUser = null; r = await call(F.adminStats);
  ok('로그인 안 하면 401', r.status === 401);

  // 관리자
  currentUser = { uid: 'adm', phone_number: '+821088880000' };
  r = await call(F.adminStats);
  const d = r.json, t = d.days[d.days.length - 1];
  ok('관리자 200', r.status === 200 && d.days.length === 14);
  ok('전체 회원', d.total.workers === 2 && d.total.employers === 1 && d.total.foreignWorkers === 1 && d.total.inProgress === 2 && d.total.ghost === 1);
  ok('오늘 가입 완료·외국인', t.doneW === 1 && t.doneFx === 1);
  ok('오늘 가입 시작 (빈 기록 제외)', t.startW === 2);
  ok('오늘 방문', t.uniques === 1 && t.views === 3);
  ok('공고·지원 (취소 제외)', d.total.openJobs === 1 && d.total.jobs === 2 && d.total.apps === 1 && t.jobs === 1 && t.apps === 1);
  ok('가입 단계 (최근 7일)', JSON.stringify(d.funnel.workers) === JSON.stringify([0, 3, 2, 1, 1, 1, 1]));
  ok('비자 유형별', d.visa.student === 1 && d.visa.free === 0);
  ok('외국인 가능 공고', d.total.foreignJobs === 1);
  ok('오늘 가입자 목록', d.todayList.length === 1 && d.todayList[0].name === '응우옌' && d.todayList[0].region === '마포구' && d.todayList[0].school === true && !('id' in d.todayList[0]));
  ok('멈춘 사람 목록 (개인정보 없음)', d.stuck.length === 2 && d.stuck.every(s => Object.keys(s).sort().join() === 'at,step,type'));

  // 탈퇴 집계
  currentUser = { uid: 'u1', phone_number: '+821011110001' };
  r = await call(F.deleteAccount, { method: 'POST', body: { confirm: '탈퇴' } });
  ok('탈퇴 처리', r.status === 200 && !store.workers.w1);
  ok('탈퇴 수만 기록', store.statsDaily[kst(now)].withdrawWorker === 1);

  const all = checks.every(c => c[1]);
  console.log((all ? '✅' : '❌') + ' 서버 ' + checks.map(([n, v]) => n + (v ? '' : '❌')).join(' / '));
  console.log(all ? 'ALL PASS' : 'SOME FAIL');
})().catch(e => { console.log('❌ 서버 EXC', e.stack); console.log('SOME FAIL'); });
