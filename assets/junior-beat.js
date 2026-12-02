'use strict';
// 低学年「まなびビート」。学ぶ内容のしくみが、そのまま譜面と音楽になる。
//  cycle: 1しょうせつ＝1ねん。はりが きせつを まわり、その きせつの 拍で タップ。
//  grow : そだつ じゅんばん＝きょくが そだつ じゅんばん。せいかいで がっきが ふえる。
//  words: えらんだ あいさつを、ことばの リズム（1おん＝1タップ）で たたく。
let ELEMENT_SONG=JUNIOR_LESSONS[0],ELEMENTS=ELEMENT_SONG.items;
SONGS.splice(0,SONGS.length,...JUNIOR_LESSONS);song=SONGS[0];
$('#diff').innerHTML='<span class="lab-pill">← ↓ ↑ → で あそぶ</span>';
$('.select-heading small').textContent='こえと えで、まなぼう';
$('.title-tag').textContent='しぜんと くらしを、リズムで はっけん。';
$('.logo .l1').textContent='コスミーと いっしょ';
$('.logo .l2').innerHTML='<span>まなび</span><br>ビート！';
$('.logo .l3').textContent='しぜん・くらし・はっけん';
$('.tap').textContent='タップで はじめよう';
$('.selL h2').innerHTML='<small>こえと えで あそぼう</small>きょくを えらぼう';
$('.select-heading span').textContent='なにを まなぶ？';
$('.controls-hint').textContent='← ↓ ↑ → で えらぶ・たたく ／ がめんを タップでも あそべるよ';
$('.original-link').textContent='ほかの がくしゅう';$('.original-link').href='test-rhythm-lab.html';
$('#pResume').textContent='つづける';$('#pRetry').textContent='はじめから';$('#pQuit').textContent='きょくを えらぶ';$('#pause h2').textContent='ひとやすみ';
const elementProgress=store.get('junior_progress_v1',{}),elementAudio={};
let elementLoading=null,elementLaunch=0;
const SEASON_COL=['#ffc3dc','#8fe0ff','#ffbe73','#e6f0ff'],SEASON_TINT=['#ffb3d118','#7fd8ff18','#ffa04018','#ffffff22'];
const LAYER_NAMES=['ドン','チッ','ブン','キラ'];
const STAGE_RATIO=[1,1.26,1.5,2];
const identity=[0,1,2,3],swapped=[2,3,0,1];
const shuffle=xs=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const seasonAt=b=>((Math.round(b)-4)%4+4)%4;
const moraFreq=(s,j)=>s.root*2*[1.5,1.26,1.12,1.26,1,1][j%6];

const elementIntro=document.createElement('div');elementIntro.id='elementIntro';elementIntro.className='ov';
function juniorLength(s){const sec=buildChart(s).end;return sec<75?'やく 1ぷん':'やく 1ぷんはん'}
function renderJuniorIntro(){
 elementIntro.innerHTML=`<div class="prediction-card element-intro"><span class="eyebrow">しょうがく 1・2ねんせい / ${juniorLength(ELEMENT_SONG)}</span><h2>${ELEMENT_SONG.title}</h2><p class="learning-goal">きょうの めあて<br><strong>${ELEMENT_SONG.goal}</strong></p><div class="element-reference">${ELEMENTS.map(e=>`<div><img src="assets/junior/${e.key}.png" alt=""><span>${e.symbol}</span></div>`).join('')}</div><p class="junior-hook-intro">${ELEMENT_SONG.hook}</p><p class="junior-steps">${ELEMENT_SONG.howto}</p><p>こたえは いそがなくても だいじょうぶ！</p><p id="elementAudioStatus" aria-live="polite">おとを だして あそぼう。</p><div class="btns"><button class="btn" id="elementBack">もどる</button><button class="btn main" id="elementGo">こえを きいて スタート</button></div></div>`;
 $('#elementBack').onclick=()=>{elementLaunch++;toSelect()};$('#elementGo').onclick=beginJunior;
}
document.body.append(elementIntro);
function loadElementAudio(){
 if(elementLoading)return elementLoading;
 elementLoading=Promise.all(ELEMENTS.flatMap(e=>['name','pair'].map(async kind=>{const key=e.key+'-'+kind,r=await fetch('assets/junior/'+key+'.wav');if(!r.ok)throw Error('audio '+r.status);elementAudio[key]=await ac.decodeAudioData(await r.arrayBuffer())}))).catch(e=>{elementLoading=null;throw e});return elementLoading;
}
const beforeElementStart=startSong;
startSong=function(s){
 document.body.dataset.lesson=s.lab;
 if(s.lab!=='elements')return beforeElementStart(s);
 ELEMENT_SONG=s;ELEMENTS=s.items;elementLoading=null;renderJuniorIntro();
 elementLaunch++;if(P){P.ended=true;P.bus.disconnect()}held.fill(false);ptrLane.clear();song=s;
 $('#elementAudioStatus').textContent='おとを だして あそぼう。';$('#elementGo').disabled=false;setMode('elementIntro');
};
async function beginJunior(){
 const ticket=++elementLaunch;$('#elementGo').disabled=true;$('#elementAudioStatus').textContent='こえを じゅんび しているよ…';
 try{ensureAudio();await loadElementAudio();if(ticket!==elementLaunch||mode!=='elementIntro')return;
  juniorStart(ELEMENT_SONG);
  for(const cue of P.cues){const buf=elementAudio[ELEMENTS[cue.element].key+'-'+cue.kind],src=ac.createBufferSource();src.buffer=buf;const volume=ac.createGain();volume.gain.value=1.5;src.connect(volume).connect(P.bus);
   // alignEnd: ことばの おわり（きせつの なまえ）が、その きせつの 拍に ぴったり かさなる。
   src.start(Math.max(ac.currentTime,P.t0+cue.t-(cue.alignEnd?Math.max(0,buf.duration-.4):0)))}
  P.bus.gain.value=.65;
 }catch(e){$('#elementAudioStatus').textContent='こえが よみこめなかったよ。もういちど おしてね。';$('#elementGo').disabled=false}
}

