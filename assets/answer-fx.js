'use strict';
// こたえノーツの 演出（4パターンを くらべて えらんだもの）
//  せいかい＝A ハナマル：先生の ハナマルが 画面に かかれて 紙ふぶき、ほんの少し ズーム。「ピンポーン」
//  ふせいかい＝D けむり：コスミーから ぽふっと けむり、画面の ふちが 1回だけ 赤く、「おしい！」（答えは 札や 吹き出しで 見せる）
// つぎの ノーツが 見えなく ならないよう、1.3秒 ほどで きえる。光は 1回だけ（点滅しない）。
const FX_REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fxRnd=(a,b)=>a+Math.random()*(b-a),fxEase=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
const fxBack=t=>{t=Math.max(0,Math.min(1,t));const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const fxFade=(t,a,b)=>1-Math.max(0,Math.min(1,(t-a)/(b-a)));
function fxNoise(dest,t,d,v,freq){const n=ac.createBufferSource(),b=ac.createBuffer(1,Math.round(ac.sampleRate*d),ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);
 n.buffer=b;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;const gn=ac.createGain();gn.gain.value=v;n.connect(f).connect(gn).connect(dest);n.start(t)}
// テーマの text() は ふちどりを けすので、演出の 文字は 白ふち＋青ふちで 自分で かく（どの 背景でも 読める）
function fxText(t,x,y,size,fill){g.save();g.font=`900 ${size}px "Zen Maru Gothic",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.lineWidth=size*.32;g.strokeStyle='#fff';g.strokeText(t,x,y);g.lineWidth=size*.16;g.strokeStyle='#4665a9';g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y);g.restore()}
function answerFx(kind,lane,again){
 const now=performance.now(),t=ac.currentTime;
 P.fx={kind,lane,again,t0:now,parts:[]};
 if(kind==='ok'){
  for(let i=0;i<70;i++)P.fx.parts.push({x:fxRnd(0,W),y:fxRnd(-H*.5,-10),vx:fxRnd(-40,40),vy:fxRnd(140,280),r:fxRnd(0,6.28),vr:fxRnd(-8,8),c:['#ff5a8a','#ffd45e','#44bded','#8cc94d','#c58bff'][i%5],w:fxRnd(6,11)});
  osc(P.bus,t,1319,'sine',.2,.22);osc(P.bus,t+.15,1047,'sine',.2,.5);   // ピンポーン
 }else{
  for(let i=0;i<14;i++)P.fx.parts.push({a:fxRnd(-3,-.1),v:fxRnd(40,120),r:fxRnd(14,30)});
  fxNoise(P.bus,t,.45,.22,400);osc(P.bus,t,200,'triangle',.1,.25);osc(P.bus,t+.4,523,'sine',.08,.18);osc(P.bus,t+.55,659,'sine',.08,.22);   // ぽふっ → ポロン（つぎへ）
 }
}
function drawAnswerFx(){
 const f=P&&P.fx;if(!f){cv.style.transform='';return}
 const t=(performance.now()-f.t0)/1000;if(t>1.6||P.ended){P.fx=null;cv.style.transform='';return}
 const big=Math.min(W,H),cy=H*.42,kh=Math.min(H*.58,W*.43),plX=W*.75,plY=H*.88-kh*.55;
 // カメラ：せいかいは ちょっと ズーム（CSS で canvas ごと）
 cv.style.transform=!FX_REDUCE&&f.kind==='ok'&&t<.25?`scale(${1+.05*(1-t/.25)})`:'';
 if(f.kind==='ok'){
  const cx=W/2,R=big*.27,pr=fxEase(t/.4),sp=fxEase((t-.25)/.35),a=fxFade(t,.9,1.3);
  g.save();g.globalAlpha=a;g.strokeStyle='#ff4f7e';g.lineCap='round';g.lineJoin='round';g.lineWidth=Math.max(7,big*.02);g.shadowColor='#fff';g.shadowBlur=10;
  g.beginPath();for(let i=0;i<=200*pr;i++){const th=i/200*Math.PI*2-Math.PI/2,r=R*(1+.11*Math.sin(th*9));g.lineTo(cx+Math.cos(th)*r,cy+Math.sin(th)*r)}g.stroke();
  if(sp>0){g.beginPath();for(let i=0;i<=160*sp;i++){const k=i/160,th=k*Math.PI*6-Math.PI/2,r=R*.72*(1-k*.85);g.lineTo(cx+Math.cos(th)*r,cy+Math.sin(th)*r)}g.stroke()}
  g.restore();
  for(const c of f.parts){const x=c.x+c.vx*t,y=c.y+c.vy*t+70*t*t;g.save();g.globalAlpha=fxFade(t,1.1,1.6);g.translate(x,y);g.rotate(c.r+c.vr*t);g.fillStyle=c.c;g.fillRect(-c.w/2,-c.w*.3,c.w,c.w*.6);g.restore()}
  const s=fxBack(t/.3);g.save();g.globalAlpha=fxFade(t,1,1.4);g.translate(cx,cy);g.scale(s,s);
  fxText(f.again?'リベンジ せいかい！':'せいかい！',0,0,Math.round(big*(f.again?.09:.11)),'#ffe066');g.restore();
 }else{
  const ea=Math.sin(Math.PI*Math.min(1,t/.8))*.45,vg=g.createRadialGradient(W/2,H/2,big*.35,W/2,H/2,Math.max(W,H)*.7);
  vg.addColorStop(0,'rgba(255,90,120,0)');vg.addColorStop(1,`rgba(255,90,120,${ea})`);g.fillStyle=vg;g.fillRect(0,0,W,H);
  for(const c of f.parts){const k=Math.min(1,t/1.1),x=plX+Math.cos(c.a)*c.v*k*1.5,y=plY+Math.sin(c.a)*c.v*k*1.2;g.globalAlpha=(1-k)*.8;g.fillStyle='#8d8aa3';g.beginPath();g.arc(x,y,c.r*(.6+k)*(big/500+.4),0,7);g.fill()}
  // 答えの 文字（札の ◯ や「答えは ○○」）と かさならないよう、「おしい！」だけを 上の ほうに
  const s=fxBack(t/.3);g.save();g.globalAlpha=fxFade(t,1.1,1.5);g.translate(W/2,cy-big*.04);g.scale(s,s);
  fxText('おしい！',0,0,Math.round(big*.1),'#ff8ec4');g.restore();
 }
 g.globalAlpha=1;
}
// プレイ以外の 画面に うつったら ズームを もどす
const fxBaseSetMode=setMode;setMode=function(m){if(m!=='play')cv.style.transform='';return fxBaseSetMode.apply(this,arguments)};
