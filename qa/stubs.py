FIREBASE_APP = "export function initializeApp(c){return {c}}"
FIRESTORE = r"""
// 테스트용 Firestore: 실제 보안 규칙(생성은 '가입중'만, 수정은 기존 '가입중' 문서만, type 변경 불가)을 그대로 흉내
const load = () => JSON.parse(localStorage.getItem('__db') || '{}');
const save = d => localStorage.setItem('__db', JSON.stringify(d));
export function getFirestore(){ return {}; }
export function collection(db, name){ return { name }; }
export function doc(db, col, id){ return { col, id }; }
export function serverTimestamp(){ return '__ts'; }
const verifiedOk = d => !(d.identity && d.identity.verified) && !(d.bizCheck && d.bizCheck.status === 'verified') && !d.adminApproved;
export async function addDoc(c, data){
  await new Promise(r => setTimeout(r, 30));
  if (data.status !== '가입중' || !verifiedOk(data) || Object.keys(data).length > 40) { const e = new Error('Missing or insufficient permissions.'); e.code='permission-denied'; window.__denied = (window.__denied||0)+1; throw e; }
  const d = load(); const id = 'd' + Math.random().toString(36).slice(2, 10);
  d[c.name] = d[c.name] || {}; d[c.name][id] = data; save(d); return { id };
}
export async function updateDoc(ref, data){
  await new Promise(r => setTimeout(r, 30));
  const d = load(); const cur = (d[ref.col] || {})[ref.id];
  const next = { ...(cur || {}), ...data };
  const deny = !cur || cur.status !== '가입중' || ('type' in data && data.type !== cur.type) || !verifiedOk(next);
  if (deny) { const e = new Error('Missing or insufficient permissions.'); e.code='permission-denied'; window.__denied=(window.__denied||0)+1; throw e; }
  d[ref.col][ref.id] = next; save(d);
}
"""
PORTONE = r"""
window.PortOne = { requestIdentityVerification(o) {
  const mobile = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent);
  if (!mobile) return new Promise(r => setTimeout(() => r({ identityVerificationId: o.identityVerificationId }), 200));
  const url = o.redirectUrl + '?identityVerificationId=' + encodeURIComponent(o.identityVerificationId);
  if (/KAKAOTALK/.test(navigator.userAgent) && window.__newTab) { window.__redirect = url; return new Promise(()=>{}); }
  setTimeout(() => location.href = url, 200);
  return new Promise(() => {});
}};
"""
POSTCODE = r"""
window.daum = { Postcode: function (o) { this.embed = function (el) {
  el.innerHTML = '<button id="pc-pick" style="margin:40px">서울 마포구 상암산로1길 52 선택</button>';
  el.querySelector('#pc-pick').onclick = () => o.oncomplete({ roadAddress: '서울 마포구 상암산로1길 52', jibunAddress: '서울 마포구 상암동 1610', bname: '상암동', buildingName: '', zonecode: '03925', sido: '서울', sigungu: '마포구' });
}; } };
"""
