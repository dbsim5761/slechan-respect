# slechan-respect
슬찬 주식게임 3d 리메이크
<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>주식게임 3D 리메이크</title>
<link href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{--bg:#0a0d1f;--pn:rgba(14,18,42,.88);--ink:#f1eee4;--mut:#8d93b8;--up:#ff4d5e;--dn:#4d8bff;--gold:#ffd23f;--ln:#2a3163}
*{box-sizing:border-box}html,body{margin:0;height:100%;background:var(--bg);color:var(--ink);font:14px/1.5 'IBM Plex Sans KR',sans-serif;overflow:hidden}
canvas{position:fixed;inset:0;width:100%;height:100%}
button{font:inherit;color:var(--ink);background:#1c2250;border:1px solid var(--ln);padding:8px 14px;border-radius:4px;cursor:pointer}
button:hover:not(:disabled){border-color:var(--gold)}button:disabled{opacity:.35;cursor:not-allowed}
button.p{background:var(--gold);color:#1a1500;border-color:var(--gold);font-weight:600}
input,select{font:inherit;color:var(--ink);background:#10143a;border:1px solid var(--ln);padding:8px;border-radius:4px;width:100%}
#title{position:fixed;top:12px;left:14px;z-index:5;display:flex;align-items:center;gap:12px}
#title h1{margin:0;font:28px 'Black Han Sans',sans-serif;letter-spacing:.5px;text-shadow:0 0 14px #ff4d5e99}
#hud{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:5;background:var(--pn);border:1px solid var(--ln);padding:6px 18px;border-radius:4px;text-align:center;white-space:nowrap}
#hud b{font-size:18px;color:var(--gold)}
#side{position:fixed;top:12px;right:12px;bottom:76px;width:300px;z-index:5;background:var(--pn);border:1px solid var(--ln);border-radius:4px;display:flex;flex-direction:column;overflow:hidden}
#side h4{margin:0;padding:8px 12px;border-bottom:1px solid var(--ln);color:var(--mut);font-weight:600}
#plist{overflow:auto;flex:1.2}#log{overflow:auto;flex:1;font-size:13px}
.r{display:flex;justify-content:space-between;padding:5px 12px;border-bottom:1px solid #161b3d}.r.me{background:#1a2050}.r.x{opacity:.4;text-decoration:line-through}
.up{color:var(--up)}.dn{color:var(--dn)}.l{padding:4px 12px;border-bottom:1px solid #161b3d}
#bar{position:fixed;left:0;right:324px;bottom:12px;z-index:5;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding:0 12px}
#bar button{padding:12px 18px}
.ov{position:fixed;inset:0;z-index:20;background:rgba(5,7,20,.82);display:none;align-items:center;justify-content:center;padding:16px}
.box{background:#0f1333;border:1px solid var(--ln);border-radius:6px;padding:22px;width:min(480px,100%);max-height:90vh;overflow:auto}
.box h3{margin:0 0 12px;font:22px 'Black Han Sans',sans-serif}.box label{display:block;margin:10px 0}.box button{margin:6px 6px 0 0}
.ind{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ind button{text-align:left;border-left:5px solid var(--c)}
#toast{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:30;background:var(--gold);color:#1a1500;padding:8px 16px;border-radius:4px;display:none;font-weight:600}
#dead{position:fixed;top:60px;left:14px;z-index:5;color:var(--up);display:none}
#login{display:flex}
@media(max-width:800px){#side{width:44vw;bottom:130px;top:56px;font-size:12px}#bar{right:0}#title h1{font-size:18px}}
</style></head><body>
<canvas id="c"></canvas>
<div id="title"><h1>주식게임 3D 리메이크</h1><button id="man">설명서</button></div>
<div id="hud">남은 시간 <b id="tm">--:--</b> &nbsp; 내 자금 <b id="cash">0</b> <span id="stash"></span></div>
<div id="dead"></div>
<div id="side"><h4>주식 시세 (빨강 상승 · 파랑 하락)</h4><div id="plist"></div><h4>실시간 이슈</h4><div id="log"></div></div>
<div id="bar">
 <button id="b1">타 회사 인수하기</button>
 <button id="b2">공장 세우기 (1000억)</button>
 <button id="b3">능력 사용 (100억)</button>
 <button id="b4">횡령하기</button>
</div>
<div id="toast"></div>
<div class="ov" id="modal"><div class="box" id="mb"></div></div>
<div class="ov" id="login"><div class="box" id="lb"></div></div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"></script>
<script>
/* ===== 설정: 여기를 수정하세요 ===== */
const FIREBASE_CONFIG = {
  apiKey: "여기에_apiKey",
  authDomain: "여기에.firebaseapp.com",
  databaseURL: "https://여기에-default-rtdb.firebaseio.com",
  projectId: "여기에",
  appId: "여기에"
};
const ROSTER = [];            // 예: ["20230101 홍길동","20230102 김철수"]  (비워두면 직접 입력)
const GAME_MIN = 20;          // 게임 시간(분)
/* =================================== */
const TEST = location.search.includes('test');   // ?test 를 붙이면 확률 100배(테스트용)
const K = TEST ? 100 : 1;
const IND = {
 tech:{n:'첨단산업',c:0x3df0ff,w:'핵폭탄'}, heavy:{n:'중공업',c:0xff9d3d,w:'배'},
 build:{n:'건설업',c:0xb0b7c3,w:'슬찬 용역'}, food:{n:'식품업',c:0xff3d4d,w:'거대 케첩'},
 cult:{n:'문화 산업',c:0xff5fd2,w:'아이돌 응원봉'}};
const ISS = {
 tech:[['신형 칩 수율 대폭 개선',1],['AI 서비스 폭발적 인기',1],['해킹 사고 발생',-1],['반도체 공급난',-1]],
 heavy:[['대형 선박 수주 성공',1],['철강값 급등',-1],['조선소 파업',-1],['해운 물동량 증가',1]],
 build:[['신도시 개발 확정',1],['부동산 규제 강화',-1],['부실 공사 의혹',-1],['SOC 예산 증액',1]],
 food:[['신제품 SNS 대히트',1],['위생 논란',-1],['원재료값 폭등',-1],['해외 수출 호조',1]],
 cult:[['소속 아이돌 빌보드 진입',1],['스캔들 보도',-1],['월드투어 매진',1],['콘서트 취소 사태',-1]],
 all:[['금리 인하 발표',1],['환율 급등',-1],['정부 지원책 발표',1],['세무조사 착수',-1]]};
const $=s=>document.querySelector(s);
const fmt=n=>Math.round(n).toLocaleString()+'억';
const mc=p=>Math.round(p.price/10);               // 시가총액(억)
const incOf=p=>p.price/10000*5;                   // 4초당 수익(억)

firebase.initializeApp(FIREBASE_CONFIG);
const db=firebase.database();
let off=0;db.ref('.info/serverTimeOffset').on('value',s=>off=s.val()||0);
const now=()=>Date.now()+off;
let me=null,P={},H={},POS={},endAt=0,over=false,LOG=[];

/* ---------- 로그인 ---------- */
function loginUI(){
 const lb=$('#lb');
 lb.innerHTML=`<h3>주식게임 3D 리메이크</h3><div id="s1">
  ${ROSTER.length?`<label>학번 · 이름<select id="ro">${ROSTER.map(r=>`<option>${r}</option>`).join('')}</select></label>`
  :`<label>학번<input id="sid"></label><label>이름<input id="nm"></label>`}
  <button class="p" id="n1">다음</button></div>
  <div id="s2" style="display:none"><label>회사 이름<input id="co" maxlength="12"></label><button class="p" id="n2">다음</button></div>
  <div id="s3" style="display:none"><p>어떤 산업을 운영할까요?</p><div class="ind">${Object.entries(IND).map(([k,v])=>`<button data-k="${k}" style="--c:#${v.c.toString(16).padStart(6,'0')}">${v.n}<br><small>${v.w}</small></button>`).join('')}</div></div>`;
 let sid,nm,co;
 $('#n1').onclick=async()=>{
  if(ROSTER.length){const t=$('#ro').value.split(/\s+/);sid=t[0];nm=t.slice(1).join(' ')}
  else{sid=$('#sid').value.trim();nm=$('#nm').value.trim()}
  if(!sid||!nm)return toast('학번과 이름을 입력하세요');
  if(/[.#$\[\]\/]/.test(sid))return toast('학번에 특수문자를 쓸 수 없습니다');
  const s=await db.ref('players/'+sid).get();
  if(s.exists()){me=sid;return boot()}               // 재접속
  $('#s1').style.display='none';$('#s2').style.display='block'};
 $('#n2').onclick=()=>{co=$('#co').value.trim();if(!co)return toast('회사 이름을 입력하세요');$('#s2').style.display='none';$('#s3').style.display='block'};
 lb.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{
  me=sid;const slot=(await db.ref('meta/nextSlot').transaction(v=>(v||0)+1)).snapshot.val()-1;
  await db.ref('players/'+me).set({name:nm,company:co,ind:b.dataset.k,slot,cash:3000,price:10000,prev:10000,alive:true,stash:0,fAt:0,final:0});
  boot()});
}

/* ---------- 유틸 ---------- */
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2600)}
function openM(h){$('#mb').innerHTML=h;$('#modal').style.display='flex'}
function closeM(){$('#modal').style.display='none'}
const addCash=(id,d,f='cash')=>db.ref(`players/${id}/${f}`).transaction(v=>(v||0)+d);
const LOGP=(txt,d)=>db.ref('log').push({t:now(),txt,d:d||0});
const others=()=>Object.entries(P).filter(([i,p])=>i!=me&&p.alive);
const score=p=>(p.alive?p.cash:p.final)+(p.stash||0);
async function mulPrice(id,m){
 const was=P[id]&&P[id].alive;
 const r=await db.ref('players/'+id).transaction(v=>{if(!v)return v;v.prev=v.price;v.price=Math.max(300,Math.round(v.price*m));
  if(v.alive&&v.price<=1500){v.alive=false;v.final=v.cash;v.why='bankrupt'}return v});
 const v=r.snapshot.val();if(was&&v&&!v.alive)LOGP(`${v.company} 파산! 최종 자산 ${fmt(v.final)}`)}
async function kill(id,why,msg){
 await db.ref('players/'+id).transaction(v=>{if(v&&v.alive){v.alive=false;v.final=v.cash;v.why=why}return v});LOGP(msg)}

/* ---------- 부팅 ---------- */
function boot(){
 $('#login').style.display='none';
 db.ref('meta/endAt').transaction(v=>v||now()+GAME_MIN*6e4);
 init3d();
 let first=true;
 db.ref('players').on('value',s=>{P=s.val()||{};syncB(first);first=false;ui()});
 db.ref('holdings/'+me).on('value',s=>H=s.val()||{});
 db.ref('pos').on('value',s=>POS=s.val()||{});
 db.ref('meta/endAt').on('value',s=>endAt=s.val()||0);
 db.ref('meta/over').on('value',s=>{if(s.val())finish()});
 const t0=now();
 db.ref('log').limitToLast(40).on('child_added',s=>{const v=s.val();LOG.unshift(v);LOG.length=Math.min(LOG.length,40);renderLog();
  if(v.kind=='meteor'&&v.t>t0-1e4){meteorFx();toast('소고기 운석 추락!!')}});
 db.ref('attacks').limitToLast(1).on('child_added',s=>{const a=s.val();if(a.t>t0-1e4&&P[a.to]){effect(a.ind,B[a.to].g.position.x,B[a.to].g.position.z);
  toast(`${P[a.from]?P[a.from].company:'누군가'}의 ${IND[a.ind].w}! ${P[a.to].company} 공격`)}});
 db.ref('offers').orderByChild('to').equalTo(me).on('child_added',s=>showOffer(s.key,s.val()));
 let l4=Math.floor(now()/4e3),l2=Math.floor(now()/12e4);
 setInterval(()=>{
  const t=now();if(endAt&&t>=endAt&&!over)return finish();if(over)return;
  const b4=Math.floor(t/4e3),b2=Math.floor(t/12e4);
  if(b4>l4){l4=b4;claim('issue',b4).then(w=>w&&doIssue())}
  if(b2>l2){l2=b2;claim('roll',b2).then(w=>w&&doRoll())}
  const r=Math.max(0,endAt-t);$('#tm').textContent=endAt?`${String(r/6e4|0).padStart(2,'0')}:${String((r/1e3|0)%60).padStart(2,'0')}`:'--:--';ui(true)},500);
 setInterval(()=>{const p=P[me];if(!p||!p.alive||over)return;let g=incOf(p);
  for(const [id,pc] of Object.entries(H)){const q=P[id];if(q&&q.alive)g+=pc/100*incOf(q)}
  addCash(me,Math.round(g*10)/10)},4000);
}
const claim=(k,b)=>db.ref('claims/'+k).transaction(v=>(v||0)<b?b:undefined).then(r=>r.committed);

/* ---------- 이벤트 (선점한 한 클라이언트만 실행) ---------- */
async function doIssue(){
 const al=Object.entries(P).filter(([,p])=>p.alive);if(!al.length)return;
 const [id,p]=al[Math.random()*al.length|0];const L=ISS[p.ind].concat(ISS.all);
 const [txt,sg]=L[Math.random()*L.length|0];const d=sg*(2+Math.random()*7)/100;
 await mulPrice(id,1+d);LOGP(`${p.company}: ${txt}`,d)}
async function doRoll(){
 if(Math.random()<0.0008*K){
  await db.ref('log').push({t:now(),kind:'meteor',txt:'소고기 운석이 모든 회사 사옥 위로 추락했습니다!',d:0});
  for(const [id,p] of Object.entries(P))if(p.alive)await db.ref('players/'+id).update({alive:false,final:p.cash,why:'meteor'});
  return db.ref('meta/over').set(true)}
 for(const [id,p] of Object.entries(P))if(p.alive&&Math.random()<0.002*K)await kill(id,'assassin',`${p.company} 회장 ${p.name} 암살됨! 최종 자산 ${fmt(p.cash)}`)}

/* ---------- 버튼 ---------- */
$('#man').onclick=()=>openM(`<h3>설명서</h3><div style="font-size:13px">
<p><b>목표</b> 마지막에 돈(현금+횡령 은닉금)이 가장 많은 회장이 승리합니다. 주식에 따라 회사의 운명이 달라집니다.</p>
<p><b>조작</b> WASD 또는 방향키로 거리를 돌아다닙니다.</p>
<p><b>랜덤 이벤트</b><br>· 2분마다 각 플레이어 암살 0.2%<br>· 2분마다 모두에게 소고기 운석 추락 0.08% (모든 사옥 파괴)<br>· 4초마다 작은 이슈 발생 → 주가 변동</p>
<p><b>하단 버튼</b><br>1. 타 회사 인수: 지분 선택·제안 → 상대 회장이 수락/거절 (지분만큼 상대 수익을 배당받음)<br>2. 공장 세우기: 1000억, 1분 30초마다 가능, 승인 50% → 성공 시 주가 상승<br>3. 능력 사용: 100억, 타사 사옥 파괴 (첨단:핵폭탄 / 중공업:배 / 건설:슬찬 용역 / 식품:거대 케첩 / 문화:아이돌 응원봉). 파괴된 회사는 최종 자산이 기록되고 더는 운영할 수 없음<br>4. 횡령: 원하는 만큼 회사 자본 횡령, 5% 확률로 적발되어 주가 폭락</p>
<p>회사가 망하기 전에 횡령해 둔 돈이 있으면, 파산·파괴 후에도 그 돈으로 능력을 쓸 수 있습니다.</p></div><button class="p" onclick="closeM()">닫기</button>`);

$('#b1').onclick=()=>{const L=others();if(!L.length)return toast('인수할 회사가 없습니다');
 openM(`<h3>타 회사 인수하기</h3><label>인수할 회사<select id="t">${L.map(([i,p])=>`<option value="${i}">${p.company} (${p.name}) · 시총 ${fmt(mc(p))}</option>`).join('')}</select></label>
 <label>지분 <b id="pv">20</b>%<input id="pc" type="range" min="5" max="49" value="20"></label><p id="cs"></p>
 <button class="p" id="go">제안하기</button><button onclick="closeM()">닫기</button>`);
 const upd=()=>{const p=P[$('#t').value],c=Math.round($('#pc').value/100*mc(p));$('#pv').textContent=$('#pc').value;$('#cs').textContent='필요 자금: '+fmt(c);return c};
 $('#t').onchange=$('#pc').oninput=upd;upd();
 $('#go').onclick=async()=>{const to=$('#t').value,pct=+$('#pc').value,cost=upd();
  if(P[me].cash<cost)return toast('자금이 부족합니다');
  await addCash(me,-cost);const ref=db.ref('offers').push();await ref.set({from:me,to,pct,cost,status:'pending'});
  openM(`<h3>제안 전송</h3><p>${P[to].company} 회장의 응답을 기다리는 중...</p>`);
  ref.on('value',s=>{const o=s.val();if(!o||o.status=='pending'||o.done)return;ref.off();ref.child('done').set(true);
   if(o.status=='accepted'){db.ref(`holdings/${me}/${to}`).transaction(v=>(v||0)+pct);LOGP(`${P[me].company}가 ${P[to].company} 지분 ${pct}% 인수`)}else addCash(me,o.cost);
   openM(`<h3>${o.status=='accepted'?'인수 수락':'인수 거절'}</h3><p>${P[to].name} 회장이 ${pct}% 지분 인수 제안을 ${o.status=='accepted'?'수락':'거절'}했습니다.</p><button class="p" onclick="closeM()">확인</button>`)})}};
function showOffer(k,o){
 if(o.status!='pending')return;const f=P[o.from];if(!f)return;
 if(!P[me]||!P[me].alive){return db.ref('offers/'+k+'/status').set('rejected')}
 if($('#modal').style.display=='flex')return setTimeout(()=>db.ref('offers/'+k).get().then(s=>showOffer(k,s.val())),2500);
 openM(`<h3>인수 제안 도착</h3><p>${f.company}의 ${f.name} 회장이 우리 회사 지분 <b>${o.pct}%</b>를 <b>${fmt(o.cost)}</b>에 인수하겠다고 합니다.</p>
 <button class="p" id="ac">수락</button><button id="rj">거절</button>`);
 $('#ac').onclick=async()=>{await addCash(me,o.cost);await db.ref('offers/'+k+'/status').set('accepted');closeM()};
 $('#rj').onclick=async()=>{await db.ref('offers/'+k+'/status').set('rejected');closeM()}}

$('#b2').onclick=async()=>{const p=P[me];
 if(p.cash<1000)return toast('1000억이 필요합니다');
 if(now()-p.fAt<9e4)return toast(`쿨타임 ${Math.ceil((9e4-(now()-p.fAt))/1e3)}초`);
 await addCash(me,-1000);await db.ref('players/'+me+'/fAt').set(now());toast('공장 건설 승인 심사 중...');
 setTimeout(async()=>{if(Math.random()<.5){await mulPrice(me,1.12+Math.random()*.1);LOGP(`${p.company} 공장 건설 승인! 주가 상승`,.15)}
  else{LOGP(`${p.company} 공장 건설 승인 거절됨`);toast('승인 실패...')}},2000)};

$('#b3').onclick=()=>{const L=others(),p=P[me],src=p.alive?p.cash:(p.stash||0);
 if(src<100)return toast('100억이 필요합니다');if(!L.length)return toast('공격할 회사가 없습니다');
 openM(`<h3>${IND[p.ind].w} 발사</h3><p>공격할 회사를 고르세요. (${p.alive?'회사 자금':'은닉 자금'}에서 100억 사용)</p>
 ${L.map(([i,q])=>`<button data-t="${i}">${q.company} (${q.name})</button>`).join('')}<br><button onclick="closeM()">닫기</button>`);
 document.querySelectorAll('#mb [data-t]').forEach(b=>b.onclick=async()=>{const t=b.dataset.t;closeM();
  await addCash(me,-100,p.alive?'cash':'stash');
  await db.ref('attacks').push({from:me,to:t,ind:p.ind,t:now()});
  setTimeout(()=>kill(t,'destroyed',`${P[t].company} 사옥 파괴됨! (${P[me].company}의 ${IND[p.ind].w}) 최종 자산 ${fmt(P[t].cash)}`),2500)})};

$('#b4').onclick=()=>{const p=P[me];
 openM(`<h3>횡령하기</h3><p>회사 자금 ${fmt(p.cash)} 중 얼마를 빼돌릴까요? 5% 확률로 적발되어 주가가 폭락합니다.</p>
 <label>금액(억)<input id="am" type="number" min="1" max="${Math.floor(p.cash)}"></label><button class="p" id="go">횡령</button><button onclick="closeM()">닫기</button>`);
 $('#go').onclick=async()=>{const a=Math.floor(+$('#am').value);if(!(a>0)||a>P[me].cash)return toast('금액을 확인하세요');
  await addCash(me,-a);await addCash(me,a,'stash');closeM();
  if(Math.random()<.05){await mulPrice(me,.65);LOGP(`${p.company} 횡령 적발! 주가 폭락`,-.35);toast('횡령이 들켰습니다!')}else toast(a+'억 횡령 성공')}};

/* ---------- UI ---------- */
function ui(){
 const p=P[me];if(!p)return;
 $('#cash').textContent=fmt(p.alive?p.cash:p.final);$('#stash').textContent=p.stash?`(은닉 ${fmt(p.stash)})`:'';
 const d=!p.alive;$('#dead').style.display=d?'block':'none';
 if(d)$('#dead').textContent=({assassin:'암살당했습니다',destroyed:'사옥이 파괴되었습니다',bankrupt:'회사가 파산했습니다',meteor:'소고기 운석에 맞았습니다'})[p.why]+' · 최종 자산 '+fmt(p.final)+(p.stash>=100?' · 은닉 자금으로 능력 사용 가능':'');
 $('#b1').disabled=$('#b2').disabled=$('#b4').disabled=d||over;
 $('#b3').disabled=over||(d?(p.stash||0)<100:p.cash<100);
 $('#plist').innerHTML=Object.entries(P).sort((a,b)=>b[1].price-a[1].price).map(([i,q])=>{const c=(q.price/q.prev-1)*100;
  return `<div class="r ${i==me?'me':''} ${q.alive?'':'x'}"><span>${q.company}<br><small style="color:var(--mut)">${q.name} · ${IND[q.ind].n}</small></span><span style="text-align:right">${q.price.toLocaleString()}원<br><small class="${c>=0?'up':'dn'}">${c>=0?'▲':'▼'} ${Math.abs(c).toFixed(1)}%</small></span></div>`}).join('')}
function renderLog(){$('#log').innerHTML=LOG.map(v=>`<div class="l ${v.d>0?'up':v.d<0?'dn':''}">${v.txt}${v.d?` (${v.d>0?'+':''}${(v.d*100).toFixed(1)}%)`:''}</div>`).join('')}
function finish(){
 if(over)return;over=true;
 const R=Object.values(P).sort((a,b)=>score(b)-score(a));
 openM(`<h3>게임 종료</h3><p>우승: <b style="color:var(--gold)">${R[0].company} (${R[0].name})</b></p>
 ${R.map((p,i)=>`<div class="r"><span>${i+1}. ${p.company} (${p.name})</span><span>${fmt(score(p))}</span></div>`).join('')}`)}

/* ---------- 3D ---------- */
let sc,cam,ren,B={},A={},fx=[],keys={},myPos={x:0,z:10},lastPos=0;
const lab=(t,col='#fff',w=256,h=64,s=8)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
 g.font='bold 30px sans-serif';g.textAlign='center';g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,8,w,h-16);g.fillStyle=col;g.fillText(t,w/2,44);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));sp.scale.set(s,s*h/w,1);return sp};
function init3d(){
 sc=new THREE.Scene();sc.background=new THREE.Color(0x0a0d1f);sc.fog=new THREE.Fog(0x0a0d1f,40,170);
 cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,400);
 ren=new THREE.WebGLRenderer({antialias:true,canvas:$('#c')});ren.setSize(innerWidth,innerHeight);ren.setPixelRatio(Math.min(devicePixelRatio,2));
 sc.add(new THREE.HemisphereLight(0x8899ff,0x111122,1));const dl=new THREE.DirectionalLight(0xffffff,.7);dl.position.set(20,50,30);sc.add(dl);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshLambertMaterial({color:0x10142a}));gr.rotation.x=-Math.PI/2;sc.add(gr);
 const rd=new THREE.Mesh(new THREE.PlaneGeometry(14,600),new THREE.MeshLambertMaterial({color:0x1d2347}));rd.rotation.x=-Math.PI/2;rd.position.set(0,.03,-250);sc.add(rd);
 for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.4,.02,3),new THREE.MeshBasicMaterial({color:0xffd23f}));m.position.set(0,.06,20-i*8);sc.add(m)}
 addEventListener('keydown',e=>keys[e.key.toLowerCase()]=1);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
 addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight)});
 let lt=performance.now();(function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lt)/1e3);lt=t;frame(dt,t)})(lt)}
