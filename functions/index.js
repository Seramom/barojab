// 사장님 가입 시 국세청 사업자등록정보 진위확인
// 인증키는 코드에 넣지 않고 Secret Manager의 NTS_KEY로만 읽어요.
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");

admin.initializeApp();
const NTS_KEY = defineSecret("NTS_KEY");
const ALLOWED = ["https://ojob.co.kr", "https://www.ojob.co.kr"];


// 휴대폰 번호(+82...)로 가입 문서 찾기
async function findAccountsByPhone(e164) {
  const local = (e164 || "").startsWith("+82") ? "0" + e164.slice(3) : "";
  if (!/^01\d{8,9}$/.test(local)) return [];
  const dashed = local.length === 11
    ? `${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`
    : `${local.slice(0, 3)}-${local.slice(3, 6)}-${local.slice(6)}`;
  const db = admin.firestore();
  const out = [];
  for (const col of ["workers", "employers"]) {
    for (const p of [dashed, local]) {
      const snap = await db.collection(col).where("phone", "==", p).limit(5).get();
      snap.forEach((d) => { if (!out.some((a) => a.id === d.id)) out.push({ id: d.id, col, data: d.data() }); });
    }
  }
  return out;
}
function cors(req, res, methods, headers) {
  const origin = req.get("origin") || "";
  if (ALLOWED.includes(origin)) res.set("Access-Control-Allow-Origin", origin);
  res.set("Vary", "Origin");
  if (req.method === "OPTIONS") {
    res.set("Access-Control-Allow-Methods", methods);
    if (headers) res.set("Access-Control-Allow-Headers", headers);
    res.status(204).send("");
    return true;
  }
  return false;
}
async function authUser(req) {
  const m = (req.get("authorization") || "").match(/^Bearer (.+)$/);
  if (!m) return null;
  try { return await admin.auth().verifyIdToken(m[1]); } catch (e) { return null; }
}
function ageFrom(b) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b || ""); if (!m) return null;
  const t = new Date(Date.now() + 9 * 3600e3);
  let a = t.getUTCFullYear() - +m[1];
  if (t.getUTCMonth() + 1 < +m[2] || (t.getUTCMonth() + 1 === +m[2] && t.getUTCDate() < +m[3])) a--;
  return a;
}
// 외국인 알바 정보 정리 (화면의 foreign.js와 같은 규칙)
const FX_STATUS = ["free", "student", "trainee", "other"], FX_COURSE = ["assoc", "ba12", "ba34", "grad"], FX_KOREAN = ["high", "mid", "low"];
const FX_LANGS = ["영어", "중국어", "일본어", "베트남어", "러시아어", "몽골어", "우즈베크어", "기타"];
// 유학생(D-2)·어학연수생(D-4)이 일할 수 없는 업종
const FX_BANNED = { "배달": "배달 대행 라이더", "교육·튜터": "과외·학원 강사" };
function cleanForeign(f) {
  if (!f || typeof f !== "object" || !f.on) return { on: false };
  const o = { on: true, status: FX_STATUS.includes(f.status) ? f.status : "", korean: FX_KOREAN.includes(f.korean) ? f.korean : "",
    langs: Array.isArray(f.langs) ? f.langs.filter((l) => FX_LANGS.includes(l)).slice(0, 8) : [] };
  if (o.status === "student" || o.status === "trainee") {
    Object.assign(o, { course: o.status === "trainee" ? "trainee" : (FX_COURSE.includes(f.course) ? f.course : ""),
      topik: Math.max(0, Math.min(6, Math.round(Number(f.topik) || 0))), bonus: !!f.bonus,
      permit: f.permit === "yes" ? "yes" : "no", places: Math.max(0, Math.min(2, Math.round(Number(f.places) || 0))) });
  }
  return o;
}
const fxStudent = (f) => !!(f && f.on && (f.status === "student" || f.status === "trainee"));
// 유학생 학교 이메일 인증 결과는 schoolChecks/{알바 문서 id}에 서버만 써요 (이메일 주소는 저장하지 않고 학교 도메인만)
const SCHOOL_RE = /^[^@\s]+@([a-z0-9-]+\.)+ac\.kr$/i;
function schoolView(d) { return d && d.exists && d.data().domain ? { domain: d.data().domain } : null; }
// 사장님에게 보여줄 지원자 프로필 (지원한 경우에만)
function applicantView(id, v) {
  return { id, name: v.name || "", age: ageFrom(v.birthDate), photo: typeof v.photo === "string" ? v.photo : "",
    phone: v.phone || "", regions: v.regions || [], jobTypes: v.jobTypes || [],
    availableDays: v.availableDays || [], availableTimes: v.availableTimes || [], careers: Array.isArray(v.careers) ? v.careers : [],
    intro: v.intro || "", joinedAt: v.registeredAt || "", foreign: cleanForeign(v.foreign), school: null };
}
function todayKST() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
function minWage(date) { return date >= "2027-01-01" ? 10700 : 10320; }

