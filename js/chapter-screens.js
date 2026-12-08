// 전광판 비교 장면 (race-and-screens/platform-screens.html에서 가져옴). 진행도: window.chapterP.screens (0~1)
// 함수 이름(render, frame 등)이 사이트 다른 파일과 겹치지 않게 함수 하나로 감쌈
(function () {

{
const $=id=>document.getElementById('screens-'+id);
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const seg=(p,a,b)=>sm((p-a)/(b-a));
const lerp=(a,b,u)=>a+(b-a)*u;
// story clock: seconds after 08:01:00, driven by scroll
const SK=[[.12,0],[.36,120],[.41,135],[.60,210],[.84,480]];
function storyS(p){if(p<=SK[0][0])return 0;for(let i=1;i<SK.length;i++)if(p<=SK[i][0]){const[a,s0]=SK[i-1],[b,s1]=SK[i];return s0+(s1-s0)*(p-a)/(b-a)}return SK[SK.length-1][1]}
const DEP=125,DELAY=210;
const pad=n=>String(n).padStart(2,'0');
const hm=s=>{const m=1+Math.floor(s/60);return `08:${pad(m)}`};
const hms=s=>{const t=Math.floor(s);return `08:${pad(1+Math.floor(t/60))}:${pad(t%60)}`};
const esc=v=>String(v).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
// Seoul
function trainOff(s){if(s<DEP)return 0;if(s<DELAY)return 70*sm((s-DEP)/(DELAY-DEP));return 70+8*sm((s-420)/60)}
const sMsg=$('sMsg');let lastMsg='';
function seoulMsg(s,now){const dep=s>=DEP,en=Math.floor(now/2200)%2===1;const key=dep+'_'+en;if(key===lastMsg)return;lastMsg=key;
 sMsg.innerHTML=en?`<text class="screens-k" x="477.5" y="683" text-anchor="middle" font-size="27" font-weight="600" fill="white">The train has ${dep?'departed':'arrived at'}<tspan x="477.5" dy="36">the <tspan fill="#F2B35C">previous station</tspan>.</tspan></text>`
 :`<text class="screens-k" x="477.5" y="700" text-anchor="middle" font-size="32" font-weight="600" fill="white"><tspan fill="#F2B35C">전역</tspan>${dep?'을 출발하였습니다':'에 도착하였습니다'}</text>`}
// New York
const NY=[['F','Uptown',180],['M','Uptown',240],['D','Downtown',420],['B','Uptown',480],['F','Uptown',660],['M','Uptown',720],['D','Downtown',840]];
const nyExtra=s=>s<=DELAY?0:(s<DELAY+60?s-DELAY:60+(s-DELAY-60)*2);
const arrow=(left,c)=>left?`<path d="M829 575.5L843 561.5V569.5H855V581.5H843V589.5Z" fill="${c}"/>`:`<path d="M855 575.5L841 561.5V569.5H829V581.5H841V589.5Z" fill="${c}"/>`;
function nyRow(item,n,dy,fg){const [l,dir,m]=item;return `<g transform="translate(0 ${dy})">${arrow(dir==='Uptown','#FC9E49')}
<text class="screens-i" x="878" y="587" text-anchor="end" font-size="25" font-weight="500" fill="${fg}">${n}.</text>
<circle cx="899" cy="575.5" r="16.5" fill="#FC9E49"/><text class="screens-i" x="899" y="583.5" text-anchor="middle" font-size="22" font-weight="600" fill="white">${l}</text>
<text class="screens-i" x="923" y="587" font-size="25" font-weight="500" fill="${fg}">${dir}</text>
<text class="screens-i" x="1183" y="588" text-anchor="end" font-weight="500" fill="${item[3]?'#FC9E49':fg}"><tspan font-size="30">${m}</tspan><tspan font-size="16" dx="1">min</tspan></text></g>`}
let lastNY='',prevTop=null,flashT=-1e9;
function ny(s,now){const ex=nyExtra(s);const list=NY.map(([l,d,a])=>[l,d,a+(a>DELAY?ex:0)-s]).filter(x=>x[2]>0).map(([l,d,r])=>[l,d,Math.ceil(r/60)]);
 if(list[0]){const id=list[0][0]+list[0][2];const tk=list[0][0]+list[0][1];if(prevTop&&prevTop[0]===tk&&list[0][2]>prevTop[1])flashT=now;prevTop=[tk,list[0][2]]}const fl=now-flashT<1400&&Math.floor((now-flashT)/350)%2===0;if(list[0])list[0]=[...list[0],fl];
 if(list[0]&&s>DELAY){const m=list[0][2];$('aNt').textContent=m<=1?'Still 1 min':`1 min → ${m} min`}
 const rest=list.slice(1,4),k=Math.floor(now/2200)%Math.max(1,rest.length),b=rest[k];
 const key=JSON.stringify([list[0],b,k]);if(key===lastNY)return;lastNY=key;
 $('nyRows').innerHTML=nyRow(list[0],1,0,'white')+(b?nyRow(b,k+2,59,'black'):'')}
// London
const LON=[['Wimbledon',50],['Richmond',170],['Wimbledon',650],['Ealing Bdy',900],['Richmond',1100]];
let lastL='';
function lon(s){const list=LON.map(([d,a])=>[d,a-s]).filter(x=>x[1]>0).slice(0,3).map(([d,r])=>[d,Math.ceil(r/60)]);const key=JSON.stringify(list);if(key===lastL)return;lastL=key;
 $('lRows').innerHTML=list.map(([d,m],i)=>{const y=575+i*25;return `<text class="screens-d" x="1236" y="${y}" font-size="27" font-weight="700" fill="#FCC33D">${i+1}</text><text class="screens-d" x="1260" y="${y}" font-size="27" font-weight="700" fill="#FCC33D">${esc(d)}</text><text class="screens-d" x="1591" y="${y}" text-anchor="end" font-size="27" font-weight="700" fill="#FCC33D">${m} ${m===1?'min ':'mins'}</text>`}).join('')}
// Paris
const PAR=[170,470,800,1100];
function par(s){const l=PAR.map(a=>a-s).filter(r=>r>0).map(r=>pad(Math.ceil(r/60)));$('p1').textContent=l[0];$('p2').textContent=l[1]}
// Tokyo
const TOK=[[3,'8:03'],[9,'8:09'],[14,'8:14'],[20,'8:20']];
function tok(s){const nowMin=1+s/60;const l=TOK.filter(([m])=>m>nowMin);$('k1').textContent=l[0][1];$('k2').textContent=l[1][1];$('kClock').textContent=`8 ${pad(1+Math.floor(s/60))}`}
const BIDS=['seoul','ny','lon','par','tok'];
const SPOT=[[0,BIDS],[.15,['seoul']],[.23,['ny']],[.31,['lon']],[.39,['par']],[.47,['tok']],[.55,BIDS],[.61,['seoul','ny']]];
function emph(id,p){let w=0;for(let i=0;i<SPOT.length;i++){const a=SPOT[i][0],b=i+1<SPOT.length?SPOT[i+1][0]:2,on=SPOT[i][1].includes(id)?1:0;const fin=i===0?1:seg(p,a,a+.015),fout=i+1<SPOT.length?1-seg(p,b,b+.015):1;w+=on*Math.min(fin,fout)*(p>=a&&p<b+.015?1:0)}return Math.min(1,w)}
const SRCS=[[.12,.37,'Typical platform displays; may vary by line and station. Sources: Seoul Metro; MTA; TfL; RATP; Tokyo Metro.'],[.39,.61,'Sources: Seoul Metro; MTA; TfL; RATP; Tokyo Metro. New York countdown based on our own observations at W 4 St.'],[.62,.86,'Illustration of a typical delay, based on our own observations at W 4 St. Displays may vary by line and station.']];
const t1=$('t1'),t2=$('t2'),t3=$('t3'),tf=$('tf'),boards=$('boards'),arL=$('arL'),arR=$('arR'),trA=$('trA'),trB=$('trB');
const ch=$('ch');
// ===== 전광판마다 따로 재생: 평소엔 흐리게 멈춰 있고, 마우스를 올리면 그 전광판만 원래 애니메이션 재생 =====
// (원래는 스크롤 하나로 다섯 개가 같이 진행됐음 — 백업: js/chapter-screens.backup-before-hover.js)
// 지연 장면(Train hasn't moved / 1 min → 4 min)은 빼고 평소 운행 부분만: 08:01 → 08:04쯤 (지연은 다음 장면에서)
const SPEED=50;          // 이야기 시간(초) / 실제 1초 → 1분이 1.2초마다 바뀜
const END=DELAY-5;       // 지연 시작 직전까지만
const LOOP=END+60;       // 끝에서 1초쯤 멈췄다가 처음부터 다시
const clk={seoul:0,ny:0,lon:0,par:0,tok:0};
let hov=null,last=null;
// 위쪽 본문: 올린 전광판의 도시 설명으로 바꿈 (안 올렸으면 기본 본문)
const copies=[...document.querySelectorAll('#station-7 .screens-copy')];
let copyT=null;
function showCopy(id){clearTimeout(copyT);copyT=setTimeout(()=>{for(const c of copies)c.classList.toggle('is-on',c.dataset.city===(id||''))},id?0:250)}   // 떠날 땐 살짝 기다림 (전광판 사이를 옮겨 갈 때 깜빡임 방지)
// ===== 2단계: 서울 · 뉴욕만 나란히 (뉴욕 조금 크게), 지연 애니메이션 자동 재생 + 본문 바뀜 =====
let phase=0,dclk=0;
const D_FROM=150,D_END=480,D_LOOP=D_END+80;   // 지연 장면: 08:03:30쯤부터 08:09까지, 끝에서 잠깐 멈춤
function layout(){   // 두 전광판 자리 계산 (boards 그룹 안 좌표)
 const sb=$('seoul').getBBox(),nb=$('ny').getBBox(),K=1.35,GAP=80;
 const total=sb.width+GAP+nb.width*K,x0=897-total/2;
 const UP=-70;   /* 2단계 그래픽 높이 (음수 = 위로) */
 const sx=x0-sb.x,sy=UP;
 const nx=x0+sb.width+GAP-nb.x*K,ny_=(sb.y+sb.height)-(nb.y+nb.height)*K+UP;   /* 아래(도시 이름) 줄 맞춤 */
 return {s:`translate(${sx}px,${sy}px)`,n:`translate(${nx}px,${ny_}px) scale(${K})`};
}
function setPhase(p){
 phase=p;ch.classList.toggle('delay',p===1);
 const L=p===1?layout():{s:'',n:''};
 for(const id of ['seoul','aS'])$(id).style.transform=L.s;
 for(const id of ['ny','aN'])$(id).style.transform=L.n;
 hov=null;for(const id of BIDS)$(id).classList.remove('on');
 dclk=0;lastMsg='';lastNY='';prevTop=null;
 showCopy(p===1?'delay':null);
 const srcEl=$('src');srcEl.textContent=SRCS[p===1?2:0][2];
}
$('step1').addEventListener('stepenter',()=>setPhase(0));
$('step2').addEventListener('stepenter',()=>setPhase(1));
for(const id of BIDS){const g=$(id);g.classList.add('screens-board');
 g.addEventListener('pointerenter',()=>{if(phase)return;hov=id;g.classList.add('on');showCopy(id)});
 g.addEventListener('pointerleave',()=>{if(phase)return;if(hov===id){hov=null;showCopy(null)}g.classList.remove('on')});}
for(const el of [t1,t2,t3,tf])el.setAttribute('opacity',0);   // 예전 SVG 글 (본문은 HTML .screens-head)
boards.setAttribute('opacity',1);
{const srcEl=$('src');srcEl.textContent=SRCS[0][2];srcEl.setAttribute('opacity',1);}
$('ann').setAttribute('opacity',1);
function renderDelay(now,dt){
 dclk+=dt*SPEED;if(D_FROM+dclk>D_LOOP)dclk=0;
 const s=Math.min(D_FROM+dclk,D_END);
 $('sClock').textContent=hm(s);
 const o=trainOff(s);trA.setAttribute('transform',`translate(${o} 0)`);trB.setAttribute('transform',`translate(${o*.9} 0)`);
 seoulMsg(s,now);
 {const x=529+o;$('aSl').setAttribute('x1',x);$('aSl').setAttribute('x2',x);$('aSd').setAttribute('cx',x);$('aSt').setAttribute('x',x+8)}
 $('nClock').textContent=hm(s);ny(s,now);
 $('aS').setAttribute('opacity',s>DELAY?1:0);$('aN').setAttribute('opacity',s>DELAY?1:0);
}
function render(now,dt){
 if(phase===1)return renderDelay(now,dt);
 for(const id of BIDS){if(hov===id){clk[id]+=dt*SPEED;if(clk[id]>LOOP)clk[id]=0}else clk[id]=0}
 const v=id=>Math.min(clk[id],END);
 const sS=v('seoul'),sN=v('ny');
 // Seoul
 $('sClock').textContent=hm(sS);
 const o=trainOff(sS);trA.setAttribute('transform',`translate(${o} 0)`);trB.setAttribute('transform',`translate(${o*.9} 0)`);
 seoulMsg(sS,hov==='seoul'?now:0);   /* 마우스 안 올렸을 땐 한국어/영어 바뀜도 멈춤 */
 {const x=529+o;$('aSl').setAttribute('x1',x);$('aSl').setAttribute('x2',x);$('aSd').setAttribute('cx',x);$('aSt').setAttribute('x',x+8)}
 $('aS').setAttribute('opacity',0);   /* 지연 설명은 다음 장면에서 */
 // New York
 $('nClock').textContent=hm(sN);ny(sN,hov==='ny'?now:0);   /* 안 올렸을 땐 두 번째 줄 바뀜도 멈춤 */
 $('aN').setAttribute('opacity',0);
 // London · Paris · Tokyo
 lon(v('lon'));$('lClock').textContent=hm(v('lon'));
 par(v('par'));$('pClock').textContent=hm(v('par'));
 tok(v('tok'));
}
function frame(ts){const dt=last===null?0:Math.min(.1,(ts-last)/1000);last=ts;render(ts,dt);requestAnimationFrame(frame)}
arR.addEventListener('click',()=>{const nx=ch.nextElementSibling;if(nx)nx.scrollIntoView({behavior:'smooth'});else scrollTo({top:ch.offsetTop+ch.offsetHeight,behavior:'smooth'});ch.dispatchEvent(new CustomEvent('chapter:next',{bubbles:true}))});
requestAnimationFrame(frame);
}

})();
