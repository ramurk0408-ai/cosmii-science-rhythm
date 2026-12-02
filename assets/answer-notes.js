'use strict';
// こたえノーツ（設計書 2.3）。曲は止めない。
// 相手の問いの最後の音は「？」になり、自分のフレーズの決め所で、答えの候補が2本のレーンに流れてくる。
// keys: 自分の吹き出しで、答えるまで ＿ で かくす ことば。
const QUIZ={
 furiko:[
  {keys:['ながさ'],ans:'いとの ながさ',wrong:['おもりの おもさ','ふれはば']},
  {keys:['かわらない','そのまま'],ans:'かわらない',wrong:['はやくなる','ゆっくりになる']},
  {keys:['おなじ'],ans:'おなじ',wrong:['ゆっくりに','はやく']},
  {keys:['ゆっくり','ダウン'],ans:'ゆっくり',wrong:['はやく','かわらない']},
  {keys:['はやく','アップ'],ans:'はやく',wrong:['ゆっくり','かわらない']},
  {keys:['ひとつ ずつ'],ans:'ひとつずつ',wrong:['ぜんぶ いっしょ','てきとうに']}],
 sugata:[
  {keys:['こおり','かたまる'],ans:'こおり',wrong:['ゆげ','みずの まま']},
  {keys:['ふっとう','ぶくぶく あわ'],ans:'ふっとう',wrong:['こおる','ひえる']},
  {keys:['100℃の まま','かわらない'],ans:'100℃のまま',wrong:['あがりつづける','さがる']},
  {keys:['すこし ふえる','ふくらむ'],ans:'ふえる',wrong:['へる','かわらない']},
  {keys:['みずの つぶ'],ans:'みずの つぶ',wrong:['すいじょうき','けむり']},
  {keys:['みえない'],ans:'みえない',wrong:['みえる','しろく みえる']}],
 kurouzu:[
  {keys:['にさんか たんそ'],ans:'にさんかたんそ',wrong:['さんそ','ちっそ']},
  {keys:['にさんか たんそ'],ans:'にさんかたんそ',wrong:['ちっそ','さんそ']},
  {keys:['あおが あかに'],ans:'あお→あか',wrong:['あか→あお','かわらない']},
  {keys:['あかが あおに'],ans:'あか→あお',wrong:['あお→あか','かわらない']},
  {keys:['はげしく もえる'],ans:'はげしく もえる',wrong:['すぐ きえる','かわらない']},
  {keys:['てで あおいで'],ans:'てで あおぐ',wrong:['ちかづいて かぐ','なめて しらべる']}]
};
const quizReview=store.get('kkb_review',{}),quizBest=store.get('kkb_answers',{});
SONGS.forEach(s=>{s.quiz=s.quiz||QUIZ[s.id]});
// 1曲目は2択、2曲目からは3択（かんたんは いつも2択）。
const choiceCount=s=>s.forceFour?4:diff==='easy'?2:(s.choiceCount||3);
const blankOut=(text,keys)=>keys.reduce((t,k)=>t.split(k).join('＿'.repeat(k.replace(/ /g,'').length)),text);
$('.select-heading small').textContent='相手の 問いに、こたえノーツで こたえよう！';
if(SONGS[0])SONGS[0].choiceCount=2;