exports.verifyBusiness = onRequest(
  { region: "asia-northeast3", secrets: [NTS_KEY], maxInstances: 5, timeoutSeconds: 15 },
  async (req, res) => {
    const origin = req.get("origin") || "";
    if (ALLOWED.includes(origin)) res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
    if (req.method === "OPTIONS") {
      res.set("Access-Control-Allow-Methods", "POST");
      res.set("Access-Control-Allow-Headers", "Content-Type");
      return res.status(204).send("");
    }
    if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

    const b_no = String(req.body?.b_no || "").replace(/\D/g, "");
    const start_dt = String(req.body?.start_dt || "").replace(/\D/g, "");
    const p_nm = String(req.body?.p_nm || "").trim().slice(0, 50);
    if (b_no.length !== 10 || start_dt.length !== 8 || !p_nm) {
      return res.status(400).json({ valid: false, error: "입력값 확인 필요" });
    }

    try {
      const url = "https://api.odcloud.kr/api/nts-businessman/v1/validate?serviceKey="
        + encodeURIComponent(NTS_KEY.value()) + "&returnType=JSON";
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ businesses: [{ b_no, start_dt, p_nm }] }),
      });
      const j = await r.json();
      const d = (j.data && j.data[0]) || {};
      const valid = d.valid === "01";
      const status = (d.status && d.status.b_stt) || "";
      const closed = valid && /폐업|휴업/.test(status);

      // 결과는 서버(관리자 권한)만 기록해요. 고객 화면에서는 이 기록을 위조할 수 없어요.
      const ref = await admin.firestore().collection("bizVerifications").add({
        b_no, valid, status, closed,
        checkedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return res.json({ valid: valid && !closed, status, closed, vid: ref.id });
    } catch (e) {
      console.error("NTS verify failed", e);
      return res.status(502).json({ valid: false, error: "국세청 확인 일시 오류" });
    }
  }
);

// 로그인한 휴대폰 번호로 가입 기록(알바생·사장님)을 찾아 돌려줘요.
// 가입 기록은 화면에서 직접 읽을 수 없게 막혀 있어서, 서버가 로그인 토큰을 확인한 뒤 본인 것만 보여줘요.
exports.myAccount = onRequest(
  { region: "asia-northeast3", maxInstances: 5, timeoutSeconds: 15 },
  async (req, res) => {
    const origin = req.get("origin") || "";
    if (ALLOWED.includes(origin)) res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
    if (req.method === "OPTIONS") {
      res.set("Access-Control-Allow-Methods", "GET");
      res.set("Access-Control-Allow-Headers", "Authorization");
      return res.status(204).send("");
    }
    const m = (req.get("authorization") || "").match(/^Bearer (.+)$/);
    if (!m) return res.status(401).json({ error: "로그인이 필요해요" });
    let token;
    try { token = await admin.auth().verifyIdToken(m[1]); }
    catch (e) { return res.status(401).json({ error: "로그인이 만료됐어요" }); }
    const e164 = token.phone_number || "";
    const local = e164.startsWith("+82") ? "0" + e164.slice(3) : "";
    if (!/^01\d{8,9}$/.test(local)) return res.json({ accounts: [] });
    const dashed = local.length === 11
      ? `${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`
      : `${local.slice(0, 3)}-${local.slice(3, 6)}-${local.slice(6)}`;

    const db = admin.firestore();
    const accounts = [];
    for (const col of ["workers", "employers"]) {
      for (const p of [dashed, local]) {
        const snap = await db.collection(col).where("phone", "==", p).limit(5).get();
        snap.forEach((d) => {
          const v = d.data();
          if (accounts.some((a) => a.id === d.id)) return;
          accounts.push({
            id: d.id,
            type: col === "workers" ? "worker" : "employer",
            name: v.name || "",
            storeName: v.storeName || "",
            status: v.status || "",
            registeredAt: v.registeredAt || "",
            regions: v.regions || [], jobTypes: v.jobTypes || [],
            availableDays: v.availableDays || [], availableTimes: v.availableTimes || [],
            careerMethod: v.careerMethod || "",
            careers: Array.isArray(v.careers) ? v.careers : [], intro: v.intro || "",
            photo: typeof v.photo === "string" ? v.photo : "",
            storePhotos: Array.isArray(v.storePhotos) ? v.storePhotos : [],
            birthDate: v.birthDate || "", age: ageFrom(v.birthDate),
            addressGuide: v.addressGuide || "", employeeCount: v.employeeCount || "", zonecode: v.zonecode || "", intro: v.intro || "",
            marketingConsent: !!v.marketingConsent,
            foreign: cleanForeign(v.foreign),
            bizType: v.bizType || "", address: v.address || "", addressDetail: v.addressDetail || "",
            bizVerified: !!(v.bizCheck && v.bizCheck.status === "nts_ok"),
          });
        });
      }
    }
    const wk = accounts.filter((a) => a.type === "worker");
    if (wk.length) (await db.getAll(...wk.map((a) => db.collection("schoolChecks").doc(a.id)))).forEach((d, i) => { wk[i].school = schoolView(d); });
    accounts.sort((a, b) => (a.status === "가입완료" ? -1 : 1) - (b.status === "가입완료" ? -1 : 1));
    return res.json({ accounts });
  }
);

// 공개된 단기 알바 공고 목록 (누구나 조회). 오늘 이후 근무만 보여줘요.
exports.listJobs = onRequest(
  { region: "asia-northeast3", maxInstances: 5, timeoutSeconds: 15 },
  async (req, res) => {
    if (cors(req, res, "GET")) return;
    try {
      const today = todayKST();
      const snap = await admin.firestore().collection("jobs").where("status", "==", "open").limit(300).get();
      const live = snap.docs.filter((d) => !d.data().date || d.data().date >= today);
      const jobs = live.map((d) => publicJob(d.id, d.data()));
      // 지원자가 매장을 알 수 있게: 매장 사진(최대 3장)·소개·업종·찾아오는 방법
      const eids = [...new Set(live.map((d) => d.data().employerId).filter(Boolean))];
      const edocs = eids.length ? await admin.firestore().getAll(...eids.map((e) => admin.firestore().collection("employers").doc(e))) : [];
      const stores = Object.fromEntries(edocs.filter((d) => d.exists).map((d) => [d.id, publicStore(d.data())]));
      live.forEach((d, i) => { const st = stores[d.data().employerId]; if (st) jobs[i].store = st; });
      res.set("Cache-Control", "public, max-age=30");
      return res.json({ jobs });
    } catch (e) {
      console.error("listJobs failed", e);
      return res.status(500).json({ jobs: [] });
    }
  }
);