const slotPos=s=>({x:(s%2?1:-1)*14,z:-9-18*Math.floor(s/2)});
function syncB(first){
 for(const [id,p] of Object.entries(P)){
  if(!B[id]){const sp=slotPos(p.slot),col=IND[p.ind].c;
   const g=new THREE.Group();g.position.set(sp.x,0,sp.z);
   const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0x151a33,emissive:col,emissiveIntensity:.45}));m.scale.set(8,8,8);g.add(m);
   const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:col}));m.add(e);
   const l=lab(p.company,'#'+col.toString(16).padStart(6,'0'));g.add(l);sc.add(g);B[id]={g,m,l,h:8,cur:8};
   const av=new THREE.Group();const bd=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,1.6,12),new THREE.MeshLambertMaterial({color:col}));bd.position.y=.8;
   const hd=new THREE.Mesh(new THREE.SphereGeometry(.45,12,10),new THREE.MeshLambertMaterial({color:0xffe0c2}));hd.position.y=2;av.add(bd,hd);
   const n=lab(p.name,'#fff',256,64,4);n.position.y=3.2;av.add(n);av.position.set(sp.x*.4,0,sp.z+10);sc.add(av);A[id]=av;
   if(id==me)myPos={x:av.position.x,z:av.position.z}}
  const b=B[id];b.h=Math.min(32,Math.max(5,6+p.price/10000*8));
  if(!p.alive&&b.deadAt==null)b.deadAt=first?-1e9:performance.now()}}
