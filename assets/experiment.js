'use strict';
// Same four-lane input, hit windows, scrolling, audio engine and call/response loop.
// Small-angle pendulum model: T ∝ sqrt(L). Center crossings occur every T/2.
const LAB_ROUNDS=[
 {title:'01 / まずは同じ長さ',hint:'4つとも同じ周期。中央を通ると、音が鳴る。',lengths:[1,1,1,1],mass:[1,1,1,1]},
 {title:'02 / 右の2つを長くする',hint:'糸を4倍にすると、叩く間隔は2倍。',lengths:[1,1,4,4],mass:[1,1,1,1]},
 {title:'03 / おもりだけ重くする',hint:'重さを変えても、叩く間隔は変わらない。',lengths:[1,1,4,4],mass:[1,3,1,3]},
 {title:'04 / 長い糸を左に入れかえる',hint:'色や重さではなく、糸の長さを見よう。',lengths:[4,4,1,1],mass:[1,3,1,3]}
];
const LAB_KEYS=['←','↓','↑','→'];
diff='normal';
$('#diff').innerHTML='<span class="lab-pill">← ↓ ↑ → / 4レーン</span>';
$('.select-heading small').textContent='4つの実験を、リズムで体験';
$('.controls-hint').textContent='矢印キー ← ↓ ↑ →（D F J Kも可）/ 画面の4列をタップ';
$('.logo .l3').textContent='COSMII SCIENCE BEATS';
$('#rMemo').setAttribute('aria-live','polite');
buildChart=function(song,difficulty){
 const beat=60/song.bpm,notes=[],opp=[],phrases=[];
 const rounds=song.rounds||LAB_ROUNDS;
 rounds.forEach((r,i)=>{
  const cb=4+i*16,rb=cb+8;
  phrases.push({who:'opp',t0:cb*beat,t1:rb*beat,text:r.title},{who:'pl',t0:rb*beat,t1:(rb+8)*beat,text:r.hint});
  (r.lengths||[1,1,1,1]).forEach((length,lane)=>{
   const interval=2*Math.sqrt(length),offset=lane*.5;
   const len=(song.lab==='circuit'||song.lab==='magnet')?beat*.8:0;
   for(let b=offset;b<8;b+=interval){
    opp.push({t:(cb+b)*beat,b:cb+b,lane,len,fired:false});
    notes.push({t:(rb+b)*beat,b:rb+b,lane,len,done:false,holding:false,round:i});
   }
  });
 });
 notes.sort((a,b)=>a.t-b.t);opp.sort((a,b)=>a.t-b.t);
 return{beat,notes,opp,phrases,total:72,end:72*beat};
};
// Generated button asset. Colored rails and keyboard legends remain code-rendered.
const tapArt=new Image();tapArt.src='assets/toon/tap-button.png';
arrow=function(x,y,s,lane,fill,stroke,lw){
 g.save();g.translate(x,y);
 g.fillStyle=COL[lane];g.strokeStyle='#527bc2';g.lineWidth=3;g.beginPath();g.roundRect(-s*.46,-s*.45,s*.92,s*.92,s*.1);g.fill();g.stroke();
 if(tapArt.complete&&tapArt.naturalWidth)g.drawImage(tapArt,-s*.44,-s*.47,s*.88,s*.88);
 if(fill===LIGHT[lane]){g.fillStyle='#ffffff77';g.fillRect(-s*.4,-s*.4,s*.8,s*.8)}
 g.fillStyle=COL[lane];g.fillRect(-s*.44,s*.25,s*.88,s*.21);
 text(LAB_KEYS[lane],0,s*.35,`900 ${Math.max(10,s*.25)}px sans-serif`,'#527bc2');g.restore();
};
const labBaseStage=drawStage;
drawStage=function(st,bp,barP){
 labBaseStage(st,bp,barP);
 const ri=Math.max(0,Math.min(3,Math.floor((st/P.beat-4)/16))),r=(song.rounds||LAB_ROUNDS)[ri];
 const phase=st/P.beat-(4+ri*16),who=phase<8?'WATCH / お手本':'PLAY / きみの番';
 const portrait=W<H,bw=Math.min(W-28,880),left=(W-bw)/2,top=H*(portrait?.25:.25),height=H*(portrait?.32:.37),cell=bw/4;
 g.fillStyle='rgba(249,254,255,.94)';g.strokeStyle='#b4d9f7';g.lineWidth=3;g.beginPath();g.roundRect(left,top,bw,height,12);g.fill();g.stroke();
 text(r.title,W/2,top-40,`900 ${portrait?16:24}px "Zen Maru Gothic"`,'#ffcf49','center',5);
 text(who,W/2,top-15,`800 ${portrait?12:15}px Outfit,"Zen Maru Gothic"`,phase<8?'#ff8ed0':'#c4ff57','center',4);
 const pivotY=top+38,maxLen=height-101;
 r.lengths.forEach((length,lane)=>{
  const x=left+cell*(lane+.5),stringLen=maxLen*(length===4?1:.25);
  // Continuous physical oscillation. Each note exactly matches a center crossing.
  const interval=2*Math.sqrt(length)*P.beat,local=st-(4+ri*16)*P.beat-lane*.5*P.beat;
  const angle=.23*Math.sin(Math.PI*local/interval),bx=x+Math.sin(angle)*stringLen,by=pivotY+Math.cos(angle)*stringLen;
  if(lane){g.strokeStyle='#ffffff17';g.lineWidth=1;g.beginPath();g.moveTo(left+lane*cell,top+8);g.lineTo(left+lane*cell,top+height-8);g.stroke()}
  text(length===4?'長さ ×4':'長さ ×1',x,top+18,`800 ${portrait?11:14}px "Zen Maru Gothic"`,COL[lane]);
  g.setLineDash([3,4]);g.strokeStyle='#ffffff33';g.beginPath();g.moveTo(x,pivotY);g.lineTo(x,pivotY+maxLen+10);g.stroke();g.setLineDash([]);
  g.strokeStyle='#fff4cf';g.lineWidth=3;g.beginPath();g.moveTo(x,pivotY);g.lineTo(bx,by);g.stroke();
  const radius=(portrait?8:12)*(r.mass[lane]===3?1.35:1);
  const flash=phase>=8?clamp01(1-(performance.now()-P.strumFlash[lane])/220):clamp01(1-(performance.now()-P.oppFlash[lane])/220);
  g.fillStyle=COL[lane];g.shadowColor=COL[lane];g.shadowBlur=flash*28;g.beginPath();g.arc(bx,by,radius,0,7);g.fill();g.shadowBlur=0;
  text(r.mass[lane]===3?'重さ ×3':'重さ ×1',x,top+height-36,`800 ${portrait?10:12}px "Zen Maru Gothic"`,'#d6cee8');
  text(LAB_KEYS[lane],x,top+height-15,'900 14px Outfit',COL[lane]);
 });
 const hint=portrait?(ri===0?'同じ長さ → 同じリズム':ri===1?'長さ4倍 → 間隔2倍':ri===2?'重さを変えても、間隔は同じ':'長さを見て、リズムをつかもう'):r.hint;
 text(hint,W/2,top+height+21,`900 ${portrait?13:18}px "Zen Maru Gothic"`,'#fff4cf','center',4);
 text('小さくゆれる振り子のモデル / 糸の長さ・重さは比率',W/2,top+height+43,`700 ${portrait?9:11}px "Zen Maru Gothic"`,'#c5b7d9','center',3);
};
// The experiment should be finishable; rhythm misses still count in the score.
const labAutoJudge=autoJudge;
autoJudge=function(){P.health=Math.max(.15,P.health);labAutoJudge();P.health=Math.max(.15,P.health)};