/* ===== 譜面：しくみごとに ちがう ===== */
function chartResult(s,notes,opp,cues,bounds,firsts,lastBeat,mappings,demo,extra={}){
 const beat=60/s.bpm,total=Math.ceil(lastBeat)+6;
 return{beat,notes,opp,cues,phrases:[],bounds,firsts,demo,mappings,total,end:total*beat,mora:[],...extra};
}
function cycleChart(s){
 const beat=60/s.bpm,notes=[],opp=[],cues=[],demo=[],bounds=[],firsts=[];
 // お手本：はる・なつ・あき・ふゆ を、それぞれ じぶんの 拍で。
 [8,13,18,23].forEach((b,el)=>{opp.push({t:b*beat,b,lane:el,element:el,fired:false,len:0});cues.push({t:b*beat,element:el,kind:'pair',alignEnd:true});demo.push({el,from:b-2.6,to:b+2.4})});
 let bound=24,last=0;
 [1,2,3].forEach(phase=>{
  if(phase>1)bound=last+1.5;bounds.push(bound);let q=bound+(phase===3?3:.5);firsts.push(q);
  (phase===1?identity:shuffle(identity)).forEach(el=>{
   // ② はりに あわせる れんしゅう。③④ は まる 1ねん（4拍）の あいだ、どの きせつでも えらべる。
   const c0=Math.ceil(q+3.2);let tb=c0;while(seasonAt(tb)!==el)tb++;
   const c1=phase===1?tb:c0+3;
   notes.push({t:tb*beat,b:tb,q,c0,c1,lane:el,element:el,phase,ws:(c0-.5)*beat,we:(c1+.5)*beat,showTo:(c1+.5)*beat,done:false,answer:null});
   cues.push({t:q*beat,element:el,kind:'name'});last=c1;q=c1+1.1;
  });
 });
 return chartResult(s,notes,opp,cues,bounds,firsts,last,[identity,identity,identity,identity],demo);
}
function growChart(s){
 const beat=60/s.bpm,notes=[],opp=[],cues=[],demo=[];
 identity.forEach(el=>{const b=4+el*4;opp.push({t:b*beat,b,lane:el,len:0,fired:false,element:el});cues.push({t:b*beat,element:el,kind:'pair'});demo.push({el,from:b,to:b+4})});
 // そだつ じゅんばんは いつも おなじ。④では ボタンの ばしょだけ かわる。
 [1,2,3].forEach(phase=>{
  const start={1:24,2:44,3:68}[phase],mapping=phase===3?swapped:identity;
  identity.forEach((el,i)=>{const b=start+i*4;
   notes.push({t:b*beat,b,q:b-3.4,lane:mapping.indexOf(el),element:el,phase,ws:b*beat-1.1,we:b*beat+1.1,showTo:(b+.5)*beat,done:false,answer:null});
   cues.push({t:(b-3.4)*beat,element:el,kind:phase===1?'pair':'name'});
  });
 });
 return chartResult(s,notes,opp,cues,[20,40,60],[20.6,40.6,64.6],80,[identity,identity,identity,swapped],demo);
}
function wordsChart(s){
 const beat=60/s.bpm,notes=[],opp=[],cues=[],demo=[],mora=[],bounds=[],firsts=[];
 s.items.forEach((e,el)=>{const b0=4+el*6;cues.push({t:b0*beat,element:el,kind:'pair'});demo.push({el,from:b0,to:b0+6});
  e.mora.forEach((k,j)=>{const b=b0+3+j*.5;opp.push({t:b*beat,b,lane:el,element:el,kana:j,fired:false,len:0,freq:moraFreq(s,j)})})});
 let bound=28,last=0;
 [1,2,3].forEach(phase=>{
  if(phase>1)bound=Math.ceil(last+1);bounds.push(bound);let q=bound+(phase===3?3.6:.6);firsts.push(q);
  const mapping=phase===3?swapped:identity;
  (phase===1?identity:shuffle(identity)).forEach(el=>{
   const e=s.items[el],b=q+3.4,n={t:b*beat,b,q,lane:mapping.indexOf(el),element:el,phase,ws:b*beat-1.1,we:b*beat+.3,showTo:(b+e.mora.length*.5+.6)*beat,done:false,answer:null,mora:[]};
   notes.push(n);cues.push({t:q*beat,element:el,kind:'name'});
   e.mora.slice(1).forEach((k,j)=>{const m={t:(b+(j+1)*.5)*beat,b:b+(j+1)*.5,kana:j+1,parent:n,done:false,hit:false};n.mora.push(m);mora.push(m)});
   last=b+(e.mora.length-1)*.5;q=b+2.6;
  });
 });
 return chartResult(s,notes,opp,cues,bounds,firsts,last,[identity,identity,identity,swapped],demo,{mora});
}
const beforeElementChart=buildChart;
buildChart=function(s,d){
 if(s.lab!=='elements')return beforeElementChart(s,d);
 return {cycle:cycleChart,grow:growChart,words:wordsChart}[s.mechanic](s);
};