function publicJob(id, v) {
  return {
    id, title: v.title || "", storeName: v.storeName || "", jobType: v.jobType || "", tasks: v.tasks || [], schedule: v.schedule || [],
    wage: v.wage || 0, date: v.date || "", start: v.start || "", end: v.end || "",
    headcount: v.headcount || "", description: v.description || "", dress: v.dress || "",
    skills: v.skills || [], perks: v.perks || "", transport: v.transport || "",
    address: v.address || "", contact: v.contact || "", status: v.status || "",
    foreignOk: !!v.foreignOk, langs: Array.isArray(v.langs) ? v.langs : [],
    lat: typeof v.lat === "number" ? v.lat : null, lng: typeof v.lng === "number" ? v.lng : null,
    createdAt: v.createdAt && v.createdAt.toMillis ? v.createdAt.toMillis() : 0,
  };
}

function publicStore(v) {
  const photos = Array.isArray(v.storePhotos) ? v.storePhotos.filter((p) => typeof p === "string").slice(0, 3) : [];
  return { photos, intro: v.intro || "", bizType: v.bizType || "", addressGuide: v.addressGuide || "",
    addressDetail: v.addressDetail || "", verified: !!(v.bizCheck && v.bizCheck.status === "nts_ok") };
}

async function geocode(address) {
  try {
    const key = GEO_KEY.value();
    if (!key || !address) return null;
    const url = "https://maps.googleapis.com/maps/api/geocode/json?language=ko&region=kr&address="
      + encodeURIComponent(address) + "&key=" + encodeURIComponent(key);
    const j = await (await fetch(url)).json();
    const loc = j.results && j.results[0] && j.results[0].geometry && j.results[0].geometry.location;
    return loc ? { lat: loc.lat, lng: loc.lng } : null;
  } catch (e) { console.error("geocode failed", e); return null; }
}

const GEO_KEY = defineSecret("GEO_KEY");
const clip = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

