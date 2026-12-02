'use strict';
// 横画面が きほん：タッチ端末を たてに 持っていても、ゲーム全体を 90°まわして 横画面で 描く。
// （画面の向き固定を オンにした スマホでも、よこに 持てば そのまま あそべる）
// Android などでは 最初の タップで 全画面＋横向き固定も ためす。固定できれば まわす必要は なくなる。
(()=>{
 const css=`html.rotated body{position:fixed;top:0;left:0;transform-origin:0 0;overflow:hidden}
 @media (max-height:520px) and (orientation:landscape),(max-width:520px) and (orientation:portrait) and (pointer:coarse){
  #result{padding:12px 4cqw;gap:4cqw}.rL{gap:6px}.rL h1{font-size:34px}.rsong{line-height:1.4}
  .stats{grid-template-columns:1fr auto 1fr auto;gap:0 16px;font-size:13px;padding:6px 14px}.score{font-size:28px;padding:2px 12px}
  .result-cosmii{max-height:26cqh}.memo{max-height:52cqh;overflow:auto}.selL img{max-height:46cqh}
 }
 /* 指で おしやすく：タッチ端末では ボタンを 大きく、あいだも あける（目安 48px 以上） */
 @media (pointer:coarse){
  :root .btn{min-height:50px;min-width:132px;padding:10px 24px;font-size:17px}
  :root .btns{gap:20px}
  
  :root #recBtn{min-height:46px;min-width:150px;padding:8px 20px;font-size:15px}
  :root #pauseBtn{width:60px;height:60px;font-size:24px}
  :root .check-choice{min-height:60px}:root .check-choices{gap:14px}
  :root #ckBack,:root #ckNext{min-width:150px}
 }`;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const root=document.documentElement,body=document.body;
 const mq=matchMedia('(orientation:portrait) and (pointer:coarse)');
 // タッチ端末：4つの 矢印を 画面の 4等分（タップの 場所）の まん中に ならべ、大きく する
 window.TOUCH=matchMedia('(pointer:coarse)').matches;
 // まわした ときは ゲームの x＝画面の y（左上を 軸に 90°まわして 右へ ずらす）
 window.gameX=e=>root.classList.contains('rotated')?e.clientY:e.clientX;
 const apply=()=>{
  const rot=mq.matches,w=innerWidth,h=innerHeight;
  root.classList.toggle('rotated',rot);
  if(rot){Object.assign(body.style,{width:h+'px',height:w+'px',transform:`translate(${w}px,0) rotate(90deg)`})}
  else{body.style.width=body.style.height=body.style.transform=''}
  if(typeof cv!=='undefined'&&typeof resize==='function'){resize();if(rot){W=h;H=w;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR)}}
 };
 addEventListener('resize',apply);apply();
 // プレイ中に 持ちかたが かわったら 一時停止（つづきは 自分で）
 const onTurn=()=>{apply();if(typeof mode!=='undefined'&&mode==='play'&&typeof pause==='function')pause()};
 mq.addEventListener?mq.addEventListener('change',onTurn):mq.addListener(onTurn);
 // 最初の タップで 全画面＋横向き固定（ユーザー操作の中でないと ブラウザが ゆるさない）
 let tried=false;
 const tryLock=()=>{
  if(tried||!matchMedia('(pointer:coarse)').matches)return;tried=true;
  try{
   const el=root,fs=el.requestFullscreen||el.webkitRequestFullscreen;
   const lock=()=>{try{const p=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(p&&p.catch)p.catch(()=>{})}catch(e){}};
   if(fs&&!document.fullscreenElement){const p=fs.call(el);if(p&&p.then)p.then(lock,()=>{});else lock()}else lock();
  }catch(e){}
 };
 addEventListener('pointerdown',tryLock,{capture:true,passive:true});
})();
