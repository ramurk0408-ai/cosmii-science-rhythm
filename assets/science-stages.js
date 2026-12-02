'use strict';
const scienceRounds=(titles,hints,extra={})=>titles.map((title,i)=>({title:`0${i+1} / ${title}`,hint:hints[i],...extra}));
const SCIENCE=[
 {id:'pendulum-lab-v2',lab:'pendulum',title:'ふりこビート',unit:'5年 / 長さと周期',opp:'pendulum',oppName:'ピンク・コスミー',bpm:100,root:196,rounds:LAB_ROUNDS,
  question:'糸を4倍の長さにすると、ゆれる周期は？',choices:['半分になる','2倍になる','4倍になる','変わらない'],answer:1,
  explanation:'小さな振れ幅では、糸の長さが4倍になると周期は2倍。重さだけを変えても周期は変わりません。',facts:['糸の長さ ×4 → 周期 ×2','おもりの重さを変えても周期は同じ','小さな振れ幅・同じ場所で比較したモデル']},
 {id:'sound-lab-v1',lab:'sound',title:'サウンド・ウェーブ',unit:'3年 / 音と振動',opp:'drop',oppName:'ブルー・コスミー',bpm:110,root:220,
  rounds:scienceRounds(['たたくと、ふるえる','強くたたいてみる','手でおさえてみる','おさえる手を離す'],['音が出ている太鼓は、ふるえている。','強くたたくと、振れ幅と音が大きくなる。','手でおさえた太鼓は、振動が止まり音が消える。','手を離してたたくと、また音が出る。']),
  question:'鳴っている太鼓を手でおさえると？',choices:['音が高くなる','音が大きくなる','振動と音が止まる','音だけ鳴り続ける'],answer:2,
  explanation:'物の振動が音になります。太鼓を手でおさえると振動が止まり、音も止まります。',facts:['音が出ている物は振動している','強くたたく → 振れ幅が大きく、音も大きい','振動を止める → 音が止まる']},
 {id:'circuit-lab-v1',lab:'circuit',title:'つなげ！サーキット',unit:'3年 / 電気の通り道',opp:'spark',oppName:'レッド・コスミー',bpm:105,root:196,
  rounds:scienceRounds(['スイッチを閉じる','間に物をはさむ','はさむ物を入れかえる','金属でつなぎなおす'],['押している間、回路がつながり電球が光る。','金属は電気を通す。プラスチックは通さない。','電気を通すかは、物の材料で決まる。','つながった回路に電流が流れる。']),
  question:'回路の間にはさんで、電球が光る物は？',choices:['プラスチック','乾いた木','ゴム','銅'],answer:3,
  explanation:'銅などの金属は電気を通します。電池・電球・導線が一周つながった回路で電流が流れます。',facts:['スイッチを閉じる → 回路がつながる','銅・アルミニウムなどの金属は電気を通す','プラスチック・ゴムは電気を通さない']},
 {id:'magnet-lab-v1',lab:'magnet',title:'マグネット・グルーヴ',unit:'5年 / 電磁石',opp:'vortex',oppName:'パープル・コスミー',bpm:115,root:174.61,
  rounds:scienceRounds(['電流を流してみる','下の物を入れかえる','鉄とアルミをくらべる','電流を止めてみる'],['押して通電すると、電磁石が鉄を引きつける。','鉄は引きつける。木やアルミは引きつけない。','金属でも、全部が磁石につくわけではない。','指を離して通電を止めると、鉄が落ちる。']),
  question:'電磁石に引きつけられる物は？',choices:['鉄','アルミニウム','乾いた木','プラスチック'],answer:0,
  explanation:'電磁石は電流が流れると鉄などを引きつけます。金属でもアルミニウムなどは、この実験では引きつけられません。',facts:['通電している間、電磁石が働く','鉄を引きつけるが、アルミや木は引きつけない','電流を止めると、磁石の働きはほぼなくなる']}
];
SCIENCE.forEach(s=>{s.pats=[0,0,0,0];s.lines=s.rounds.map(r=>[r.title,r.hint])});
SONGS.splice(0,SONGS.length,...SCIENCE);song=SONGS[0];
const lessonRecord=store.get('science_lessons',{});
let prediction=null,pendingLesson=null;
const predictionPanel=document.createElement('div');predictionPanel.id='prediction';predictionPanel.className='ov';
predictionPanel.innerHTML='<div class="prediction-card"><span class="eyebrow">PREDICT → PLAY → DISCOVER</span><h2 id="predictTitle"></h2><p id="predictQuestion"></p><div id="predictChoices"></div><p id="predictFeedback" aria-live="polite">矢印キーでも選べます。</p><div class="btns"><button class="btn" id="predictBack">曲えらび</button><button class="btn main" id="predictGo" disabled>実験スタート</button></div></div>';
document.body.append(predictionPanel);
const originalStart=startSong;
startSong=function(s){
 if(P){P.ended=true;P.bus.disconnect()}held.fill(false);ptrLane.clear();pendingLesson=s;prediction=null;
 $('#predictTitle').textContent=s.title;$('#predictQuestion').textContent=s.question;
 $('#predictChoices').innerHTML=s.choices.map((c,i)=>`<button class="prediction-choice" data-answer="${i}"><strong>${LAB_KEYS[i]}</strong><span>${c}</span></button>`).join('');
 $('#predictFeedback').textContent='まずは予想。選んだあと、実験で確かめよう。';$('#predictGo').disabled=true;setMode('predict');
};
function choosePrediction(index){
 if(mode!=='predict'||prediction!==null)return;
 prediction={choice:index,correct:index===pendingLesson.answer};
 for(const b of $('#predictChoices').children){b.disabled=true;b.classList.toggle('chosen',+b.dataset.answer===index)}
 $('#predictFeedback').textContent='予想を記録しました。実験後に答えを確かめよう！';$('#predictGo').disabled=false;$('#predictGo').focus();
}
$('#predictChoices').onclick=e=>{const b=e.target.closest('[data-answer]');if(b)choosePrediction(+b.dataset.answer)};
$('#predictBack').onclick=toSelect;
$('#predictGo').onclick=()=>{if(prediction){const s=pendingLesson;originalStart(s);P.prediction={...prediction}}};
addEventListener('keydown',e=>{if(mode!=='predict')return;const lane=KEYS[e.key]??KEYS[e.key.toLowerCase()];if(lane!=null){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)choosePrediction(lane)}},true);
// Explicitly clear held input across pause/resume, blur and replay.
const sciencePause=pause;pause=function(){held.fill(false);ptrLane.clear();sciencePause()};
addEventListener('blur',()=>{held.fill(false);ptrLane.clear();if(mode==='play')pause()});
function roundIndex(){return Math.max(0,Math.min(3,Math.floor((heard()/P.beat-4)/16)))}
function materialsFor(lab,ri){
 if(lab==='circuit')return ri===1?['銅','アルミ','プラスチック','ゴム']:ri===2?['ゴム','銅','アルミ','プラスチック']:['銅','銅','銅','銅'];
 return ri===1?['鉄','木','アルミ','鉄']:ri===2?['アルミ','鉄','鉄','木']:['鉄','鉄','鉄','鉄'];
}
function conducting(material){return material==='銅'||material==='アルミ'}
const originalVoice=voice;
voice=function(dest,t,f,dur,who){
 if(!song.lab||song.lab==='pendulum')return originalVoice(dest,t,f,dur,who);
 const ri=roundIndex(),scheduled=who==='opp'?P.opp.find(n=>Math.abs(P.t0+n.t-t)<.001):null,lane=who==='pl'?P.lastHitLane:(scheduled?.lane??0);
 if(song.lab==='sound'){
  // Opponent notes are scheduled before playback: derive their phase from scheduled time.
  const r=who==='opp'?Math.max(0,Math.min(3,Math.floor(((t-P.t0)/P.beat-4)/16))):ri;
  if(r===2&&lane>=2)return null;
  const gain=bus(r===1?0.8:0.35);gain.disconnect();gain.connect(dest);
  const result=originalVoice(gain,t,330,dur,who);setTimeout(()=>gain.disconnect(),Math.max(0,(t-ac.currentTime+dur+1)*1000));return result;
 }
 const r=who==='opp'?Math.max(0,Math.min(3,Math.floor(((t-P.t0)/P.beat-4)/16))):ri;
 if(song.lab==='circuit'&&!conducting(materialsFor('circuit',r)[lane]))return null;
 // The backing beat continues even when the experimental device is silent.
 return originalVoice(dest,t,f,dur,who);
};
const pendulumStage=drawStage;
drawStage=function(st,bp,barP){
 if(song.lab==='pendulum'){pendulumStage(st,bp,barP);return}
 labBaseStage(st,bp,barP);
 const ri=roundIndex(),r=song.rounds[ri],phase=st/P.beat-(4+ri*16),demo=phase<8,portrait=W<H;
 const bw=Math.min(W-28,880),left=(W-bw)/2,top=H*.25,height=H*(portrait?.32:.37),cell=bw/4;
 g.fillStyle='rgba(249,254,255,.94)';g.strokeStyle='#b4d9f7';g.lineWidth=3;g.beginPath();g.roundRect(left,top,bw,height,12);g.fill();g.stroke();
 text(r.title,W/2,top-40,`900 ${portrait?15:24}px "Zen Maru Gothic"`,'#ffcf49','center',5);
 text(demo?'WATCH / お手本':'PLAY / きみの番',W/2,top-15,`800 ${portrait?12:15}px Outfit,"Zen Maru Gothic"`,demo?'#ff8ed0':'#c4ff57','center',4);
 for(let l=0;l<4;l++){
  const x=left+cell*(l+.5),last=demo?P.oppFlash[l]:P.strumFlash[l],age=(performance.now()-last)/1000,flash=last>0?Math.max(0,1-age/.65):0;
  const demoNote=P.opp.find(n=>n.lane===l&&st>=n.t&&st<n.t+Math.max(.18,n.len));
  const on=demo?!!demoNote:held[l],color=COL[l],fs=portrait?10:14;
  if(l){g.strokeStyle='#ffffff17';g.lineWidth=1;g.beginPath();g.moveTo(left+l*cell,top+8);g.lineTo(left+l*cell,top+height-8);g.stroke()}
  if(song.lab==='sound'){
   const damped=ri===2&&l>=2,amp=damped?0:flash*(ri===1?22:10),cy=top+height*.48;
   text(damped?'手でおさえる':ri===1?'強くたたく':'たたく',x,top+24,`900 ${fs}px "Zen Maru Gothic"`,color);
   g.fillStyle='#b3b9f2';g.strokeStyle='#527bc2';g.lineWidth=4;g.beginPath();g.roundRect(x-cell*.31,cy,cell*.62,height*.18,7);g.fill();g.stroke();
   g.strokeStyle=color;g.lineWidth=4;g.beginPath();for(let k=0;k<=30;k++){const xx=x-cell*.31+cell*.62*k/30,yy=cy+Math.sin(k/30*Math.PI*4+st*35)*amp*Math.sin(k/30*Math.PI);k?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke();
   if(damped&&tapArt.complete)g.drawImage(tapArt,x-cell*.23,cy-cell*.45,cell*.46,cell*.46);
   text(damped?'振動なし':flash>.05?'ふるえている':'止まっている',x,top+height-48,`800 ${fs}px "Zen Maru Gothic"`,'#fff4cf');
  }else if(song.lab==='circuit'){
   const material=materialsFor('circuit',ri)[l],closed=on&&conducting(material),cy=top+height*.51,w=cell*.62,h=height*.37;
   text(material,x,top+24,`900 ${fs}px "Zen Maru Gothic"`,color);
   g.strokeStyle=closed?color:'#a7c2da';g.lineWidth=portrait?3:5;g.strokeRect(x-w/2,cy-h/2,w,h);
   g.fillStyle='#d5edf9';g.fillRect(x-w*.18,cy+h/2-9,w*.36,18);
   g.strokeStyle=closed?color:'#96b6d5';g.beginPath();g.moveTo(x-w*.18,cy+h/2);g.lineTo(x+w*.18,cy+h/2-(on?0:14));g.stroke();
   g.fillStyle=closed?'#fff7a0':'#c6dce9';g.shadowColor=color;g.shadowBlur=closed?26:0;g.beginPath();g.arc(x,cy-h/2,Math.min(18,cell*.17),0,7);g.fill();g.shadowBlur=0;
   g.fillStyle='#ffcf49';g.fillRect(x-w/2-6,cy-10,12,20);text('+',x-w/2,cy-17,'900 12px sans-serif','#ffcf49');
   text(closed?'電流 ON':'電流 OFF',x,top+height-48,`900 ${fs}px Outfit`,closed?color:'#b9aecb');
  }else{
   const material=materialsFor('magnet',ri)[l],attract=on&&material==='鉄',cy=top+height*.42;
   text(material,x,top+24,`900 ${fs}px "Zen Maru Gothic"`,color);
   g.fillStyle='#a3b9d0';g.fillRect(x-cell*.12,cy-22,cell*.24,54);g.strokeStyle=on?color:'#bd7859';g.lineWidth=4;
   for(let k=0;k<6;k++){g.beginPath();g.ellipse(x,cy-16+k*8,cell*.2,5,0,0,7);g.stroke()}
   if(on){g.strokeStyle=color;g.lineWidth=2;g.setLineDash([4,5]);g.beginPath();g.ellipse(x,cy+6,cell*.32,49,0,0,7);g.stroke();g.setLineDash([])}
   g.fillStyle=material==='鉄'?'#e4e1e8':material==='木'?'#ad7547':'#a6c5d5';g.fillRect(x-10,attract?cy+33:top+height-78,20,15);
   text(attract?'くっつく':on?'つかない':'電流 OFF',x,top+height-48,`900 ${fs}px "Zen Maru Gothic"`,on?color:'#b9aecb');
  }
  text(LAB_KEYS[l],x,top+height-17,'900 17px sans-serif',color);
 }
 const hint=song.lab==='sound'?['たたく → 振動して音が出る','強くたたく → 大きな振動・大きな音','右の2つは、手でおさえて音を止める','手を離すと、また振動して音が出る'][ri]:song.lab==='circuit'?['押す → スイッチが閉じて光る','金属は通す。プラスチックは通さない','材料を入れかえて、もう一度ためそう','一周つながった回路に電流が流れる'][ri]:['押す → 通電して鉄を引きつける','鉄と、それ以外の物をくらべよう','アルミは金属。でも引きつけない','指を離す → 電流が止まり、鉄が落ちる'][ri];
 text(hint,W/2,top+height+21,`900 ${portrait?11:18}px "Zen Maru Gothic"`,'#fff4cf','center',4);
 text(song.lab==='sound'?'振動は見やすくゆっくり表示しています':'光・磁力はスイッチを押している間だけ反応します',W/2,top+height+43,`700 ${portrait?9:11}px "Zen Maru Gothic"`,'#c5b7d9','center',3);
};
const scienceFinish=finish;
finish=function(){
 scienceFinish();
 const pred=P.prediction||{correct:false};lessonRecord[song.id]={played:true,correct:pred.correct};store.set('science_lessons',lessonRecord);
 $('#rMemo').innerHTML=`<h3>${pred.correct?'予想せいかい！':'実験で発見！'}</h3><div>${song.explanation}</div>${song.facts.map(f=>`<div>${f}</div>`).join('')}<div>リズム点数と予想の正誤は別々に記録します。</div>`;
 $('#rNext').style.display=SONGS.indexOf(song)<SONGS.length-1?'':'none';
};
const nextButton=document.createElement('button');nextButton.id='rNext';nextButton.className='btn main';nextButton.textContent='次の実験';$('#rSel').parentElement.append(nextButton);nextButton.onclick=()=>startSong(SONGS[SONGS.indexOf(song)+1]);
const scienceSelect=renderSelect;
renderSelect=function(){scienceSelect();document.querySelectorAll('.song').forEach((b,i)=>{const record=lessonRecord[SONGS[i].id];const mark=document.createElement('span');mark.className='lesson-status';mark.textContent=record?(record.correct?'体験済 / 予想せいかい':'体験済'):'未体験';b.append(mark)})};
// Keep the bottom targets aligned with the four touch columns and label arrow controls.

cv.addEventListener('pointerdown',e=>{if(mode==='play')cv.setPointerCapture(e.pointerId)});
// Keyboard-only track selection: arrow keys move focus, Enter starts prediction.
addEventListener('keydown',e=>{
 if(mode!=='select')return;
 const buttons=[...document.querySelectorAll('.song')];let i=buttons.indexOf(document.activeElement);
 if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation();const step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
  i=i<0?(step>0?0:buttons.length-1):(i+step+buttons.length)%buttons.length;buttons[i].focus();
 }
},true);