// 사장님 공고: GET = 내 공고 목록, POST {action:"create"|"close"}
exports.employerJobs = onRequest(
  { region: "asia-northeast3", secrets: [GEO_KEY], maxInstances: 5, timeoutSeconds: 20 },
  async (req, res) => {
    if (cors(req, res, "GET, POST", "Authorization, Content-Type")) return;
    const user = await authUser(req);
    if (!user) return res.status(401).json({ error: "로그인이 필요해요" });
    const db = admin.firestore();

    if (req.method === "GET") {
      const snap = await db.collection("jobs").where("ownerUid", "==", user.uid).limit(100).get();
      const jobs = snap.docs.map((d) => publicJob(d.id, d.data())).sort((a, b) => b.createdAt - a.createdAt);
      const apps = await db.collection("applications").where("ownerUid", "==", user.uid).limit(500).get();
      const live = apps.docs.filter((d) => d.data().status !== "취소");
      const wids = [...new Set(live.map((d) => d.data().workerId))];
      const wdocs = wids.length ? await db.getAll(...wids.map((w) => db.collection("workers").doc(w))) : [];
      const wmap = Object.fromEntries(wdocs.filter((d) => d.exists).map((d) => [d.id, applicantView(d.id, d.data())]));
      const sdocs = Object.keys(wmap).length ? await db.getAll(...Object.keys(wmap).map((w) => db.collection("schoolChecks").doc(w))) : [];
      sdocs.forEach((d) => { if (wmap[d.id]) wmap[d.id].school = schoolView(d); });
      jobs.forEach((j) => {
        j.applicants = live.filter((d) => d.data().jobId === j.id && wmap[d.data().workerId])
          .map((d) => ({ appId: d.id, at: d.data().createdAt && d.data().createdAt.toMillis ? d.data().createdAt.toMillis() : 0, message: d.data().message || "", ...wmap[d.data().workerId] }))
          .sort((a, b) => b.at - a.at);
      });
      return res.json({ jobs });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "지원하지 않는 요청이에요" });

    const body = req.body || {};
    if (body.action === "close") {
      const ref = db.collection("jobs").doc(clip(body.id, 64));
      const doc = await ref.get();
      if (!doc.exists || doc.data().ownerUid !== user.uid) return res.status(404).json({ error: "공고를 찾을 수 없어요" });
      await ref.update({ status: "closed", closedAt: admin.firestore.FieldValue.serverTimestamp() });
      return res.json({ ok: true });
    }

    // create
    const accounts = (await findAccountsByPhone(user.phone_number)).filter((a) => a.col === "employers");
    const emp = accounts.find((a) => a.data.bizCheck && a.data.bizCheck.status === "nts_ok") || accounts[0];
    if (!emp) return res.status(403).json({ error: "사장님으로 가입한 뒤 공고를 올릴 수 있어요" });
    if (!(emp.data.bizCheck && emp.data.bizCheck.status === "nts_ok")) {
      return res.status(403).json({ error: "사업자 확인이 끝난 사장님만 공고를 올릴 수 있어요" });
    }
    const date = clip(body.date, 10), start = clip(body.start, 5), end = clip(body.end, 5);
    const wage = Math.round(Number(body.wage) || 0);
    const address = clip(body.address, 120);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayKST()) return res.status(400).json({ error: "근무 날짜를 확인해 주세요" });
    if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end) || start === end) return res.status(400).json({ error: "근무 시간을 확인해 주세요" });
    if (wage < minWage(date)) return res.status(400).json({ error: `시급은 최저임금 ${minWage(date).toLocaleString()}원 이상이어야 해요` });
    if (!address) return res.status(400).json({ error: "매장 위치를 입력해 주세요" });
    if (!clip(body.description, 10)) return res.status(400).json({ error: "주요 업무를 입력해 주세요" });

    // 매장 이름만 적는 경우가 있어서, 주소처럼 보이지 않으면 사장님이 등록한 매장 주소를 써요
    const storeAddr = clip([emp.data.address, emp.data.addressDetail].filter(Boolean).join(" "), 120);
    const looksAddr = (x) => /(로|길)\s*\d|(동|읍|면|리|가)\s+\d|\d+\s*번(지|길)/.test(x);
    let pos = looksAddr(address) ? await geocode(address) : null;
    let finalAddress = address;
    if (!pos && emp.data.address) { pos = await geocode(emp.data.address); if (pos || !looksAddr(address)) finalAddress = storeAddr; }
    const jobType = clip(body.jobType, 30);
    const ref = await db.collection("jobs").add({
      status: "open", ownerUid: user.uid, employerId: emp.id,
      storeName: clip(emp.data.storeName, 60), bizType: clip(emp.data.bizType, 30),
      title: clip(body.title, 60) || `${jobType} 단기 알바`, jobType,
      date, start, end, wage, headcount: clip(body.headcount, 10),
      dress: clip(body.dress, 120), skills: Array.isArray(body.skills) ? body.skills.slice(0, 10).map((x) => clip(x, 20)) : [],
      tasks: (Array.isArray(body.tasks) ? body.tasks : []).slice(0, 8).map((x) => clip(x, 20)).filter(Boolean),
      schedule: (Array.isArray(body.schedule) ? body.schedule : []).slice(0, 8).map((x) => ({ t: clip(x && x.t, 5), w: clip(x && x.w, 40) })).filter((x) => /^\d{2}:\d{2}$/.test(x.t) && x.w),
      description: clip(body.description, 1000), address: finalAddress, transport: clip(body.transport, 20), perks: clip(body.perks, 300),
      contact: clip(body.contact, 20) || clip(emp.data.phone, 20),
      foreignOk: !!body.foreignOk, langs: (Array.isArray(body.langs) ? body.langs : []).filter((l) => FX_LANGS.includes(l)).slice(0, 7),
      lat: pos ? pos.lat : null, lng: pos ? pos.lng : null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return res.json({ ok: true, id: ref.id, located: !!pos });
  }
);

