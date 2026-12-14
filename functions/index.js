// 사장님 가입 시 국세청 사업자등록정보 진위확인
// 인증키는 코드에 넣지 않고 Secret Manager의 NTS_KEY로만 읽어요.
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");

admin.initializeApp();
const NTS_KEY = defineSecret("NTS_KEY");
const ALLOWED = ["https://ojob.co.kr", "https://www.ojob.co.kr"];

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
            bizType: v.bizType || "", address: v.address || "", addressDetail: v.addressDetail || "",
            bizVerified: !!(v.bizCheck && v.bizCheck.status === "nts_ok"),
          });
        });
      }
    }
    accounts.sort((a, b) => (a.status === "가입완료" ? -1 : 1) - (b.status === "가입완료" ? -1 : 1));
    return res.json({ accounts });
  }
);

// 공개된 단기 알바 공고 목록 (누구나 조회). 공고는 관리자 권한으로만 등록돼요.
exports.listJobs = onRequest(
  { region: "asia-northeast3", maxInstances: 5, timeoutSeconds: 15 },
  async (req, res) => {
    const origin = req.get("origin") || "";
    if (ALLOWED.includes(origin)) res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
    if (req.method === "OPTIONS") { res.set("Access-Control-Allow-Methods", "GET"); return res.status(204).send(""); }
    try {
      const snap = await admin.firestore().collection("jobs").where("status", "==", "open").limit(200).get();
      const jobs = snap.docs.map((d) => {
        const v = d.data();
        return {
          id: d.id, title: v.title || "", storeName: v.storeName || "", jobType: v.jobType || "",
          wage: v.wage || 0, date: v.date || "", time: v.time || "", address: v.address || "",
          lat: typeof v.lat === "number" ? v.lat : null, lng: typeof v.lng === "number" ? v.lng : null,
        };
      });
      res.set("Cache-Control", "public, max-age=60");
      return res.json({ jobs });
    } catch (e) {
      console.error("listJobs failed", e);
      return res.status(500).json({ jobs: [] });
    }
  }
);