/* ===== 音楽：しくみが 伴奏を きめる ===== */
const sing=voice;
function seasonSound(dest,t,k,c){
 if(k===0){osc(dest,t,c.f*4,'sine',.07,.35,.005);osc(dest,t+.09,c.f*5.04,'sine',.05,.35,.005)}            // はる：ふわっと チャイム
 else if(k===1){for(let i=0;i<8;i++)nz(dest,t+i*.04,'bandpass',4800,.07,.028)}                              // なつ：ジジジ（せみ）
 else if(k===2){osc(dest,t,520,'triangle',.16,.07,.002);osc(dest,t+.11,390,'triangle',.12,.08,.002)}       // あき：ころん（どんぐり）
 else{osc(dest,t,c.f*6,'sine',.06,.9,.003);osc(dest,t,c.f*8.4,'sine',.025,.6,.003);nz(dest,t,'highpass',9000,.03,.25)} // ふゆ：シャン（すず）
}
function scheduleJuniorMusic(s){
 const b=P.bus,t0=P.t0,beat=P.beat,total=P.total,m=s.mechanic;
 if(m==='grow'){
  P.layers=identity.map(()=>{const gn=ac.createGain();gn.gain.setValueAtTime(0,ac.currentTime);gn.connect(b);return gn});
  for(const n of P.opp)P.layers[n.element].gain.setValueAtTime(1,t0+n.t);
  for(const bd of P.bounds)for(const l of P.layers)l.gain.setValueAtTime(0,t0+bd*beat);
 }
 for(let i=0;i<total;i++){const t=t0+i*beat;
  if(i<4){wood(b,t,i===3?.5:.35);continue}
  if(i>=total-4){if(i===total-4){kick(b,t);const c=chordAt(s,i);[1,1.26,1.5,2].forEach(r=>osc(b,t,c.f*2*r,'triangle',.08,1.6,.01))}continue}
  const c=chordAt(s,i-4);
  if(m==='grow'){
   const L=P.layers;wood(b,t,.12);
   kick(L[0],t);
   hat(L[1],t,.09);hat(L[1],t+beat/2,.06);
   for(let k=0;k<2;k++)osc(L[2],t+k*beat/2,c.f/2*(k?2:1),'triangle',.22,beat*.4,.01);
   if((i-4)%4===0)[1,c.minor?1.189:1.26,1.5].forEach(r=>osc(L[3],t,c.f*r,'sine',.06,beat*3.6,.08));
   osc(L[3],t+beat/2,c.f*4*STAGE_RATIO[i%4],'sine',.035,.25,.005);
  }else{
   kick(b,t);if(i%2)snare(b,t);hat(b,t,.06);hat(b,t+beat/2,.04);
   for(let k=0;k<2;k++)osc(b,t+k*beat/2,c.f/2*(k?2:1),'triangle',.18,beat*.4,.01);
   if((i-4)%4===0)[1,c.minor?1.189:1.26,1.5].forEach(r=>osc(b,t,c.f*r,'sine',.04,beat*3.6,.08));
   if(m==='cycle')seasonSound(b,t,seasonAt(i),c);
  }
 }
 if(m==='words')for(const n of P.opp)sing(b,t0+n.t,n.freq,.14,'opp');
}
function juniorStart(s){
 ensureAudio();song=s;if(P&&P.bus)P.bus.disconnect();
 const C=buildChart(s,diff);
 P={...C,t0:ac.currentTime+1,bus:bus(.9),health:.5,score:0,combo:0,maxCombo:0,cnt:[0,0,0,0],miss:0,broke:0,pops:[],sparks:[],
  strumFlash:[-9,-9,-9,-9],oppFlash:[-9,-9,-9,-9],pl:{lane:-1,t:-9,miss:-9,hold:false},op:{lane:-1,t:-9,hold:0},holdNote:[null,null,null,null],vo:[null,null,null,null],
  cam:0,ended:false,lastHitLane:2,elementFeedback:null,grow:[[],[],[],[]],moraHit:0,tapFlash:-9};
 scheduleJuniorMusic(s);setMode('play');
}
const beforeElementVoice=voice;
voice=function(dest,t,f,dur,who){if(song.lab==='elements'&&who==='opp')return null;return beforeElementVoice(dest,t,f,dur,who)};

