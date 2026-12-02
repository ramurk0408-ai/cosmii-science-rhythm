'use strict';
// Uses the original battle, actors, camera, pause clock and answer-note UI.
const RAP_ELEMENTS=[['H','水素','すいそ','エイチ'],['He','ヘリウム','ヘリウム','エイチ・イー'],['Li','リチウム','リチウム','エル・アイ'],['Be','ベリリウム','ベリリウム','ビー・イー'],['B','ホウ素','ほうそ','ビー'],['C','炭素','たんそ','シー'],['N','窒素','ちっそ','エヌ'],['O','酸素','さんそ','オー'],['F','フッ素','ふっそ','エフ'],['Ne','ネオン','ネオン','エヌ・イー']];
const RAP_SONG={id:'elements-rap',title:'元素サイファー',unit:'10元素 / 非言語ボーカル / 4択',bpm:122.2,root:196,opp:'drop',oppName:'ブルー・コスミー',forceFour:true,choiceCount:4,
 pats:Array(10).fill(0),
 lines:RAP_ELEMENTS.map(([symbol,name,read,letters])=>[`${read}！ ${letters}！ ${read}の 記号で 返して！`,`${symbol}！ ${read}は ${symbol}！`]),
 quiz:RAP_ELEMENTS.map(([symbol],i)=>({keys:[symbol],ans:symbol,wrong:[1,3,7].map(k=>RAP_ELEMENTS[(i+k)%10][0])}))};