// 가입을 마친 뒤 내 프로필 고치기: 경력·프로필 사진(알바), 매장 사진(사장님). 본인 휴대폰으로 로그인한 경우만.
const okPhoto = (p, max) => typeof p === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p) && p.length <= max;
exports.updateProfile = onRequest(
  { region: "asia-northeast3", maxInstances: 5, timeoutSeconds: 15 },
  async (req, res) => {
    if (cors(req, res, "POST", "Authorization, Content-Type")) return;
    if (req.method !== "POST") return res.status(405).json({ error: "지원하지 않는 요청이에요" });
    const user = await authUser(req);
    if (!user) return res.status(401).json({ error: "로그인이 필요해요" });
    const body = req.body || {};
    const upd = {}, col = body.as === "employer" ? "employers" : "workers";

    // 유학생 학교 이메일 인증: Firebase가 보낸 메일 링크를 눌러 확인된 주소가 .ac.kr이면 학교 도메인만 기록
    if (body.schoolCheck === true) {
      const email = String(user.email || "").toLowerCase();
      if (!email || !user.email_verified) return res.status(400).json({ error: "메일함에서 인증 링크를 먼저 눌러 주세요" });
      const m = SCHOOL_RE.exec(email); if (!m) return res.status(400).json({ error: "학교 이메일(.ac.kr)만 인증할 수 있어요" });
      const domain = email.split("@")[1];
      const ws = (await findAccountsByPhone(user.phone_number)).filter((a) => a.col === "workers");
      if (!ws.length) return res.status(404).json({ error: "가입한 기록이 없어요" });
      const db0 = admin.firestore();
      await Promise.all(ws.map((a) => db0.collection("schoolChecks").doc(a.id).set({ domain, uid: user.uid, at: admin.firestore.FieldValue.serverTimestamp() })));
      return res.json({ ok: true, school: { domain } });
    }

    if (col === "workers" && "careers" in body) {
      const list = body.careers;
      if (!Array.isArray(list) || list.length > 20) return res.status(400).json({ error: "경력은 20개까지 적을 수 있어요" });
      const ymRe = /^(19[7-9]\d|20\d{2})-(0[1-9]|1[0-2])$/;
      upd.careers = [];
      for (const c of list) {
        const item = { place: clip(c.place, 40), role: clip(c.role, 20), start: clip(c.start, 7),
          end: c.current ? "" : clip(c.end, 7), current: !!c.current, desc: clip(c.desc, 300) };
        if (!item.place || !ymRe.test(item.start) || (!item.current && (!ymRe.test(item.end) || item.end < item.start))) {
          return res.status(400).json({ error: "경력 내용을 다시 확인해 주세요" });
        }
        upd.careers.push(item);
      }
      upd.careerMethod = upd.careers.length ? "직접 입력" : "없음";
    }
    if (col === "workers" && "photo" in body) {
      if (body.photo !== "" && !okPhoto(body.photo, 200000)) return res.status(400).json({ error: "사진을 다시 골라 주세요" });
      upd.photo = body.photo;
    }
    if (col === "employers" && "storePhotos" in body) {
      const ps = body.storePhotos;
      if (!Array.isArray(ps) || ps.length > 5 || !ps.every((p) => okPhoto(p, 180000))) return res.status(400).json({ error: "매장 사진을 다시 골라 주세요" });
      upd.storePhotos = ps;
    }
    const strList = (a, max, each) => Array.isArray(a) ? a.slice(0, max).map((x) => clip(x, each)).filter(Boolean) : null;
    if (col === "workers" && body.basic) {
      const b = body.basic;
      const name = clip(b.name, 40), regions = strList(b.regions, 5, 20), jobTypes = strList(b.jobTypes, 10, 20);
      const days = strList(b.availableDays, 7, 2), times = strList(b.availableTimes, 6, 10);
      if (!name || !regions || !regions.length || !jobTypes || !jobTypes.length || !days || !days.length || !times || !times.length) {
        return res.status(400).json({ error: "이름·희망 지역·직종·요일·시간대를 모두 채워 주세요" });
      }
      Object.assign(upd, { name, regions, jobTypes, availableDays: days, availableTimes: times, intro: clip(b.intro, 200) });
      if ("foreign" in b) upd.foreign = cleanForeign(b.foreign);
    }
    if (col === "employers" && body.store) {
      const b = body.store;
      const storeName = clip(b.storeName, 40), bizType = clip(b.bizType, 20), address = clip(b.address, 120);
      if (!storeName || !bizType || !address) return res.status(400).json({ error: "매장명·업종·주소를 모두 채워 주세요" });
      Object.assign(upd, { storeName, bizType, address, zonecode: clip(b.zonecode, 10), addressDetail: clip(b.addressDetail, 40),
        addressGuide: clip(b.addressGuide, 60), employeeCount: clip(b.employeeCount, 10), intro: clip(b.intro, 300) });
    }
    if ("marketingConsent" in body) upd.marketingConsent = !!body.marketingConsent;
    if (!Object.keys(upd).length) return res.status(400).json({ error: "바꿀 내용이 없어요" });

    const mine = (await findAccountsByPhone(user.phone_number)).filter((a) => a.col === col);
    if (!mine.length) return res.status(404).json({ error: "가입한 기록이 없어요" });
    const db = admin.firestore();
    upd.lastUpdated = admin.firestore.FieldValue.serverTimestamp();
    await Promise.all(mine.map((a) => db.collection(col).doc(a.id).update(upd)));
    delete upd.lastUpdated;
    return res.json({ ok: true, ...upd });
  }
);

// 알바 지원: GET = 내 지원 목록, POST {action:"apply"|"cancel", jobId}
exports.applyJob = onRequest(
  { region: "asia-northeast3", maxInstances: 5, timeoutSeconds: 15 },
  async (req, res) => {
    if (cors(req, res, "GET, POST", "Authorization, Content-Type")) return;
    const user = await authUser(req);
    if (!user) return res.status(401).json({ error: "로그인이 필요해요" });
    const db = admin.firestore();
    const workers = (await findAccountsByPhone(user.phone_number)).filter((a) => a.col === "workers");
    const me = workers.find((a) => a.data.status === "가입완료") || workers[0];
    if (!me) return res.status(403).json({ error: "알바로 가입한 뒤 지원할 수 있어요" });

    if (req.method === "GET") {
      const snap = await db.collection("applications").where("workerUid", "==", user.uid).limit(200).get();
      const apps = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((a) => a.status !== "취소");
      const jdocs = apps.length ? await db.getAll(...apps.map((a) => db.collection("jobs").doc(a.jobId))) : [];
      const jm = Object.fromEntries(jdocs.filter((d) => d.exists).map((d) => [d.id, publicJob(d.id, d.data())]));
      const list = apps.filter((a) => jm[a.jobId]).map((a) => ({ appId: a.id, at: a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0, job: jm[a.jobId] }))
        .sort((a, b) => b.at - a.at);
      return res.json({ applications: list });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "지원하지 않는 요청이에요" });
    const body = req.body || {};
    const jobId = clip(body.jobId, 64);
    const appRef = db.collection("applications").doc(`${jobId}_${user.uid}`);
    if (body.action === "cancel") {
      const a = await appRef.get();
      if (!a.exists) return res.status(404).json({ error: "지원 기록이 없어요" });
      await appRef.update({ status: "취소", canceledAt: admin.firestore.FieldValue.serverTimestamp() });
      return res.json({ ok: true });
    }
    if (me.data.status !== "가입완료") return res.status(403).json({ error: "회원가입을 끝낸 뒤 지원할 수 있어요" });
    const job = await db.collection("jobs").doc(jobId).get();
    if (!job.exists || job.data().status !== "open" || job.data().date < todayKST()) return res.status(400).json({ error: "모집이 끝난 공고예요" });
    const age = ageFrom(me.data.birthDate);
    if (age !== null && age < 18 && (job.data().end > "22:00" || job.data().end < job.data().start || job.data().start < "06:00")) {
      return res.status(400).json({ error: "만 18세 미만은 밤 10시~오전 6시 근무 공고에 지원할 수 없어요" });
    }
    const jt = String(job.data().jobType || "").replace(/^[^가-힣A-Za-z0-9]+/, "").trim();
    if (fxStudent(me.data.foreign) && FX_BANNED[jt]) {
      return res.status(400).json({ error: `유학생·어학연수생은 ${FX_BANNED[jt]} 일을 할 수 없어요. / Students (D-2, D-4) cannot do this work.` });
    }
    const prev = await appRef.get();
    if (prev.exists && prev.data().status !== "취소") return res.json({ ok: true, already: true });
    await appRef.set({ jobId, ownerUid: job.data().ownerUid, workerId: me.id, workerUid: user.uid, status: "지원", message: clip(body.message, 200),
      createdAt: admin.firestore.FieldValue.serverTimestamp() });
    return res.json({ ok: true });
  }
);