/* ===== 判定 ===== */
function elementPhase(t=heard()){const b=t/P.beat;let p=0;P.bounds.forEach((bd,i)=>{if(b>=bd)p=i+1});return p}
function elementMap(t=heard()){return P.mappings[elementPhase(t)]}
function rhythmHit(delta,lane){
 const now=performance.now(),wi=WIN.findIndex(w=>delta<=w[0]);P.strumFlash[lane]=now;P.tapFlash=now;
 if(wi<0){P.miss++;P.combo=0;P.pl.miss=now;P.pops.push({text:'リズム ずれた',color:'#ff9e7a',born:now});return false}
 const w=WIN[wi];P.cnt[wi]++;P.score+=w[3];P.combo++;P.maxCombo=Math.max(P.maxCombo,P.combo);P.pops.push({text:w[1],color:w[2],born:now});
 P.pl={lane,t:now,miss:P.pl.miss,hold:false};P.lastHitLane=lane;
 for(let i=0;i<8;i++)P.sparks.push({lane,a:Math.random()*6.28,v:120+Math.random()*160,born:now});
 return true;
}
function unlockLayer(i){P.layers[i].gain.setTargetAtTime(1,ac.currentTime,.03)}
function elementAnswer(n,lane,t){
 const m=song.mechanic;let chosen,delta,freq;
 if(m==='cycle'){
  // こたえは「いつ たたいたか」。いちばん ちかい 拍の きせつを えらんだことになる。
  const bt=Math.min(n.c1,Math.max(n.c0,Math.round(t/P.beat)));chosen=seasonAt(bt);delta=Math.abs(t-bt*P.beat);freq=song.root*2*STAGE_RATIO[chosen];
 }else{chosen=P.mappings[n.phase][lane];delta=Math.abs(t-n.t);freq=m==='grow'?song.root*2*STAGE_RATIO[chosen]:moraFreq(song,0)}
 const correct=chosen===n.element;n.done=true;
 const onBeat=rhythmHit(delta,lane);sing(P.bus,ac.currentTime,freq,.18,'pl');
 n.answer={chosen,correct,onBeat};
 if(m==='grow'){P.grow[n.phase][n.element]=correct;if(correct)unlockLayer(n.element)}
 const sym=ELEMENTS[n.element].symbol;
 P.elementFeedback={text:correct?'せいかい！':m==='cycle'?`それは ${ELEMENTS[chosen].symbol}。こたえは ${sym}`:`${sym} だよ`,correct,until:performance.now()+1600};
}
function hitMora(x,lane,t){x.done=true;x.hit=rhythmHit(Math.abs(t-x.t),lane);if(x.hit)P.moraHit++;sing(P.bus,ac.currentTime,moraFreq(song,x.kana),.14,'pl')}
const beforeElementPress=press;
press=function(lane){
 if(song.lab!=='elements'||mode!=='play'||!P||P.ended)return beforeElementPress(lane);
 held[lane]=true;P.strumFlash[lane]=performance.now();
 const t=judgeTime(),open=P.notes.find(n=>!n.done&&t>=n.ws&&t<=n.we);
 if(open)return elementAnswer(open,lane,t);
 const x=P.mora.filter(x=>!x.done&&Math.abs(x.t-t)<=.16).sort((a,b)=>Math.abs(a.t-t)-Math.abs(b.t-t))[0];
 if(x)hitMora(x,lane,t);
};
const beforeElementAuto=autoJudge;
autoJudge=function(){
 if(song.lab!=='elements')return beforeElementAuto();
 const t=judgeTime(),st=heard(),now=performance.now();
 for(const n of P.notes)if(!n.done&&t>n.we){n.done=true;P.miss++;P.combo=0;n.answer={chosen:null,correct:false,onBeat:false};if(song.mechanic==='grow')P.grow[n.phase][n.element]=false;P.elementFeedback={text:`${ELEMENTS[n.element].symbol} だよ`,correct:false,until:now+1300}}
 for(const x of P.mora)if(!x.done&&t-x.t>.16){x.done=true;P.miss++;P.combo=0}
 for(const n of P.opp)if(!n.fired&&st>=n.t){n.fired=true;P.op={lane:n.lane,t:now,hold:0};P.oppFlash[n.lane]=now;if(song.mechanic==='grow')P.grow[0][n.element]=true}
};