function frame(dt,t){
 const av=A[me];
 if(av){let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  myPos.x=Math.max(-45,Math.min(45,myPos.x+dx*14*dt));myPos.z=Math.max(-300,Math.min(30,myPos.z+dz*14*dt));
  av.position.x=myPos.x;av.position.z=myPos.z;if(dx||dz)av.rotation.y=Math.atan2(dx,dz);
  if(t-lastPos>250&&(dx||dz)){lastPos=t;db.ref('pos/'+me).set({x:myPos.x,z:myPos.z})}
  cam.position.lerp(new THREE.Vector3(myPos.x*.6,11,myPos.z+17),.1);cam.lookAt(myPos.x,2,myPos.z-4)}
 for(const id in A)if(id!=me&&POS[id]){A[id].position.x+=(POS[id].x-A[id].position.x)*.2;A[id].position.z+=(POS[id].z-A[id].position.z)*.2}
 for(const id in B){const b=B[id];let h=b.h;
  if(b.deadAt!=null){const k=Math.min(1,Math.max(0,(performance.now()-b.deadAt-2500)/1500));h=b.h*(1-.88*k);b.m.rotation.z=.2*k;b.m.material.emissiveIntensity=.45*(1-k)}
  b.cur+=(h-b.cur)*Math.min(1,dt*3);b.m.scale.y=b.cur;b.m.position.y=b.cur/2;b.l.position.y=b.cur+3}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i],k=(t-f.t0)/f.d;if(k>=1){sc.remove(f.o);fx.splice(i,1)}else f.f(k)}
 ren.render(sc,cam)}