// 같은 번호로 이미 가입했는지 (회원가입 1단계에서 확인)
exports.phoneStatus = onRequest(
  { region: "asia-northeast3", maxInstances: 3, timeoutSeconds: 10 },
  async (req, res) => {
    if (cors(req, res, "POST", "Content-Type")) return;
    const digits = String((req.body && req.body.phone) || "").replace(/\D/g, "");
    if (!/^01\d{8,9}$/.test(digits)) return res.status(400).json({ error: "번호를 확인해 주세요" });
    const found = (await findAccountsByPhone("+82" + digits.slice(1))).filter((a) => a.data.status === "가입완료");
    const type = req.body && req.body.type === "employer" ? "employers" : "workers";
    return res.json({ exists: found.some((a) => a.col === type) });
  }
);

// 회원 탈퇴: 이 번호의 가입 정보·공고·지원 기록과 로그인 계정을 지워요
exports.deleteAccount = onRequest(
  { region: "asia-northeast3", maxInstances: 3, timeoutSeconds: 30 },
  async (req, res) => {
    if (cors(req, res, "POST", "Authorization, Content-Type")) return;
    if (req.method !== "POST") return res.status(405).json({ error: "지원하지 않는 요청이에요" });
    const user = await authUser(req);
    if (!user) return res.status(401).json({ error: "로그인이 필요해요" });
    if (!req.body || req.body.confirm !== "탈퇴") return res.status(400).json({ error: "확인 문구를 입력해 주세요" });
    const db = admin.firestore();
    const mineAll = await findAccountsByPhone(user.phone_number);
    const refs = mineAll.map((a) => db.collection(a.col).doc(a.id));
    mineAll.filter((a) => a.col === "workers").forEach((a) => refs.push(db.collection("schoolChecks").doc(a.id)));
    const jobs = await db.collection("jobs").where("ownerUid", "==", user.uid).get();
    const appsW = await db.collection("applications").where("workerUid", "==", user.uid).get();
    const appsE = await db.collection("applications").where("ownerUid", "==", user.uid).get();
    [...jobs.docs, ...appsW.docs, ...appsE.docs].forEach((d) => refs.push(d.ref));
    const kakao = await db.collection("kakaoLinks").where("uid", "==", user.uid).get();
    kakao.docs.forEach((d) => refs.push(d.ref));
    for (let i = 0; i < refs.length; i += 400) {
      const batch = db.batch(); refs.slice(i, i + 400).forEach((r) => batch.delete(r)); await batch.commit();
    }
    // 어드민 현황용: 날짜별 탈퇴 수만 숫자로 남겨요 (누가 탈퇴했는지는 남기지 않아요)
    try {
      const inc = {};
      mineAll.filter((a) => a.data && a.data.status === "가입완료").forEach((a) => {
        const k = a.col === "employers" ? "withdrawEmployer" : "withdrawWorker"; inc[k] = admin.firestore.FieldValue.increment(1);
      });
      if (Object.keys(inc).length) await db.collection("statsDaily").doc(kstDate()).set(inc, { merge: true });
    } catch (e) { console.error("withdraw stat", e); }
    try { await admin.auth().deleteUser(user.uid); } catch (e) { console.error("auth delete", e); }
    return res.json({ ok: true, deleted: refs.length });
  }
);

// ───────── 카카오 로그인 ─────────
// 카카오 REST API 키는 로그인 주소에 그대로 노출되는 공개 식별값이고,
// 비밀값(클라이언트 시크릿)은 Secret Manager의 KAKAO_SECRET로만 읽어요.
const KAKAO_SECRET = defineSecret("KAKAO_SECRET");
const KAKAO_REST_KEY = "9408afdb7506bdc3f8e4a28e8c203d86";
const KAKAO_REDIRECT = "https://ojob.co.kr/login.html";
const crypto = require("crypto");

async function kakaoUserId(code) {
  const body = new URLSearchParams({
    grant_type: "authorization_code", client_id: KAKAO_REST_KEY, redirect_uri: KAKAO_REDIRECT,
    code, client_secret: KAKAO_SECRET.value(),
  });
  const t = await fetch("https://kauth.kakao.com/oauth/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" }, body,
  });
  const tj = await t.json().catch(() => ({}));
  if (!t.ok || !tj.access_token) { console.error("kakao token", t.status, tj.error, tj.error_code); return null; }
  const me = await fetch("https://kapi.kakao.com/v2/user/me", { headers: { Authorization: "Bearer " + tj.access_token } });
  const mj = await me.json().catch(() => ({}));
  return me.ok && mj.id ? String(mj.id) : null;
}

