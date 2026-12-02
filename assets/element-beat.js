'use strict';
const ELEMENTS=[{symbol:'H',name:'水素',read:'すいそ',key:'h'},{symbol:'O',name:'酸素',read:'さんそ',key:'o'},{symbol:'C',name:'炭素',read:'たんそ',key:'c'},{symbol:'N',name:'窒素',read:'ちっそ',key:'n'}];
const ELEMENT_SONG={id:'elements-four-v1',lab:'elements',title:'元素ビート H O C N',unit:'目標：名前から元素記号を選べる',opp:'drop',oppName:'ブルー・コスミー',bpm:100,root:220,pats:[0,0,0,0,0],lines:[],facts:[],explanation:''};
SONGS.unshift(ELEMENT_SONG);song=SONGS[0];
$('.select-heading small').textContent='元素を覚える曲 ＋ 4つの実験';
$('.title-tag').textContent='歌で覚える。リズムで思い出す。';
const elementProgress=store.get('element_progress_v1',{}),elementAudio={};
let elementLoading=null,elementLaunch=0;
const elementIntro=document.createElement('div');elementIntro.id='elementIntro';elementIntro.className='ov';
elementIntro.innerHTML=`<div class="prediction-card element-intro"><span class="eyebrow">LEARNING TRACK 01 / 約53秒</span><h2>元素ビート</h2><p class="learning-goal">できるようになること<br><strong>元素の名前から、記号を選ぶ。</strong></p><div class="element-reference">${ELEMENTS.map(e=>`<div><b>${e.symbol}</b><span>${e.name}</span></div>`).join('')}</div><ol><li>声と記号をいっしょに覚える</li><li>手のノーツに合わせて、まねする</li><li>名前だけで記号を選ぶ</li><li>配置を変えて、ヒントなしで確認</li></ol><p>操作：← ↓ ↑ → ／ D F J K ／ 画面の4列。<br>後半の白い合図はタイミングだけ。記号は自分で選ぼう。</p><p id="elementAudioStatus" aria-live="polite">日本語の合成音声をビートに合わせて再生します。</p><div class="btns"><button class="btn" id="elementBack">曲えらび</button><button class="btn main" id="elementGo">声を聞いてスタート</button></div></div>`;
document.body.append(elementIntro);
function loadElementAudio(){
 if(elementLoading)return elementLoading;
 elementLoading=Promise.all(ELEMENTS.flatMap(e=>['name','pair'].map(async kind=>{const key=e.key+'-'+kind,r=await fetch('assets/elements/'+key+'.wav');if(!r.ok)throw Error('audio '+r.status);elementAudio[key]=await ac.decodeAudioData(await r.arrayBuffer())}))).catch(e=>{elementLoading=null;throw e});return elementLoading;
}
const beforeElementStart=startSong;
startSong=function(s){
 document.body.dataset.lesson=s.lab;
 if(s.lab!=='elements')return beforeElementStart(s);
 elementLaunch++;if(P){P.ended=true;P.bus.disconnect()}held.fill(false);ptrLane.clear();song=s;
 $('#elementAudioStatus').textContent='日本語の合成音声をビートに合わせて再生します。';$('#elementGo').disabled=false;setMode('elementIntro');
};
$('#elementBack').onclick=()=>{elementLaunch++;toSelect()};
$('#elementGo').onclick=async()=>{
 const ticket=++elementLaunch;$('#elementGo').disabled=true;$('#elementAudioStatus').textContent='音声を準備しています…';
 try{ensureAudio();await loadElementAudio();if(ticket!==elementLaunch||mode!=='elementIntro')return;
  originalStart(ELEMENT_SONG);P.elementFeedback=null;
  for(const cue of P.cues){const src=ac.createBufferSource();src.buffer=elementAudio[ELEMENTS[cue.element].key+'-'+cue.kind];const volume=ac.createGain();volume.gain.value=1.5;src.connect(volume).connect(P.bus);src.start(P.t0+cue.t)}
  P.bus.gain.value=.65;
 }catch(e){$('#elementAudioStatus').textContent='音声を読み込めませんでした。サーバー接続を確認して再試行してください。';$('#elementGo').disabled=false}
};
const beforeElementChart=buildChart;
buildChart=function(s,d){
 if(s.lab!=='elements')return beforeElementChart(s,d);
 const beat=60/s.bpm,notes=[],opp=[],cues=[];
 const shuffled=[2,3,0,1],identity=[0,1,2,3];
 const shuffle=xs=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const orders=[identity,identity,shuffle(identity),shuffle(identity)];
 identity.forEach((element,i)=>{const b=4+i*4;opp.push({t:b*beat,b,lane:i,len:0,fired:false,element});cues.push({t:b*beat,element,kind:'pair'})});
 [1,2,3].forEach(phase=>{
  const start={1:24,2:44,3:68}[phase],mapping=phase===3?shuffled:identity;
  orders[phase].forEach((element,i)=>{const b=start+i*4,lane=mapping.indexOf(element);
   notes.push({t:b*beat,b,lane,element,phase,len:0,done:false,holding:false,answer:null});
   cues.push({t:(b-(phase===1?3:2))*beat,element,kind:phase===1?'pair':'name'});
  });
 });
 return{beat,notes,opp,cues,phrases:[],total:88,end:88*beat,orders,mappings:[identity,identity,identity,shuffled]};
};
const beforeElementVoice=voice;
voice=function(dest,t,f,dur,who){if(song.lab==='elements'&&who==='opp')return null;return beforeElementVoice(dest,t,f,dur,who)};
function elementPhase(t=heard()) {const b=t/P.beat;return b<20?0:b<40?1:b<64?2:3}
function elementMap(t=heard()){return P.mappings[elementPhase(t)]}
function elementAnswer(n,lane,t){
 const chosen=P.mappings[n.phase][lane],correct=chosen===n.element,delta=Math.abs(n.t-t);
 n.answer={chosen,correct,onBeat:delta<=.16};
 // Rhythm scoring is independent of knowledge: any chosen lane can earn timing points.
 if(delta<=.16){const expected=n.lane;n.lane=lane;beforeElementPress(lane);n.lane=expected}
 else{n.done=true;P.miss++;P.combo=0;P.pl={lane,t:performance.now(),miss:-9,hold:false}}
 P.elementFeedback={text:correct?'せいかい！':`${ELEMENTS[n.element].name} → ${ELEMENTS[n.element].symbol}`,correct,until:performance.now()+1500};
}
const beforeElementPress=press;
press=function(lane){
 if(song.lab!=='elements'||mode!=='play'||!P||P.ended)return beforeElementPress(lane);
 held[lane]=true;P.strumFlash[lane]=performance.now();
 const t=judgeTime(),nearest=P.notes.filter(n=>!n.done).sort((a,b)=>Math.abs(a.t-t)-Math.abs(b.t-t))[0];
 if(!nearest||Math.abs(nearest.t-t)>.8)return;
 if(nearest.phase===1)return beforeElementPress(lane);
 elementAnswer(nearest,lane,t);
};
const beforeElementAuto=autoJudge;
autoJudge=function(){
 if(song.lab!=='elements')return beforeElementAuto();
 const t=judgeTime(),now=performance.now();
 for(const n of P.notes){if(!n.done&&t-n.t>(n.phase===1?.16:.8)){n.done=true;P.miss++;P.combo=0;if(n.phase>1){n.answer={chosen:null,correct:false,onBeat:false};P.elementFeedback={text:`${ELEMENTS[n.element].name} → ${ELEMENTS[n.element].symbol}`,correct:false,until:now+1300}}}}
 for(const n of P.opp){if(!n.fired&&t>=n.t){n.fired=true;P.op={lane:n.lane,t:now,hold:0};P.oppFlash[n.lane]=now}}
};
const beforeElementFrame=playFrame;
playFrame=function(){
 if(song.lab!=='elements')return beforeElementFrame();
 if(mode==='play'&&!P.ended)autoJudge();
 const st=heard(),beat=P.beat,b=st/beat,phase=elementPhase(st),mapping=elementMap(st),portrait=W<H;
 const pulse=Math.exp(-Math.max(0,st-Math.floor(st/beat)*beat)*7);
 labBaseStage(st,pulse,0);g.fillStyle='#d6f2ff22';g.fillRect(0,0,W,H);
 const cs=Math.min(H*.22,W*.22);for(const [im,x] of [[art.blue,W*.15],[art.green,W*.85]])if(im.complete)g.drawImage(im,x-cs/2,H*.75-cs,cs,cs);
 text('LEARN / 名前 → 元素記号',W/2,26,`900 ${portrait?14:19}px "Zen Maru Gothic"`,'#ffcf49','center',4);
 text(`リズム ${P.score.toLocaleString()}　${P.combo} コンボ`,W/2,52,`800 ${portrait?12:15}px Outfit,"Zen Maru Gothic"`,'#fff','center',4);
 const titles=['01 / 声といっしょに覚えよう','02 / まねして叩こう','03 / 名前だけで選ぼう','04 / 配置を変えて確認'];
 const short=!portrait&&H<520;   // 横長スマホ：スコアと かさならない
 text(titles[phase],W/2,short?76:H*.16,`900 ${portrait?17:short?20:28}px "Zen Maru Gothic"`,'#fff4cf','center',5);
 const active=P.notes.find(n=>st>=n.t-3*beat&&st<n.t+1.4*beat);
 const demo=phase===0?P.opp.find(n=>st>=n.t&&st<n.t+4*beat):null;
 const target=demo||active,el=target?ELEMENTS[target.element]:null;
 const transition=(b>=20&&b<21)||(b>=40&&b<42)||(b>=60&&b<66);
 const boxW=Math.min(W-32,640),boxH=portrait?130:short?126:150,boxY=short?94:H*.22;
 g.fillStyle='#f7fdffed';g.strokeStyle='#adcff2';g.lineWidth=3;g.beginPath();g.roundRect((W-boxW)/2,boxY,boxW,boxH,12);g.fill();g.stroke();
 if(transition){text(phase===3?'配置が変わったよ！':'次のチャレンジへ',W/2,boxY+boxH*.43,`900 ${portrait?23:32}px "Zen Maru Gothic"`,'#ffcf49');text('下の4つの記号を確認しよう',W/2,boxY+boxH*.76,`800 ${portrait?13:17}px "Zen Maru Gothic"`,'#ddd0ee')}
 else if(el){
  text(el.name+(phase<=1?'  '+el.symbol:''),W/2,boxY+boxH*.40,`900 ${portrait?36:54}px "Zen Maru Gothic"`,'#fff');
  text(phase<=1?'名前と記号を、声に合わせて覚えよう':'この元素の記号は？ 白い合図でタップ',W/2,boxY+boxH*.8,`800 ${portrait?11:17}px "Zen Maru Gothic"`,'#cfc0e2');
 }else{text(b<4?'声を聞いて、スタート！':'つぎの名前を聞こう',W/2,boxY+boxH/2,`900 ${portrait?21:30}px "Zen Maru Gothic"`,'#fff4cf')}
 const s=Math.min(W*(portrait?.16:.10),H*(window.TOUCH?.17:.13),104),gap=portrait||window.TOUCH?W/4:s*1.18,sx=W/2-gap*1.5,sy=H-s*.85,spd=(sy+s)/1.25;
 for(let l=0;l<4;l++){
  const x=sx+l*gap,e=ELEMENTS[mapping[l]];g.fillStyle='#e9faff77';g.fillRect(x-gap*.46,boxY+boxH+16,gap*.92,Math.max(0,sy-boxY-boxH-30));
  text(e.symbol,x,sy-s*.93,`900 ${portrait?29:42}px Outfit`,COL[l],'center',5);
  if(phase<=1)text(e.name,x,sy-s*1.38,`900 ${portrait?12:16}px "Zen Maru Gothic"`,'#fff4cf','center',3);
  arrow(x,sy,s*(held[l]?.9:1),l,held[l]?LIGHT[l]:COL[l],'#527bc2',4);
  if(demo&&demo.lane===l){g.strokeStyle=COL[l];g.lineWidth=5;g.strokeRect(x-s*.49,sy-s*.49,s*.98,s*.98)}
 }
 // Guided phase shows target lanes; retrieval phases show only a neutral timing cue.
 for(const n of P.notes){const dt=n.t-st;if(dt>1.4)break;if(n.done||dt<-.8)continue;
  if(n.phase===1)arrow(sx+n.lane*gap,sy-dt*spd,s,n.lane,COL[n.lane],'#527bc2',4);
  else if(dt>=0){const y=sy-dt*spd;g.strokeStyle='#4f79bc';g.lineWidth=4;g.setLineDash([8,6]);g.beginPath();g.moveTo(sx-gap*.4,y);g.lineTo(sx+gap*3.4,y);g.stroke();g.setLineDash([]);g.fillStyle='#4f79bc';g.beginPath();g.arc(W/2,y,8,0,7);g.fill()}
 }
 if(P.elementFeedback&&performance.now()<P.elementFeedback.until)text(P.elementFeedback.text,W/2,H*.56,`900 ${portrait?20:31}px "Zen Maru Gothic"`,P.elementFeedback.correct?'#b8ff50':'#ffb5dc','center',5);
 const judged=P.notes.filter(n=>n.phase>1&&n.answer),right=judged.filter(n=>n.answer.correct).length;
 text(`ヒントなし ${right} / ${judged.length} 問`,W/2,H*.64,`900 ${portrait?13:19}px "Zen Maru Gothic"`,'#fff4cf','center',4);
 if(b<4&&b>=0)text(['3','2','1','GO!'][Math.floor(b)],W/2,H*.55,`900 ${Math.min(W,H)*.12}px Outfit`,'#35e7ff','center',8);
 g.fillStyle='#ffcf49';g.fillRect(0,H-4,W*clamp01(st/P.end),4);
 if(st>P.end+.3&&!P.ended)finish();
};
function elementSummary(){return ELEMENTS.map((e,i)=>{const ns=P.notes.filter(n=>n.phase>1&&n.element===i);return{...e,total:ns.length,correct:ns.filter(n=>n.answer?.correct).length,unanswered:ns.filter(n=>n.answer?.chosen==null).length}})}
const beforeElementFinish=finish;
finish=function(){
 if(song.lab!=='elements')return beforeElementFinish();
 // Base result renderer, without the experiment-prediction summary.
 scienceFinish();const summary=elementSummary(),correct=summary.reduce((a,e)=>a+e.correct,0),total=summary.reduce((a,e)=>a+e.total,0);
 elementProgress.last={correct,total,items:summary.map(e=>({symbol:e.symbol,correct:e.correct,total:e.total}))};store.set('element_progress_v1',elementProgress);
 const weak=summary.filter(e=>e.correct<e.total);
 const rhythm=(P.cnt[0]+P.cnt[1]*.75+P.cnt[2]*.4+P.cnt[3]*.15)/P.notes.length;
 $('#rSong').textContent=`学習：ヒントなし ${correct}/${total} 問正解　／　リズム精度 ${(rhythm*100).toFixed(1)}%`;
 $('#rRank').setAttribute('aria-label','リズム評価 '+$('#rRank').textContent);
 $('#rMemo').innerHTML=`<h3>目標：名前から元素記号を選ぶ</h3><div class="element-total">ヒントなし ${correct} / ${total} 問正解</div>${summary.map(e=>`<div class="element-result-row"><b>${e.name} → ${e.symbol}</b><span>${e.correct}/${e.total} ${e.correct===e.total?'○':'もう一度'}${e.unanswered?'（未回答 '+e.unanswered+'）':''}</span></div>`).join('')}<div>${weak.length?'次は '+weak.map(e=>e.name+' '+e.symbol).join('・')+' を復習しよう。':'今回の4種類は全問正解！ 時間をおいてもう一度ためそう。'}</div><div>リズム点はタイミング。学習成績は最初に選んだ記号で判定。</div>`;
 $('#rNext').style.display='';$('#rNext').textContent='次の実験';
};
const beforeElementSelect=renderSelect;
renderSelect=function(){beforeElementSelect();const first=document.querySelector('.song');if(first){first.classList.add('element-track');const status=first.querySelector('.lesson-status');status.textContent=elementProgress.last?`ヒントなし ${elementProgress.last.correct}/${elementProgress.last.total}`:'NEW / 元素名 → 記号'}};