const MB=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o});
function addFx(o,d,f){sc.add(o);fx.push({o,d,f,t0:performance.now()})}
function effect(ind,x,z){
 const g=new THREE.Group();g.position.set(x,0,z);const r=Math.random;
 if(ind=='tech'){const s=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),MB(0xbff6ff,.9)),c=new THREE.Mesh(new THREE.CylinderGeometry(1,3,1,16),MB(0xffffff,.7));g.add(s,c);
  addFx(g,3600,k=>{if(k<.3){s.position.y=60-54*k/.3;s.scale.setScalar(1.2);c.visible=false}else{const e=(k-.3)/.7;c.visible=true;s.position.y=6;s.scale.setScalar(1+e*18);s.material.opacity=.9*(1-e);c.scale.set(1+e*4,1+e*50,1+e*4);c.position.y=c.scale.y/2;c.material.opacity=.7*(1-e)}})}
 else if(ind=='heavy'){const s=new THREE.Mesh(new THREE.BoxGeometry(10,3,4),MB(0x7a8aa0));s.position.y=1.5;g.add(s);
  addFx(g,3600,k=>{s.position.z=70*(1-Math.min(1,k/.6));s.position.y=1.5+Math.sin(k*30)*.3;if(k>.6)s.rotation.z=(k-.6)*1.2})}
 else if(ind=='build'){const L=[];for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.9,2.2,.9),MB(0x111111));const a=r()*6.28;m.userData={a,d:30+r()*20};L.push(m);g.add(m)}
  addFx(g,3600,k=>L.forEach(m=>{const d=m.userData.d*(1-Math.min(1,k/.65));m.position.set(Math.cos(m.userData.a)*d,1.1+Math.abs(Math.sin(k*40+m.userData.a))*.6,Math.sin(m.userData.a)*d)}))}
 else if(ind=='food'){const s=new THREE.Mesh(new THREE.SphereGeometry(6,20,14),MB(0xe0141e,.95));g.add(s);
  addFx(g,3600,k=>{if(k<.4){s.position.y=80-72*k/.4}else{const e=(k-.4)/.6;s.position.y=8*(1-e*.7);s.scale.set(1+e*2,1-e*.7,1+e*2);s.material.opacity=.95*(1-e*.5)}})}
 else{const L=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,4,8),MB(i%2?0xff5fd2:0x3df0ff));m.position.set((r()-.5)*10,0,(r()-.5)*10);L.push(m);g.add(m)}
  addFx(g,3600,k=>L.forEach((m,i)=>{m.position.y=Math.max(2,50*(1-Math.min(1,k/.5)));m.rotation.z=k*10+i;m.rotation.x=k*6}))}}
function meteorFx(){
 const g=new THREE.Group(),L=[];for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(2+Math.random()*3,12,10),MB(0x8a3b24));m.userData={x:(Math.random()-.5)*70,z:20-Math.random()*220,s:Math.random()*.4};L.push(m);g.add(m)}
 addFx(g,5000,k=>L.forEach(m=>{const q=Math.min(1,Math.max(0,(k-m.userData.s)/.5));m.position.set(m.userData.x,100*(1-q)+1,m.userData.z);m.material.opacity=k>.85?(1-k)/.15:1}))}

loginUI();
</script>
</body></html>