/* ===== 描画 ===== */
function drawKaraoke(e,said,x,y,size){
 const n=e.mora.length,step=size*1.15;
 e.mora.forEach((k,j)=>{const st=said[j],cx=x+(j-(n-1)/2)*step;
  g.fillStyle=st===true?'#b8ff50':st===false?'#d9dde8':'#ffffff';g.strokeStyle='#4f79bc';g.lineWidth=3;g.beginPath();g.arc(cx,y,size*.5,0,7);g.fill();g.stroke();
  text(k,cx,y+1,`900 ${Math.round(size*.55)}px "Zen Maru Gothic"`,'#3d5c9e','center',0)});
}
function drawCycle(st,b,phase,top,bottom,active,demo){
 const R=Math.max(60,Math.min(W*.32,(bottom-top)/2-14)),cx=W/2,cy=top+(bottom-top)/2,hidden=phase===3,now=performance.now();
 const cur=b>=4?seasonAt(b):0,open=active&&st>=active.ws&&!active.done;
 if(open){g.strokeStyle='#ffcf49';g.lineWidth=10;g.globalAlpha=.5+.3*Math.sin(now/120);g.beginPath();g.arc(cx,cy,R+9,0,7);g.stroke();g.globalAlpha=1}
 for(let k=0;k<4;k++){
  const a0=-Math.PI*.75+k*Math.PI/2,mid=a0+Math.PI/4,flash=demo&&demo.el===k?clamp01(1-(now-P.oppFlash[k])/600):0;
  g.fillStyle=SEASON_COL[k];g.globalAlpha=hidden?.6:(k===cur&&b>=4)||flash?1:.5;
  g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R*(1+.06*flash),a0,a0+Math.PI/2);g.closePath();g.fill();g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=4;g.stroke();
  const ix=cx+Math.cos(mid)*R*.6,iy=cy+Math.sin(mid)*R*.6,el=ELEMENTS[k];
  if(phase<=1&&el.image.complete){const sz=R*.4;g.drawImage(el.image,ix-sz/2,iy-sz*.62,sz,sz)}
  text(el.symbol,ix,iy+(phase<=1?R*.2:0),`900 ${Math.round(R*(phase<=1?.13:.17))}px "Zen Maru Gothic"`,'#3d5c9e','center',0);
  // ② では こたえの きせつを ひからせて おしえる
  if(phase===1&&active&&!active.done&&active.element===k){g.strokeStyle='#ff8ed0';g.lineWidth=7;g.setLineDash([10,7]);g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R-4,a0,a0+Math.PI/2);g.closePath();g.stroke();g.setLineDash([])}
 }
 if(!hidden){const ang=-Math.PI/2+Math.max(0,b-4)*Math.PI/2;g.strokeStyle='#4665a9';g.lineWidth=Math.max(6,R*.05);g.lineCap='round';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(ang)*R*.86,cy+Math.sin(ang)*R*.86);g.stroke();g.lineCap='butt'}
 const tk=clamp01(1-(now-P.tapFlash)/250);
 g.fillStyle='#fff';g.strokeStyle='#4665a9';g.lineWidth=4;g.beginPath();g.arc(cx,cy,R*(.24+.04*tk),0,7);g.fill();g.stroke();
 text(hidden?'？':open?'タップ！':'',cx,cy,`900 ${Math.round(R*(hidden?.2:.11))}px "Zen Maru Gothic"`,open?'#ff5fae':'#4665a9','center',0);
 return{cy,R};
}
function drawGrowMeter(phase,y,boxW){
 const cell=Math.min(86,boxW/4),x0=W/2-cell*1.5,sz=cell*.56,row=P.grow[phase];
 text('せいかいで がっきが ふえる！',W/2,y,`900 ${W<H?12:15}px "Zen Maru Gothic"`,'#fff4cf','center',4);
 for(let i=0;i<4;i++){const x=x0+i*cell,cy=y+14+sz/2,st=row[i],e=ELEMENTS[i];
  g.fillStyle=st===true?'#e9ffd0':'#f3f7ffcc';g.strokeStyle=st===true?'#7bd23a':st===false?'#c3cad8':'#adcff2';g.lineWidth=st===true?4:2;g.beginPath();g.roundRect(x-cell*.42,cy-sz/2-4,cell*.84,sz+30,10);g.fill();g.stroke();
  g.globalAlpha=st===true?1:.35;if(e.image.complete)g.drawImage(e.image,x-sz/2,cy-sz/2,sz,sz);g.globalAlpha=1;
  text(st===false?'…':LAYER_NAMES[i],x,cy+sz/2+12,`900 ${W<H?11:14}px "Zen Maru Gothic"`,st===true?'#3f8f12':'#8aa0c2','center',0);
  if(i<3)text('→',x+cell*.5,cy,'900 14px sans-serif','#fff','center',3);
 }
}
const beforeElementFrame=playFrame;
playFrame=function(){
 if(song.lab!=='elements')return beforeElementFrame();
 if(mode==='play'&&!P.ended)autoJudge();
 const st=heard(),beat=P.beat,b=st/beat,phase=elementPhase(st),mapping=elementMap(st),portrait=W<H,short=!portrait&&H<520,now=performance.now(),m=song.mechanic;   // short＝横長スマホ
 const pulse=Math.exp(-Math.max(0,st-Math.floor(st/beat)*beat)*7);
 labBaseStage(st,pulse,0);
 g.fillStyle=m==='cycle'&&phase<3&&b>=4?SEASON_TINT[seasonAt(b)]:'#d6f2ff22';g.fillRect(0,0,W,H);
 const cs=Math.min(H*.22,W*.22),ob=clamp01(1-(now-Math.max(...P.oppFlash))/250);
 [[art[ELEMENT_SONG.character],W*.15,ob],[art.green,W*.85,clamp01(1-(now-P.tapFlash)/250)]].forEach(([im,x,k])=>{if(im.complete)g.drawImage(im,x-cs/2,H*.75-cs*(1+.08*k),cs,cs*(1+.08*k))});
 const judged=P.notes.filter(n=>n.phase>1&&n.answer),right=judged.filter(n=>n.answer.correct).length;
 text(song.title,W/2,24,`900 ${portrait?14:19}px "Zen Maru Gothic"`,'#ffcf49','center',4);
 text(`リズム ${P.score.toLocaleString()}　${P.combo} コンボ　じぶんで ${right} / ${judged.length}`,W/2,48,`800 ${portrait?11:15}px Outfit,"Zen Maru Gothic"`,'#fff','center',4);
 text(song.phaseTitles[phase],W/2,short?72:H*.13,`900 ${portrait?16:short?19:27}px "Zen Maru Gothic"`,'#fff4cf','center',5);
 const demoSlot=phase===0?P.demo.find(d=>b>=d.from&&b<d.to):null;
 const active=P.notes.find(n=>b>=n.q&&st<n.showTo);
 const el=demoSlot?ELEMENTS[demoSlot.el]:active?ELEMENTS[active.element]:null;
 const fi=phase-1,transition=phase>0&&b>=P.bounds[fi]&&b<P.firsts[fi];
 const boxW=Math.min(W-32,640),boxH=portrait?118:short?114:140,boxY=short?88:H*.17;
 g.fillStyle='#f7fdffed';g.strokeStyle='#adcff2';g.lineWidth=3;g.beginPath();g.roundRect((W-boxW)/2,boxY,boxW,boxH,12);g.fill();g.stroke();
 const big=`900 ${portrait?22:34}px "Zen Maru Gothic"`,small=`800 ${portrait?12:17}px "Zen Maru Gothic"`;
 if(transition){
  text(phase===3?(m==='cycle'?'はりが きえるよ！':'ばしょが かわったよ！'):'つぎも やってみよう！',W/2,boxY+boxH*.42,big,'#ffcf49');
  text(phase===3?(m==='cycle'?'きせつの おとを よく きいてね':'したの 4つを よく みよう'):'こえを よく きいてね',W/2,boxY+boxH*.76,small,'#8aa0c2');
 }else if(el){
  const showWord=m==='words'&&(demoSlot?b>=demoSlot.from+2.6:active&&(phase===1||active.done));
  if(showWord){
   const said=demoSlot?el.mora.map((k,j)=>P.opp.find(o=>o.element===demoSlot.el&&o.kana===j).fired||undefined):[active.answer?active.answer.correct&&active.answer.onBeat:undefined,...active.mora.map(x=>x.done?x.hit:undefined)];
   text(el.name,W/2,boxY+boxH*.24,small,'#6f86ad');drawKaraoke(el,said,W/2,boxY+boxH*.64,portrait?38:52);
  }else if(phase<=1){
   if(el.image.complete){const iz=short?58:80;g.drawImage(el.image,W/2-iz/2,boxY+6,iz,iz)}
   text(m==='cycle'?el.pair:el.symbol,W/2,boxY+boxH*.8,`900 ${portrait?20:short?26:30}px "Zen Maru Gothic"`,'#fff','center',4);
  }else{
   text(el.name,W/2,boxY+boxH*.4,`900 ${portrait?18:30}px "Zen Maru Gothic"`,'#fff','center',4);
   text(m==='cycle'?(phase===3?'おとを きいて、きせつが きたら タップ':'きせつが きたら タップ'):'こえを きいて、えらんで タップ',W/2,boxY+boxH*.78,small,'#8aa0c2');
  }
 }else text(b<4?'こえを きいて、スタート！':'つぎの こえを きこう',W/2,boxY+boxH/2,`900 ${portrait?20:28}px "Zen Maru Gothic"`,'#8aa0c2');
 let popY=H*.5,fbY=H*.56;
 if(m==='cycle'){
  const wheel=drawCycle(st,b,phase,boxY+boxH+8,H*.9-34,active,demoSlot);
  fbY=Math.min(H-62,wheel.cy+wheel.R+20);popY=fbY+28;
  text('どの ボタンでも OK！ がめんの どこを タップしても いいよ',W/2,H-18,`800 ${portrait?11:14}px "Zen Maru Gothic"`,'#fff','center',4);
 }else{
  if(m==='grow')drawGrowMeter(phase,boxY+boxH+18,boxW);
  const s=Math.min(W*(portrait?.16:.10),H*(window.TOUCH?.17:.13),104),gap=portrait||window.TOUCH?W/4:s*1.18,sx=W/2-gap*1.5,sy=H-s*.85,spd=(sy+s)/1.25;
  for(let l=0;l<4;l++){
   const x=sx+l*gap,e=ELEMENTS[mapping[l]];g.fillStyle='#e9faff77';g.fillRect(x-gap*.46,H*.6,gap*.92,Math.max(0,sy-H*.6));
   const iconSize=Math.min(gap*.86,portrait?70:94);
   if(e.image.complete)g.drawImage(e.image,x-iconSize/2,sy-s*1.12-iconSize,iconSize,iconSize);
   text(e.symbol,x,sy-s*.85,`900 ${portrait?(e.symbol.length>5?11:14):20}px "Zen Maru Gothic"`,COL[l],'center',0);
   arrow(x,sy,s*(held[l]?.9:1),l,held[l]?LIGHT[l]:COL[l],'#527bc2',4);
   if(demoSlot&&demoSlot.el===mapping[l]&&clamp01(1-(now-P.oppFlash[l])/400)){g.strokeStyle=COL[l];g.lineWidth=5;g.strokeRect(x-s*.49,sy-s*.49,s*.98,s*.98)}
  }
  // ② は こたえの レーンに 矢印。③④ は タイミングの せんだけ（こたえは じぶんで）。
  for(const n of P.notes){const dt=n.t-st;if(dt>1.4)break;if(n.done||dt<-.8)continue;
   if(n.phase===1)arrow(sx+n.lane*gap,sy-dt*spd,s,n.lane,COL[n.lane],'#527bc2',4);
   else if(dt>=0&&sy-dt*spd>boxY+boxH+6){const y=sy-dt*spd;g.strokeStyle='#4f79bc';g.lineWidth=4;g.setLineDash([8,6]);g.beginPath();g.moveTo(sx-gap*.4,y);g.lineTo(sx+gap*3.4,y);g.stroke();g.setLineDash([]);g.fillStyle='#4f79bc';g.beginPath();g.arc(W/2,y,8,0,7);g.fill()}
  }
  // ことばの 1おん ずつ：どの ボタンでも たたける
  for(const x of P.mora){const dt=x.t-st;if(dt>1.4||dt<-.2||x.done||sy-dt*spd<boxY+boxH+6)continue;const y=sy-dt*spd;
   g.strokeStyle='#ff8ed0';g.lineWidth=4;g.beginPath();g.moveTo(sx-gap*.4,y);g.lineTo(sx+gap*3.4,y);g.stroke();
   g.fillStyle='#ff8ed0';g.beginPath();g.arc(W/2,y,s*.16,0,7);g.fill()}   // 文字は うえの 箱で 見せる（降らせない）
 }
 P.pops=P.pops.filter(p=>now-p.born<550);const pp=P.pops[P.pops.length-1];
 if(pp){const k=(now-pp.born)/550;g.globalAlpha=1-Math.max(0,k-.6)/.4;text(pp.text,W/2,popY-k*14,`900 ${portrait?17:24}px "Zen Maru Gothic"`,pp.color,'center',5);g.globalAlpha=1}
 if(P.elementFeedback&&now<P.elementFeedback.until)text(P.elementFeedback.text,W/2,fbY,`900 ${portrait?18:28}px "Zen Maru Gothic"`,P.elementFeedback.correct?'#b8ff50':'#ffb5dc','center',5);
 if(b<4&&b>=0)text(['3','2','1','GO!'][Math.floor(b)],W/2,H*.5,`900 ${Math.min(W,H)*.12}px Outfit`,'#35e7ff','center',8);
 g.fillStyle='#ffcf49';g.fillRect(0,H-4,W*clamp01(st/P.end),4);
 if(st>P.end+.3&&!P.ended)finish();
};