SONGS.push(RAP_SONG);
song=RAP_SONG;
$('.select-heading small').textContent='10元素・約85秒・ことばのない歌声でバトル';
const rapShuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rapBaseChart=buildChart;
buildChart=function(s,d){
 if(s.id!=='elements-rap')return rapBaseChart(s,d);
 const beat=60/s.bpm,notes=[],opp=[],phrases=[],ans=[],asks=[];
 RAP_ELEMENTS.forEach(([symbol,name],i)=>{
  const cb=4+i*16,rb=cb+8,ab=rb+2;
  const call={who:'opp',t0:cb*beat,t1:rb*beat,text:s.lines[i][0]};
  const reply={who:'pl',t0:rb*beat,t1:(rb+8)*beat,text:`${name}の 記号は？ 4択で 返そう！`};phrases.push(call,reply);
  [0,.75,1.5,2,3,4,4.75,5.5,6].forEach((k,j)=>opp.push({t:(cb+k)*beat,b:cb+k,lane:j%4,len:0,fired:false}));
  // No regular note near the choice: all four lanes mean an answer here.
  // ノーツは 黄緑（自分）の 非言語ボーカルの 出だし（2拍目は こたえノーツ、のこり 4,4.75,5.5,6,6.5,7拍）に のせる。難易度は 分けない。
  for(const k of [4,4.75,5.5,6,6.5,7])notes.push({t:(rb+k)*beat,b:rb+k,lane:(i+Math.floor(k*2))%4,len:0,done:false,holding:false});
  const lanes=rapShuffle([0,1,2,3]),wrong=rapShuffle(RAP_ELEMENTS.map(e=>e[0]).filter(x=>x!==symbol)).slice(0,3);
  ans.push({i,t:ab*beat,b:ab,shownFrom:(cb+6)*beat,ph:reply,full:s.lines[i][1],again:false,question:`${name}の 元素記号は？`,answer:symbol,choices:[symbol,...wrong].map((text,j)=>({lane:lanes[j],text,correct:j===0})),done:false,correct:null,at:0});
  asks.push({t:(cb+7)*beat,b:cb+7,fired:false});
 });
 const spec=rapAudio.spec,rate=s.bpm/spec.bpm,lead=4*beat;
 // Use measured Suno beats, including the small drift within the recording.
 const rapTime=b=>{
  if(b<4)return b*beat;
  const index=2+b-4,lo=Math.floor(index),fraction=index-lo;
  const left=spec.beats[lo]??spec.duration,right=spec.beats[lo+1]??(left+60/spec.bpm);
  return lead+(left+(right-left)*fraction)/rate;
 };
 for(const n of [...notes,...opp,...ans,...asks])n.t=rapTime(n.b);
 for(const a of ans)a.shownFrom=rapTime(a.shownFrom/beat);
 for(const ph of phrases){ph.t0=rapTime(ph.t0/beat);ph.t1=rapTime(ph.t1/beat)}
 return{beat,notes,opp,phrases,ans,asks,total:168,end:lead+spec.duration/rate,rapTime,rapRate:rate,rapLead:lead};
};
const rapBaseVoice=voice;
voice=function(dest,t,f,dur,who){if(song.id==='elements-rap')return null;return rapBaseVoice(dest,t,f,dur,who)};
let rapAudio=null,rapTicket=0;
async function loadRapAudio(){
 if(rapAudio)return rapAudio;
 const r=await fetch('assets/element-rap-audio.json');if(!r.ok)throw Error('音源情報を読めません');const spec=await r.json();
 if(spec.kind!=='suno-instrumental-nonverbal'||!spec.beats?.length)throw Error('伴奏の拍データがありません');
 const response=await fetch(spec.file);if(!response.ok)throw Error('伴奏を読めません');
 const buffer=await ac.decodeAudioData(await response.arrayBuffer());
 if(Math.abs(buffer.duration-spec.duration)>.3)throw Error('伴奏と譜面の長さが一致しません');
 return rapAudio={ready:true,spec,buffer};
}
const rapBaseStart=startSong;
startSong=async function(s){
 const ticket=++rapTicket;
 if(s.id!=='elements-rap')return rapBaseStart(s);
 ensureAudio();await ac.resume();
 let status=document.querySelector('#rapLoadStatus');if(!status){status=document.createElement('p');status.id='rapLoadStatus';status.setAttribute('role','status');$('#songs').before(status)}status.textContent='サウンドを準備中…';
 try{
  const audio=await loadRapAudio();if(ticket!==rapTicket)return;status.textContent='';
  rapBaseStart(s);
  // Replace the old synth backing, never layer two songs over one another.
  P.bus.disconnect();const gain=ac.createGain(),limiter=ac.createDynamicsCompressor();gain.gain.value=.7;gain.connect(limiter).connect(ac.destination);P.bus=gain;
  P.rapVocalReady=audio.ready;P.rapRhythm=0;P.rapAnswered=0;
  for(let i=0;i<4;i++)wood(gain,P.t0+i*P.beat,i===3?.3:.2);
  const source=ac.createBufferSource(),backing=ac.createGain();source.buffer=audio.buffer;source.playbackRate.value=P.rapRate;backing.gain.value=.8;source.connect(backing).connect(gain);source.start(P.t0+P.rapLead);P.rapBackingSource=source;
  P.nonverbalEvents=scheduleNonverbalBattle(gain,P.t0,P);
 }catch(e){console.error(e);toSelect();const note=document.createElement('p');note.textContent='歌声を準備できませんでした。もう一度曲を選んでください。';$('#songs').prepend(note)}
};
const rapBaseSelectExit=toSelect;
toSelect=function(){rapTicket++;return rapBaseSelectExit()};
const rapBaseAnswer=answerQuiz;
answerQuiz=function(a,lane,t){
 if(song.id!=='elements-rap')return rapBaseAnswer(a,lane,t);
 const c=a.choices.find(c=>c.lane===lane);if(!c||a.done)return;
 const now=performance.now();a.done=true;a.correct=c.correct;a.at=now;a.ph.text=a.full;P.rapAnswered++;P.rapRhythm++;
 P.score+=300+(c.correct?500:0);P.combo++;P.maxCombo=Math.max(P.maxCombo,P.combo);P.health=Math.max(.1,Math.min(1,P.health+(c.correct?.035:-.025)));
 P.strumFlash[lane]=now;P.lastHitLane=lane;P.pl={lane,t:now,miss:P.pl.miss,hold:false};
 // せいかい＝ハナマル、ふせいかい＝けむり（answer-fx.js）。ふせいかいの ときは 答えも 出す。
 if(!c.correct)P.pops.push({text:`拍はOK！ 答えは ${a.answer}`,color:'#7fd3ff',born:now});
 if(typeof answerFx==='function')answerFx(c.correct?'ok':'ng',lane,a.again);else osc(P.bus,ac.currentTime,c.correct?880:440,'sine',.07,.1);
};
const rapBaseAuto=autoJudge;
autoJudge=function(){
 if(song.id!=='elements-rap')return rapBaseAuto();
 if(!P||P.ended||mode!=='play')return;
 const t=judgeTime(),now=performance.now(),st=heard();
 for(const n of P.notes)if(!n.done&&t-n.t>.16){n.done=true;P.miss++;P.combo=0;P.health=Math.max(.1,P.health-.025);P.pl.miss=now}
 for(const a of P.ans)if(!a.done&&t-a.t>.16){a.done=true;a.correct=false;a.missed=true;a.at=now;a.ph.text=a.full;P.combo=0;P.health=Math.max(.1,P.health-.025);P.pops.push({text:`答えは ${a.answer}！ 次のビートへ`,color:'#7fd3ff',born:now})}
 for(const n of P.opp)if(!n.fired&&st>=n.t){n.fired=true;P.op={lane:n.lane,t:now,hold:0};P.oppFlash[n.lane]=now}
 for(const q of P.asks)if(!q.fired&&st>=q.t){q.fired=true;q.firedAt=now}
};
const rapBaseFrame=playFrame;
playFrame=function(){
 rapBaseFrame();if(song.id!=='elements-rap'||!P)return;
 // バーの 下の 曲名ラベルは 出さない（画面の 文字は 最小限に）
};
const rapBaseFinish=finish;
finish=function(){
 rapBaseFinish();if(song.id!=='elements-rap')return;
 const right=P.ans.filter(a=>a.correct).length;
 $('#rSong').textContent=`元素サイファー / 4択 ${right}/10問正解 / 回答のリズム ${P.rapRhythm}/10`;
 $('#rMemo').insertAdjacentHTML('beforeend','<div>4択は記号の正誤、リズムは拍のタイミング。別々に記録しています。</div>');
};
if(new URLSearchParams(location.search).get('track')==='elements-rap')requestAnimationFrame(()=>{renderSelect();setMode('select');document.querySelector(`.song[data-i="${SONGS.indexOf(RAP_SONG)}"]`)?.scrollIntoView({block:'center'})});