// 카카오로 돌아온 code를 확인해, 연결된 OJOb 계정이 있으면 바로 로그인 토큰을 줘요.
// 처음이면 10분짜리 연결표(ticket)를 주고, 화면에서 휴대폰 인증을 한 번 받아 연결해요.
exports.kakaoLogin = onRequest(
  { region: "asia-northeast3", maxInstances: 5, timeoutSeconds: 20, secrets: [KAKAO_SECRET] },
  async (req, res) => {
    if (cors(req, res, "POST", "Content-Type")) return;
    if (req.method !== "POST") return res.status(405).json({ error: "지원하지 않는 요청이에요" });
    const code = String((req.body && req.body.code) || "");
    if (!/^[\w-]{10,}$/.test(code)) return res.status(400).json({ error: "카카오 로그인 정보가 올바르지 않아요" });
    const kid = await kakaoUserId(code);
    if (!kid) return res.status(400).json({ error: "카카오 로그인을 확인하지 못했어요. 다시 시도해 주세요." });
    const db = admin.firestore();
    const link = await db.collection("kakaoLinks").doc(kid).get();
    if (link.exists) {
      const uid = link.data().uid;
      try {
        await admin.auth().getUser(uid);
        return res.json({ token: await admin.auth().createCustomToken(uid, { via: "kakao" }) });
      } catch (e) {
        if (e && e.code === "auth/user-not-found") await link.ref.delete();
        else { console.error("custom token", e); return res.status(500).json({ error: "잠시 후 다시 시도해 주세요" }); }
      }
    }
    const ticket = crypto.randomBytes(24).toString("hex");
    await db.collection("kakaoPending").doc(ticket).set({ kakaoId: kid, exp: Date.now() + 10 * 60e3 });
    return res.json({ needLink: true, ticket });
  }
);

// 휴대폰 인증으로 로그인한 직후, 연결표의 카카오 계정을 이 OJOb 계정에 연결해요.
exports.kakaoLink = onRequest(
  { region: "asia-northeast3", maxInstances: 3, timeoutSeconds: 15 },
  async (req, res) => {
    if (cors(req, res, "POST", "Authorization, Content-Type")) return;
    if (req.method !== "POST") return res.status(405).json({ error: "지원하지 않는 요청이에요" });
    const user = await authUser(req);
    if (!user || !user.phone_number) return res.status(401).json({ error: "휴대폰 인증이 필요해요" });
    const ticket = String((req.body && req.body.ticket) || "");
    if (!/^[0-9a-f]{48}$/.test(ticket)) return res.status(400).json({ error: "연결 정보가 올바르지 않아요" });
    const db = admin.firestore();
    const pref = db.collection("kakaoPending").doc(ticket);
    const p = await pref.get();
    if (!p.exists || p.data().exp < Date.now()) { if (p.exists) await pref.delete(); return res.status(410).json({ error: "시간이 지났어요. 카카오 로그인을 다시 눌러 주세요." }); }
    await db.collection("kakaoLinks").doc(p.data().kakaoId).set({ uid: user.uid, linkedAt: admin.firestore.FieldValue.serverTimestamp() });
    await pref.delete();
    return res.json({ ok: true });
  }
);


// ───────── 어드민 현황 ─────────
// 한국 시간 날짜 (YYYY-MM-DD)
function kstDate(ms) { return new Date((ms == null ? Date.now() : ms) + 9 * 3600e3).toISOString().slice(0, 10); }
const VISIT_PAGES = ["index", "signup", "login", "app", "post-job", "portfolio"];

// 방문 수 익명 집계: 페이지 이름과 '오늘 첫 방문' 여부만 숫자로 더해요 (IP·쿠키·기기 정보 저장 안 함)
exports.track = onRequest(
  { region: "asia-northeast3", maxInstances: 5, timeoutSeconds: 10 },
  async (req, res) => {
    if (cors(req, res, "POST", "Content-Type")) return;
    if (req.method !== "POST") return res.status(405).end();
    let b = req.body || {};
    if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    const page = VISIT_PAGES.includes(b.p) ? b.p : null;
    if (!page) return res.status(204).end();
    const inc = { [`visits.${page}`]: admin.firestore.FieldValue.increment(1), views: admin.firestore.FieldValue.increment(1) };
    if (b.u === 1) inc.uniques = admin.firestore.FieldValue.increment(1);
    try { await admin.firestore().collection("statsDaily").doc(kstDate()).set({}, { merge: true }); await admin.firestore().collection("statsDaily").doc(kstDate()).update(inc); }
    catch (e) { console.error("track", e); }
    return res.status(204).end();
  });

// 가입 중 문서가 어디까지 왔는지 (가입 단계 번호)
function reachedStep(col, v) {
  if (v.status === "가입완료") return 6;
  if (col === "workers") return v.careerMethod ? 5 : (v.availableDays && v.availableDays.length) ? 4 : (v.regions && v.regions.length) ? 3 : v.birthDate ? 2 : v.phone ? 1 : 0;
  return v.storePhotos ? 5 : v.address ? 4 : v.storeName ? 3 : v.bizNumber ? 2 : v.phone ? 1 : 0;
}
const tsMs = (t) => (t && t.toMillis ? t.toMillis() : (typeof t === "string" && t ? Date.parse(t) : 0)) || 0;

