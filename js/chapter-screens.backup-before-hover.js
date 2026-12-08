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
function seoulMsg(s,now){const dep=s>=DEP,en=Math.floor(now/5500)%2===1;const key=dep+'_'+en;if(key===lastMsg)return;lastMsg=key;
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
 const rest=list.slice(1,4),k=Math.floor(now/4500)%Math.max(1,rest.length),b=rest[k];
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
const t1=$('t1'),t2=$('t2'),t3=$('t3'),tf=$('tf'),hint=$('hint'),boards=$('boards'),arL=$('arL'),arR=$('arR'),trA=$('trA'),trB=$('trB');
const ch=$('ch');
function progress(){return (window.chapterP&&window.chapterP.screens)||0}
let shown=0,last=null;
function render(p,now){
 const up=seg(p,.05,.11);
 t1.setAttribute('transform',`translate(0 ${26.5-253.5*up})`);t1.setAttribute('opacity',1-seg(p,.35,.38));
 hint.classList.toggle('show',p<.005);   /* Scroll to continue: The Race와 같은 안내 (styles.css .chapter-hint) */arL.setAttribute('opacity',1-seg(p,.03,.07));arL.style.pointerEvents=p<.05?'':'none';
 t2.setAttribute('opacity',seg(p,.38,.41)*(1-seg(p,.60,.63)));
 t3.setAttribute('opacity',seg(p,.67,.70)*(1-seg(p,.84,.87)));
 boards.setAttribute('opacity',seg(p,.08,.12)*(1-seg(p,.84,.87)));
 tf.setAttribute('opacity',seg(p,.88,.91));
 const ar=seg(p,.93,.96);arR.setAttribute('opacity',ar);arR.style.pointerEvents=ar>.5?'':'none';
 const s=storyS(p),sf=Math.min(s,DELAY);
 $('ann').setAttribute('opacity',seg(p,.655,.685)*(1-seg(p,.84,.87)));{const x=529+trainOff(s);$('aSl').setAttribute('x1',x);$('aSl').setAttribute('x2',x);$('aSd').setAttribute('cx',x);$('aSt').setAttribute('x',x+8)}for(const id of BIDS)$(id).setAttribute('opacity',.25+.75*emph(id,p));
 const so=SRCS.map(([a,b,txt])=>[seg(p,a,a+.02)*(1-seg(p,b-.02,b)),txt]).find(x=>x[0]>0);const srcEl=$('src');if(so){if(srcEl.textContent!==so[1])srcEl.textContent=so[1];srcEl.setAttribute('opacity',so[0])}else srcEl.setAttribute('opacity',0);
 $('sClock').textContent=hm(s);$('nClock').textContent=hm(s);
 const o=trainOff(s);trA.setAttribute('transform',`translate(${o} 0)`);trB.setAttribute('transform',`translate(${o*.9} 0)`);
 seoulMsg(s,now);ny(s,now);lon(sf);$('lClock').textContent=hm(sf);par(sf);$('pClock').textContent=hm(sf);tok(sf);
}
function frame(ts){const p=progress();const dt=last===null?0:Math.min(.1,(ts-last)/1000);last=ts;shown+=(p-shown)*Math.min(1,dt*8);if(Math.abs(p-shown)<1e-4)shown=p;render(shown,ts);requestAnimationFrame(frame)}
arR.addEventListener('click',()=>{const nx=ch.nextElementSibling;if(nx)nx.scrollIntoView({behavior:'smooth'});else scrollTo({top:ch.offsetTop+ch.offsetHeight,behavior:'smooth'});ch.dispatchEvent(new CustomEvent('chapter:next',{bubbles:true}))});
requestAnimationFrame(frame);
}

})();
