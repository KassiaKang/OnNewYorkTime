// The Race 장면 (race-and-screens/the-race.html에서 가져옴). 진행도: window.chapterP.race (0~1)
// 함수 이름(render, frame 등)이 사이트 다른 파일과 겹치지 않게 함수 하나로 감쌈
(function () {

{
const S=0.62,TOP=330,BOT=700,AW=614*S,RW=614*S,PW=(1639-557)*S,T=74,FPS=60;
const K={
 va:[[0,0],[1,0],[4.5,190],[6,200],[15.4,200],[15.7,250],[16.3,200],[60,200],[62,260],[64,360],[74,360]],
 vc:[[0,0],[6.5,0],[9.5,200],[12,200],[13,90],[16.8,90],[18.5,290],[21.5,290],[22.5,200],[74,200]],
 vr:[[0,0],[2.6,0],[6,220],[9.5,220],[10.5,190],[12,190],[13,100],[14.8,100],[15.6,0],[19.0,0],[20.0,400],[23.5,400],[24.5,200],[25,200],[25.6,110],[28.5,110],[29.2,345],[32.5,345],[33.5,200],[34.5,160],[37,160],[38,200],[40,200],[40.6,110],[43,110],[43.7,345],[46.5,345],[47.3,200],[48,160],[50.5,160],[51.2,200],[52,200],[52.6,110],[55,110],[55.7,345],[58.3,345],[59,200],[74,200]],
 vp:[[0,0],[16.6,0],[18,520],[40,520]]
};
function lerpK(k,t){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++){if(t<=k[i][0]){const[a,va]=k[i-1],[b,vb]=k[i];return va+(vb-va)*(t-a)/(b-a)}}return k[k.length-1][1]}
const N=T*FPS+1,A=new Float64Array(N),C=new Float64Array(N),R=new Float64Array(N),P=new Float64Array(N);
{let a=-AW-40,c=0,r=-RW-60,p=0;for(let i=0;i<N;i++){const t=i/FPS;A[i]=a;C[i]=c;R[i]=r;P[i]=p;const d=1/FPS;a+=lerpK(K.va,t)*d;c+=lerpK(K.vc,t)*d;r+=lerpK(K.vr,t)*d;p+=lerpK(K.vp,t)*d}}
const at=(arr,t)=>arr[Math.min(N-1,Math.max(0,Math.round(t*FPS)))];
function herm(t,t0,t1,p0,v0,p1){if(t<=t0)return null;const d=t1-t0,s=Math.min(1,(t-t0)/d),s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*p0+(s3-2*s2+s)*v0*d+(-2*s3+3*s2)*p1}
const E0=61,CE=68,RE=69.5;
const SIGX=at(R,15.6)+RW+30, P1=SIGX+50;
const camT=at(C,E0)+1000, span=PW, P2=camT+(1728-span)/2, REND=P2;
const camAt=t=>t<=E0?at(C,t):herm(t,E0,CE,at(C,E0),200,camT);
const repAt=t=>t<=E0?at(R,t):herm(t,E0,RE,at(R,E0),200,REND);
const $=id=>document.getElementById('race-'+id);
const tr=$('tracks');
tr.insertAdjacentHTML('beforeend','<rect x="-200" width="2128" height="1117" fill="url(#race-sl)"/>');
for(const y of [TOP,BOT])tr.insertAdjacentHTML('beforeend',`<rect x="-200" y="${y-7.5*S}" width="2128" height="14" fill="#4F2015" fill-opacity=".94"/>`);   /* 선로: 윗선은 그대로(기차가 올라탄 높이), 아래로 두껍게 */
const pat=$('sl');
const caps=[
 [14.4,21.5,'A','Signals','23% of interlockings rated poor or marginal'],
 [14.4,21.5,'R','Signals','52 miles modernized (2023)'],
 [26.2,34.6,'A','Railcars','1,500 of 6,540 cars due for replacement within 5 years (as of 2023)'],
 [26.2,34.6,'R','Railcars','1,500 new cars planned by 2029'],
 [39.4,47.6,'A','Power','1 in 3 substations with a backlog of major repairs'],
 [39.4,47.6,'R','Power','Substation repairs doubled in 2020–2024'],
 [52.8,59.8,'A','Communications','1988–1990, when most fiber cable was installed'],
 [52.8,59.8,'R','Communications','20% of old fiber slated for replacement']];
const SRC={Signals:'Source: MTA 20-Year Needs Assessment (2023)',Railcars:'Sources: MTA 20-Year Needs Assessment (2023); MTA 2025–2029 Capital Plan',Power:'Source: MTA 20-Year Needs Assessment (2023)',Communications:'Source: MTA 20-Year Needs Assessment (2023)'};
const rough=[[13.6,17.2],[23,33],[37,46.2],[50,58.6],[62,68]];
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const win=(t,a,b,f=.4)=>Math.min(sm((t-a)/f),sm((b-t)/f));
const roughAt=t=>Math.max(0,...rough.map(([a,b])=>win(t,a,b,.6)));
function setCap(g,label,stat){if(g.dataset.k===stat)return;const l=g.querySelector('.l'),s=g.querySelector('.s'),r=g.querySelector('rect');g.dataset.k=stat;l.textContent=label;s.textContent=stat;l.setAttribute('x',20);l.setAttribute('y',31);s.setAttribute('x',20);s.setAttribute('y',62);const w=Math.max(l.getComputedTextLength(),s.getComputedTextLength())+40;r.setAttribute('width',w);r.setAttribute('height',80);g.dataset.w=w}
const ag=$('ag'),agJ=$('agJ'),rp=$('rp'),rpJ=$('rpJ'),pl=$('plat'),sg=$('sig'),red=$('red'),zm=$('zm'),anim=$('anim'),intro=$('intro');
const wins=[...ag.querySelectorAll('.win')],ledbg=ag.querySelector('.ledbg'),ledn=ag.querySelector('.ledn'),ledb=ag.querySelector('.ledb');
const door=ag.querySelector('.door'),dpan=ag.querySelector('.dpan');
const ch=[0,1,2,3].map(i=>$('c'+i)),cx=[1290,1366,1460,1527];
let lastLit=null;
function lit(t){if(t>=38&&t<40.2)return Math.sin(t*41)+Math.sin(t*23)>-.2;if(t>=40.2&&t<43.3)return false;if(t>=43.3&&t<46)return Math.sin(t*37)+Math.sin(t*19)>(.9-(t-43.3)*.6);return true}
function led(t){if(t<47.5)return 0;if(t<52.2)return 1;if(t<53.2)return Math.sin(t*40)>0?1:2;if(t<57.6)return 2;if(t<58.2)return Math.sin(t*44)>0?1:2;return 1}
function doorW(t){if(t<25.2||t>32.9)return 0;if(t<25.7)return 37*sm((t-25.2)/.5);if(t<26.6)return 37;if(t<31.6){const u=t-26.6;return 37*(.45+.55*Math.abs(Math.sin(u*2.4+Math.sin(u*5)*.4)))}if(t<32.4)return 37;return 37*(1-sm((t-32.4)/.5))}
function render(t){
 const cam=camAt(t);
 pat.setAttribute('patternTransform',`translate(${-cam % (83*S)} 0)`);
 const ax=at(A,t)-cam,r=roughAt(t),run=Math.min(1,(at(A,t+.02)-at(A,t))/(200/FPS*1.2)||0);
 const dy=-(r*(2.4*Math.abs(Math.sin(t*17))+1.4*Math.abs(Math.sin(t*29+1)))+.7*run*Math.abs(Math.sin(t*13)));
 ag.setAttribute('transform',`translate(${ax} ${TOP-5}) scale(${S})`);
 agJ.setAttribute('transform',`translate(0 ${dy/S}) rotate(${r*.6*Math.sin(t*11)} 307 0)`);
 const L=lit(t);if(L!==lastLit){for(const w of wins)w.setAttribute('fill',L?'#FFF7D4':'#3C3C3C');lastLit=L}
 const ls=led(t);ledbg.setAttribute('fill',ls?'#141414':'#D9D9D9');ledn.setAttribute('opacity',ls===1?1:0);ledb.setAttribute('opacity',ls===2?1:0);
 const w=doorW(t);if(w>.5){door.style.display='';dpan.setAttribute('transform',`translate(${-w} 0)`)}else door.style.display='none';
 const rx=repAt(t)-cam,pitch=t>14.9&&t<16.4?2.2*Math.sin(Math.PI*(t-14.9)/1.5)*Math.exp(-(t-14.9)*1.2):0;
 rp.setAttribute('transform',`translate(${rx} ${BOT-5}) scale(${S})`);
 rpJ.setAttribute('transform',`rotate(${pitch} 614 0) translate(0 ${-.6*Math.abs(Math.sin(t*12))/S})`);
 sg.setAttribute('transform',`translate(${SIGX-cam} ${BOT-5}) scale(${S})`);
 red.setAttribute('fill',[[14.2,14.5],[14.8,15.1],[15.4,15.7],[15.9,22]].some(([a,b])=>t>=a&&t<b)?'#E5402F':'#D9D9D9');
 const end=t>=40;pl.style.display=end?'':'none';
 pl.setAttribute('transform',`translate(${P2-cam} ${BOT-5}) scale(${S})`);
 const gA=$('capA'),gR=$('capR');gA.setAttribute('opacity',0);gR.setAttribute('opacity',0);const src=$('src');src.setAttribute('opacity',0);
 for(const [a,b,k,l,s] of caps){if(t<a||t>b)continue;const g=k==='A'?gA:gR;setCap(g,l,s);const o=win(t,a,b,.5),cw=+g.dataset.w;
  let x=280,y=k==='A'?TOP-158-48-80:BOT-5-158-48-80;
  if(k==='R'){if(src.textContent!==SRC[l])src.textContent=SRC[l];src.setAttribute('opacity',o)}g.setAttribute('opacity',o);g.setAttribute('transform',`translate(${x} ${y+(1-o)*14})`)}
 const z=sm((t-69.5)/3.2),k=1+1.3*z,zx=P2-cam+PW/2,zy=BOT-75,tx=zx+(864-zx)*z,ty=zy+(437-zy)*z;
 zm.setAttribute('transform',`translate(${tx} ${ty}) scale(${k}) translate(${-zx} ${-zy})`);
}
const hint=$('hint'),sec=$('race'),arL=$('arL'),arR=$('arR');
arR.addEventListener('click',()=>{if(shown<72.7)return;const nx=sec.nextElementSibling;if(nx)nx.scrollIntoView({behavior:'smooth'});else scrollTo({top:sec.offsetTop+sec.offsetHeight,behavior:'smooth'});sec.dispatchEvent(new CustomEvent('race:next',{bubbles:true}))});let shown=0,target=0,last=null,ready=false,drawn=null;
function progress(){return (window.chapterP&&window.chapterP.race)||0}
/* ===== 끝 장면: 승강장 네 사람이 방방 뛰면서 게임 캐릭터 같은 높은 목소리로 툴툴 (rootfolder/sound/crowd_tiny.mp3, 7초 반복)
   승강장이 보이는 동안만 반복, 나가면 서서히 꺼짐 ===== */
const CROWD_VOL=.6, FADE=.5;
let crowdA=null,crowdOn=false,crowdFade=null;
function crowdStart(){
 if(!crowdA){crowdA=new Audio('rootfolder/sound/crowd_tiny.mp3');crowdA.loop=true}
 clearInterval(crowdFade);crowdA.volume=0;crowdA.currentTime=0;crowdA.play().catch(()=>{});
 crowdFade=setInterval(()=>{crowdA.volume=Math.min(CROWD_VOL,crowdA.volume+CROWD_VOL/(FADE*20));if(crowdA.volume>=CROWD_VOL)clearInterval(crowdFade)},50);
}
function crowdStop(){
 if(!crowdA)return;clearInterval(crowdFade);
 crowdFade=setInterval(()=>{crowdA.volume=Math.max(0,crowdA.volume-CROWD_VOL/(FADE*20));if(crowdA.volume<=0){clearInterval(crowdFade);crowdA.pause()}},50);
}
function crowdCheck(){
 const here=typeof stations!=='undefined'&&stations[station]&&stations[station].id==='station-2'&&!document.body.classList.contains('intro-open');
 // 기차가 역에 다 도착한 뒤(장면 시간 RE=69.5초, 수리 열차 멈춤)에만 — 그리고 승강장 사람들이 창문 안에 보일 때
 let seen=false;
 if(ready&&here&&shown>=RE-.3){const r=$('c0').getBoundingClientRect(),w=sec.getBoundingClientRect();seen=r.width>0&&r.left<w.right-r.width&&r.right>w.left}
 const on=seen;
 if(on!==crowdOn){crowdOn=on;on?crowdStart():crowdStop()}
}
function frame(ts){
 const p=progress();
 const textOut=sm((p-.04)/.05);
 const go=Math.max(p,(window.chapterT&&window.chapterT.race)||0)>0.005;
 intro.classList.toggle('gone',go);   /* 시작 글: 넘기면 Station 3 표지판처럼 위로 올라가 사라짐 (styles.css .chapter-intro.gone) */
 anim.classList.toggle('on',go);
 hint.classList.toggle('show',!go);   /* Keep scrolling: 시작 글과 함께 보이고, 넘기면 사라짐 */      /* 선로 · 기차: 글이 올라가면서 시간에 맞춰 fade in (styles.css #race-anim) — 스크롤 양과 상관없이 부드럽게 */
 const introA=1-textOut,endA=sm((shown-72.7)/.8);arL.setAttribute('opacity',introA);arL.style.pointerEvents=introA>.05?'':'none';const ra=endA;arR.setAttribute('opacity',ra);arR.style.pointerEvents=ra>.05?'':'none';
 target=Math.max(0,Math.min(1,(p-.02)/.96))*T;   /* 시작 글 바로 뒤부터 기차가 움직임 (js/chapters.js의 R()과 같은 식) */
 const dt=last===null?0:Math.min(.1,(ts-last)/1000);last=ts;
 shown+=(target-shown)*Math.min(1,dt*7);if(Math.abs(target-shown)<.002)shown=target;
 if(ready&&shown!==drawn){render(shown);drawn=shown}   /* 바뀐 게 없으면 다시 안 그림 (렉 줄이기) */
 crowdCheck();
 requestAnimationFrame(frame)}
(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{for(const g of [$('capA'),$('capR')])g.dataset.k='';ready=true;drawn=null});
requestAnimationFrame(frame);
}

})();