exports.adminStats = onRequest(
  { region: "asia-northeast3", maxInstances: 2, timeoutSeconds: 30 },
  async (req, res) => {
    if (cors(req, res, "GET", "Authorization")) return;
    const user = await authUser(req);
    if (!user) return res.status(401).json({ error: "로그인이 필요해요" });
    const admins = String(process.env.ADMIN_PHONES || "").split(/[,\s]+/).map((x) => x.replace(/[^0-9+]/g, "")).filter(Boolean)
      .map((x) => (x.startsWith("+") ? x : "+82" + x.replace(/^0/, "")));
    if (!user.phone_number || !admins.includes(user.phone_number)) return res.status(403).json({ error: "관리자만 볼 수 있어요" });
    const db = admin.firestore(), DAYS = 14, today = kstDate();
    const days = [...Array(DAYS)].map((_, i) => kstDate(Date.now() - (DAYS - 1 - i) * 86400e3));
    const row = () => ({ startW: 0, startE: 0, doneW: 0, doneE: 0, doneFx: 0, withdraw: 0, views: 0, uniques: 0, jobs: 0, apps: 0 });
    const by = Object.fromEntries(days.map((d) => [d, row()]));
    const fields = ["status", "createdAt", "registeredAt", "phone", "birthDate", "regions", "availableDays", "careerMethod", "foreign",
      "bizNumber", "storeName", "address", "storePhotos", "name", "sido", "sigungu"];
    const [ws, es, jobs, apps, stats] = await Promise.all([
      db.collection("workers").select(...fields).get(), db.collection("employers").select(...fields).get(),
      db.collection("jobs").select("createdAt", "status", "foreignOk").get(), db.collection("applications").select("createdAt", "status").get(),
      db.getAll(...days.map((d) => db.collection("statsDaily").doc(d)))]);
    const total = { workers: 0, employers: 0, foreignWorkers: 0, inProgress: 0, ghost: 0, openJobs: 0, jobs: jobs.size, foreignJobs: 0, apps: 0 };
    const visa = { free: 0, student: 0, trainee: 0, other: 0 }, todayList = [];
    const funnel = { workers: [0, 0, 0, 0, 0, 0, 0], employers: [0, 0, 0, 0, 0, 0, 0] };
    const weekAgo = Date.now() - 7 * 86400e3, stuck = [];
    for (const [col, snap] of [["workers", ws], ["employers", es]]) {
      snap.docs.forEach((d) => {
        const v = d.data(), done = v.status === "가입완료", c = tsMs(v.createdAt), r = tsMs(v.registeredAt) || c, step = reachedStep(col, v);
        if (done) {
          total[col]++;
          if (col === "workers" && v.foreign && v.foreign.on) { total.foreignWorkers++; visa[visa[v.foreign.status] !== undefined ? v.foreign.status : "other"]++; }
          if (kstDate(r) === today) todayList.push({ id: d.id, type: col === "workers" ? "알바" : "사장님", name: String(col === "employers" && v.storeName ? v.storeName : (v.name || "")).slice(0, 40),
            region: col === "workers" ? (Array.isArray(v.regions) ? v.regions.slice(0, 3).join(", ") : "") : [v.sido, v.sigungu].filter(Boolean).join(" "),
            at: r, foreign: col === "workers" && v.foreign && v.foreign.on ? (v.foreign.status || "other") : "", school: false });
        }
        else if (step === 0) total.ghost++; else total.inProgress++;
        const sd = kstDate(c); if (by[sd] && step > 0) by[sd][col === "workers" ? "startW" : "startE"]++;
        if (done) { const dd = kstDate(r); if (by[dd]) { by[dd][col === "workers" ? "doneW" : "doneE"]++; if (col === "workers" && v.foreign && v.foreign.on) by[dd].doneFx++; } }
        if (c >= weekAgo && step > 0) for (let i = 1; i <= step; i++) funnel[col][i]++;
        if (!done && step > 0 && c >= weekAgo) stuck.push({ type: col === "workers" ? "알바" : "사장님", step, at: c });
      });
    }
    jobs.docs.forEach((d) => { const v = d.data(); if (v.status === "open") total.openJobs++; if (v.foreignOk) total.foreignJobs++; const k = kstDate(tsMs(v.createdAt)); if (by[k]) by[k].jobs++; });
    apps.docs.forEach((d) => { const v = d.data(); if (v.status === "취소") return; total.apps++; const k = kstDate(tsMs(v.createdAt)); if (by[k]) by[k].apps++; });
    stats.forEach((d) => { if (!d.exists) return; const v = d.data(); const b = by[d.id]; if (!b) return;
      b.withdraw = (v.withdrawWorker || 0) + (v.withdrawEmployer || 0); b.views = v.views || 0; b.uniques = v.uniques || 0; b.visits = v.visits || {}; });
    const tw = todayList.filter((x) => x.type === "알바");
    if (tw.length) (await db.getAll(...tw.map((x) => db.collection("schoolChecks").doc(x.id)))).forEach((d, i) => { tw[i].school = !!schoolView(d); });
    todayList.forEach((x) => delete x.id);
    return res.json({ today, days: days.map((d) => ({ date: d, ...by[d] })), total, visa, todayList: todayList.sort((a, b) => b.at - a.at), funnel,
      stuck: stuck.sort((a, b) => b.at - a.at).slice(0, 30), countingSince: "2026-12-23" });
  });