const quizBaseChart=buildChart;
buildChart=function(s,d){
 const C=quizBaseChart(s,d);C.ans=[];C.asks=[];if(!s.quiz)return C;
 if(diff==='practice')C.notes=[];   // れんしゅう：こたえノーツだけ
 s.pats.forEach((pi,i)=>{
  const q=s.quiz[i],cb=4+i*16,rb=cb+8;if(!q)return;
  const call=C.opp.filter(n=>n.b>=cb&&n.b<cb+8);if(!call.length)return;
  const last=call.reduce((a,n)=>n.b>a.b?n:a),k=last.b-cb;
  // 相手の最後の音は「？」。レーンを見せないので、まねだけでは答えられない。
  C.opp.splice(C.opp.indexOf(last),1);C.asks.push({t:last.t,b:last.b,fired:false});
  // ボス曲は、こたえを押した直後から 新しい条件のリズムになるので、こたえは自分のフレーズの頭。
  const ab=s.answerAt==='start'?rb:rb+k;C.notes=C.notes.filter(n=>n.b!==ab);
  const lanes=[0,1,2,3].sort(()=>Math.random()-.5),wrongs=q.wrong.slice(0,choiceCount(s)-1);
  const ph=C.phrases[i*2+1],full=ph.text;ph.text=blankOut(full,q.keys);
  const again=!!(quizReview[s.id]&&quizReview[s.id][i]);
  C.ans.push({i,t:ab*C.beat,b:ab,shownFrom:cb*C.beat,ph,full,again,question:s.lines[i][0],answer:q.ans,
   choices:[{lane:lanes[0],text:q.ans,correct:true},...wrongs.map((w,j)=>({lane:lanes[j+1],text:w,correct:false}))],done:false,correct:null,at:0});
 });
 return C;
};
const quizBaseStart=startSong;
startSong=function(s){
 // れんしゅう：テンポ80%。もう一回でも さらに おそく ならないよう、元の曲から作る。
 if(diff==='practice'){const base=s.practiceOf||s;s={...base,bpm:base.bpm*.8,practiceOf:base}}
 quizBaseStart(s);if(!P||!P.asks)return;
 // 問いかけの「？」は、語尾が上がる2音。
 for(const a of P.asks){const f=laneFreq(s,a.b-4,1);voice(P.bus,P.t0+a.t,f,.12,'opp');voice(P.bus,P.t0+a.t+.13,f*1.335,.2,'opp')}
};
function answerQuiz(a,lane,t){
 const c=a.choices.find(c=>c.lane===lane),now=performance.now();
 a.done=true;a.correct=c.correct;a.at=now;a.ph.text=a.full;P.strumFlash[lane]=now;P.lastHitLane=lane;
 if(c.correct){
  const pts=a.again?1000:500;P.score+=pts;P.health=Math.min(1,P.health+.04);P.combo++;P.maxCombo=Math.max(P.maxCombo,P.combo);
  P.pl={lane,t:now,miss:P.pl.miss,hold:false};answerFx('ok',lane,a.again);   // 演出は answer-fx.js（ハナマル）
  const f=laneFreq(song,a.b-4,lane);voice(P.bus,ac.currentTime,f,.3,'pl');[1,1.26,1.5].forEach(r=>osc(P.bus,ac.currentTime+.02,f*2*r,'sine',.05,.5,.01));
  for(let i=0;i<14;i++)P.sparks.push({lane,a:Math.random()*6.28,v:160+Math.random()*200,born:now});
 }else{
  P.health-=diff==='easy'?.02:.03;P.combo=0;P.pl.miss=now;answerFx('ng',lane,a.again);   // 演出は answer-fx.js（けむり＋おしい！）
 }
}
const quizBasePress=press;
press=function(lane){
 if(mode==='play'&&P&&!P.ended&&P.ans){
  const t=judgeTime(),a=P.ans.find(a=>!a.done&&Math.abs(a.t-t)<=.16&&a.choices.some(c=>c.lane===lane));
  if(a){held[lane]=true;answerQuiz(a,lane,t);return}
 }
 quizBasePress(lane);
};
const quizBaseAuto=autoJudge;
autoJudge=function(){
 if(diff==='practice'&&P)P.health=Math.max(.3,P.health);   // れんしゅうは のまれない
 quizBaseAuto();if(diff==='practice')P.health=Math.max(.3,P.health);if(!P.ans||P.ended)return;
 const t=judgeTime(),st=heard(),now=performance.now();
 for(const a of P.ans)if(!a.done&&t-a.t>.16){a.done=true;a.correct=false;a.missed=true;a.at=now;a.ph.text=a.full;P.combo=0;P.pl.miss=now;
  P.health-=diff==='easy'?.035:.05;P.pops.push({text:'ミス',color:'#c58bff',born:now});osc(P.bus,ac.currentTime,110,'sawtooth',.1,.18)}
 for(const q of P.asks)if(!q.fired&&st>=q.t){q.fired=true;q.firedAt=now;P.op={lane:2,t:now,hold:0}}
 if(P.health<=0&&!P.ended&&diff!=='practice'){P.ended=true;P.bus.disconnect();setMode('over')}
};
function quizTag(x,y,w,h,label,fill,stroke,color,size){
 g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=3;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h*.35);g.fill();g.stroke();
 g.save();g.font=`900 ${size}px "Zen Maru Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
 const mw=g.measureText(label).width;if(mw>w-8){g.translate(x,y);g.scale((w-8)/mw,1);g.fillText(label,0,1)}else g.fillText(label,x,y+1);g.restore();
}
// 元素記号のような 短い 選択肢は、ゼリー風の 大きな 文字（Baloo 2）を ボタンの 上半分に かぶせる（パッと 読める）
// 文字の まん中＝ボタンの 上の ふち あたり。ボタン（手の アイコン）は 下半分に 見えたまま。
if(document.fonts)document.fonts.load('800 40px "Baloo 2"','HeBFNe').catch(()=>{});
function quizBig(x,y,s,label,lane,state,near=0){
 const px=Math.round(s*([...label].length>1?1.02:1.22)),right=state==='right',wrong=state==='wrong';
 const main=right?'#7bd23a':wrong?'#c9c2db':COL[lane],light=right?'#c8f59a':wrong?'#ddd6ee':LIGHT[lane],edge=wrong?'#9a8cc0':'#4665a9';
 g.save();g.translate(x,y-s*.42);g.font=`800 ${px}px "Baloo 2","Zen Maru Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.miterLimit=2;
 const mw=g.measureText(label).width,maxW=Math.max(s*1.6,(W/4)*.92);if(mw>maxW)g.scale(maxW/mw,maxW/mw);
 if(near>0){g.shadowColor=COL[lane];g.shadowBlur=24*near}
 g.lineWidth=px*.22;g.strokeStyle=edge;g.strokeText(label,0,0);g.shadowBlur=0;
 const gr=g.createLinearGradient(0,-px*.5,0,px*.5);gr.addColorStop(0,'#fff');gr.addColorStop(.45,light);gr.addColorStop(1,main);g.fillStyle=gr;g.fillText(label,0,0);
 g.globalAlpha=.85;g.fillStyle='#fff';g.beginPath();g.ellipse(-px*.18*[...label].length,-px*.24,px*.12,px*.06,-.4,0,7);g.fill();g.restore();
 // ◯✕は 文字でなく 太い 線で かく（白ふち＋色）
 if(state){const mx=x+s*.62,my=y-s*1.02,r=s*.2,lw=s*.11;g.save();g.lineCap='round';g.beginPath();
  if(right)g.arc(mx,my,r,0,7);else{g.moveTo(mx-r,my-r);g.lineTo(mx+r,my+r);g.moveTo(mx+r,my-r);g.lineTo(mx-r,my+r)}
  g.lineWidth=lw+s*.08;g.strokeStyle='#fff';g.stroke();g.lineWidth=lw;g.strokeStyle=right?'#5cb82a':'#9a8cc0';g.stroke();g.restore()}
}
const quizShort=a=>a.choices.every(c=>[...c.text].length<=3);
const quizBaseFrame=playFrame;
playFrame=function(){
 quizBaseFrame();if(!P||!P.ans)return;
 const st=heard(),now=performance.now(),portrait=W<H;
 const s=Math.min(W*(portrait?.16:.1),H*(window.TOUCH?.17:.13),104),gap=portrait||window.TOUCH?W/4:s*1.18,sx=W/2-gap*1.5,sy=H-s*.85,spd=(sy+s)/1.25;
 const tw=Math.min(gap*.98,portrait?W/4-4:170),th=Math.max(22,s*.32),fs=Math.max(11,Math.min(18,s*.2));
 // 相手の「？」
 const os2=Math.max(26,Math.min(40,W*.03)),ox=16+os2/2,oy=H*.16,sp=H*.32/1.2;
 for(const q of P.asks){const dt=q.t-st;if(dt>1.2||dt<-.1)continue;const x=ox+os2*1.15*1.5,y=oy+Math.max(0,dt)*sp;
  g.fillStyle='#ffcf49';g.strokeStyle='#4665a9';g.lineWidth=3;g.beginPath();g.arc(x,y,os2*.5,0,7);g.fill();g.stroke();quizTag(x,y,os2*.8,os2*.8,'？','#ffcf49','#ffcf49','#4665a9',os2*.6)}
 for(const q of P.asks){if(!q.fired)continue;const k=(now-q.firedAt)/700;if(k>1)continue;const os=Math.min(H*.4,W*.29);
  g.globalAlpha=1-k;text('？',W*.23+os*.45,H*.84-os*1.15-k*20,`900 ${Math.round(os*.35)}px "Zen Maru Gothic"`,'#ffcf49','center',6);g.globalAlpha=1}
 const tags=[];   // 札は ノーツの 上に かく（矢印に かくれて 読めなく ならない）
 for(const a of P.ans){
  // 相手が問いを歌い始めたら、答えの候補を レーンの上に出しておく（読む時間をつくる）。
  if(!a.done&&st>=a.shownFrom){
   if(a.t-st>1.4)text(a.again?'もう一度！ こたえノーツ':'こたえノーツが くるよ！',W/2,sy-s*1.35,`900 ${Math.round(fs*1.1)}px "Zen Maru Gothic"`,a.again?'#ff49b8':'#ffcf49','center',5);
   // 候補の文字は 動かさない。ノーツが近づくと、その レーンの 札が 光る。
   const near=clamp01(1-(a.t-st)/1.2);
   if(quizShort(a))tags.push(()=>{for(const c of a.choices)quizBig(sx+c.lane*gap,sy,s,c.text,c.lane,'',near)});
   else tags.push(()=>{for(const c of a.choices){const x=sx+c.lane*gap;if(near>0){g.save();g.shadowColor=COL[c.lane];g.shadowBlur=18*near;quizTag(x,sy-s*.78,tw,th,c.text,'#fffdf2',COL[c.lane],'#4665a9',fs);g.restore()}else quizTag(x,sy-s*.78,tw,th,c.text,'#fffdf2','#ffcf49','#4665a9',fs)}});
  }
  if(a.done&&now-a.at<1600&&quizShort(a))tags.push(()=>{for(const c of a.choices)quizBig(sx+c.lane*gap,sy,s,c.text,c.lane,c.correct?'right':'wrong')});
  else if(a.done&&now-a.at<1600)tags.push(()=>{const c=a.choices.find(c=>c.correct);quizTag(sx+c.lane*gap,sy-s*.78,tw,th,'◯ '+c.text,'#eaffd6','#7bd23a','#3f8f12',fs);
   for(const w of a.choices)if(!w.correct)quizTag(sx+w.lane*gap,sy-s*.78,tw,th,'✕ '+w.text,'#f1eef7','#c3b6d8','#8c73b3',fs)});
  const dt=a.t-st;if(a.done||dt>1.4||dt<-.2)continue;
  for(const c of a.choices){const x=sx+c.lane*gap,y=sy-dt*spd;
   g.strokeStyle='#ffcf49';g.lineWidth=6;g.globalAlpha=.6+.4*Math.sin(now/90);g.beginPath();g.arc(x,y,s*.62,0,7);g.stroke();g.globalAlpha=1;
   arrow(x,y,s,c.lane,COL[c.lane],'#4665a9',Math.max(4,s*.07));
  }
 }
 tags.forEach(f=>f());
 drawAnswerFx();
};
const quizBaseFinish=finish;
finish=function(){
 quizBaseFinish();if(!P.ans||!P.ans.length)return;
 if(diff==='practice'){$('#rSong').textContent=`れんしゅう（テンポ80%） ・ ${song.title}`;$('#rRank').textContent='練'}
 const ok=P.ans.filter(a=>a.correct).length,total=P.ans.length,rv=quizReview[song.id]||(quizReview[song.id]={});
 for(const a of P.ans){if(a.correct)delete rv[a.i];else rv[a.i]=true}
 store.set('kkb_review',quizReview);
 const key=song.id+'_'+diff;if(diff!=='practice'&&!(quizBest[key]>=ok)){quizBest[key]=ok;store.set('kkb_answers',quizBest)}   // れんしゅうは きろくに 入れない（もう一度の 印は けせる）
 $('#rStats').insertAdjacentHTML('afterbegin',`<span style="color:#ffe066">こたえノーツ</span><span style="color:#ffe066">${ok} / ${total}</span>`);
 $('#rMemo').innerHTML='<h3>📓 きょうの理科メモ</h3>'+P.ans.map(a=>`<div>${a.correct?'◯':'✕ <b class="again">もう一度</b>'} ${a.question} → <b>${a.answer}</b></div>`).join('')+
  (ok<total?'<div>✕の 問いは、つぎに あそぶと「もう一度！」で 出るよ。せいかいで 2ばいの 点！</div>':'<div>ぜんぶ せいかい！ 理科マスター！</div>');
};
const quizBaseSelect=renderSelect;
renderSelect=function(){
 quizBaseSelect();
 document.querySelectorAll('.song').forEach(b=>{const s=SONGS[+b.dataset.i];if(!s.quiz)return;const best=quizBest[s.id+'_'+(diff==='practice'?'normal':diff)],again=Object.keys(quizReview[s.id]||{}).length;
  b.querySelector('.hs').insertAdjacentHTML('beforeend',`<span class="quiz-best">理科 ${best??'-'} / ${s.quiz.length}${again?` ・ もう一度 ${again}`:''}</span>`)});
};
