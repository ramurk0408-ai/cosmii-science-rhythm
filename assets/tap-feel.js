'use strict';
// ボタンの 手ざわり（tap-lab の A ぷにっ）
//  おした しゅんかん ぐにゅっと つぶれて、ぷるんと ゆれて もどる。やわらかい「ポッ」＋ みじかい ふるえ。
const tapAt=[-1e9,-1e9,-1e9,-1e9];
// ボタンの よこ・たての のび（index.html の ボタン描画から よぶ）
window.tapSquish=function(l){
 const k=(performance.now()-tapAt[l])/1000;if(k>=.4)return[1,1];if(k<.05)return[1.18,.78];
 const e=k/.4,w=.22*Math.exp(-e*5)*Math.cos(e*14);return[1+w,1-w];
};
const tapBasePress=press;
press=function(lane){
 if(mode==='play'&&P&&!P.ended&&!held[lane]){
  tapAt[lane]=performance.now();
  try{const t=ac.currentTime,o=ac.createOscillator(),gn=ac.createGain();o.type='sine';o.frequency.setValueAtTime(700+lane*60,t);o.frequency.exponentialRampToValueAtTime(300,t+.09);   // ポッ
   gn.gain.setValueAtTime(.16,t);gn.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+.11)}catch(e){}
  try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}
 }
 return tapBasePress.apply(this,arguments);
};