/* ===== けっか ===== */
function elementSummary(){return ELEMENTS.map((e,i)=>{const ns=P.notes.filter(n=>n.phase>1&&n.element===i);return{...e,total:ns.length,correct:ns.filter(n=>n.answer?.correct).length,unanswered:ns.filter(n=>n.answer?.chosen==null).length}})}
function mechanicMemo(){
 const m=song.mechanic;
 if(m==='cycle')return '<div>1ねんは はる → なつ → あき → ふゆ、そして また はる。ぐるっと まわって いるね。</div>';
 if(m==='grow'){const full=[1,2,3].filter(p=>identity.every(i=>P.grow[p][i]===true)).length;return `<div>きょくが さいごまで そだった：${full} / 3 かい</div><div>たね → め → は → はな。じゅんばんが かわると、きょくも そだたないよ。</div>`}
 return `<div>ことばの リズム：${P.moraHit} / ${P.mora.length} おと たたけた</div><div>あいさつは、1おん ずつ はっきり いうと つたわるよ。</div>`;
}
const beforeElementFinish=finish;
finish=function(){
 if(song.lab!=='elements')return beforeElementFinish();
 P.ended=true;const finishedBus=P.bus;setTimeout(()=>finishedBus.disconnect(),800);
 const summary=elementSummary(),correct=summary.reduce((a,e)=>a+e.correct,0),total=summary.reduce((a,e)=>a+e.total,0);
 elementProgress[song.id]={correct,total,items:summary.map(e=>({symbol:e.symbol,correct:e.correct,total:e.total}))};store.set('junior_progress_v1',elementProgress);
 $('#result h1').textContent='できたね！';$('#rSong').textContent=ELEMENT_SONG.goal;
 $('#rStats').innerHTML=summary.map(e=>`<span class="junior-result-item"><img src="assets/junior/${e.key}.png" alt="">${e.symbol}</span><span>${e.correct} / ${e.total}</span>`).join('');
 $('#rScore').textContent=`じぶんで ${correct} / ${total} できた`;
 $('#rMemo').innerHTML=`<h3>あそんだ あとにも</h3>${mechanicMemo()}<div>${ELEMENT_SONG.tip}</div><div>リズム：${P.cnt[0]}かい ぴったり！</div>`;
 $('#rRetry').textContent='もういちど';$('#rSel').textContent='きょくを えらぶ';$('#rNext').textContent='つぎの きょく';$('#rNext').style.display=SONGS.indexOf(song)<SONGS.length-1?'':'none';
 setMode('result');
};
renderSelect=function(){
 $('#songs').innerHTML=SONGS.map((s,i)=>{const saved=elementProgress[s.id];return `<button class="song junior-song" data-i="${i}"><img src="assets/toon/cosmii-${s.character}.png" alt=""><span><em class="track-no">${i+1} / せいかつ</em><b>${s.title}</b><small>${s.goal}</small><small class="junior-hook">${s.hook}</small><span class="junior-preview">${s.items.map(e=>`<img src="assets/junior/${e.key}.png" alt="${e.symbol}">`).join('')}</span></span><span class="lesson-status">${saved?saved.correct+'/'+saved.total+' できた':'やってみよう'}</span></button>`}).join('');
};
