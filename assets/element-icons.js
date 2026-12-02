'use strict';
// 元素の イラスト（キャンバスで かく・どの 端末でも おなじ 見た目）。記号を イラストに のせられる 場所（label）を かえす。
//  He＝風船 / H＝水の しずく / Li＝電池 / Be＝宇宙望遠鏡の 金の 鏡 / B＝スライム / C＝ダイヤモンド / N＝ポテチの 袋 / O＝空気の あわ / F＝歯みがき粉 / Ne＝ネオンサイン
(()=>{
const INK='#4665a9';
function gloss(g,x,y,rx,ry,a=.75){g.save();g.globalAlpha*=a;g.fillStyle='#fff';g.beginPath();g.ellipse(x,y,rx,ry,-.5,0,7);g.fill();g.restore()}
function fillStroke(g,fill,lw){g.fillStyle=fill;g.fill();g.lineWidth=lw;g.strokeStyle=INK;g.stroke()}
function grad(g,y0,y1,c0,c1){const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,c0);gr.addColorStop(1,c1);return gr}
const ICONS={
 He:{color:'#ffc93c',draw(g,S,lw){ // 風船
  g.beginPath();g.moveTo(0,S*.3);g.bezierCurveTo(S*.06,S*.36,-S*.06,S*.42,0,S*.48);g.lineWidth=lw*.7;g.strokeStyle=INK;g.stroke();
  g.beginPath();g.moveTo(-S*.05,S*.33);g.lineTo(S*.05,S*.33);g.lineTo(0,S*.27);g.closePath();fillStroke(g,'#f0a92a',lw*.7);
  g.beginPath();g.ellipse(0,-S*.08,S*.33,S*.38,0,0,7);fillStroke(g,grad(g,-S*.46,S*.3,'#fff1a8','#ffc93c'),lw);gloss(g,-S*.14,-S*.27,S*.07,S*.12);
  return{x:0,y:-S*.07,s:S*.34}}},
 H:{color:'#4cc3ff',draw(g,S,lw){ // 水の しずく
  g.beginPath();g.moveTo(0,-S*.48);g.bezierCurveTo(S*.12,-S*.28,S*.36,-S*.06,S*.33,S*.14);g.arc(0,S*.14,S*.33,0,Math.PI);g.bezierCurveTo(-S*.36,-S*.06,-S*.12,-S*.28,0,-S*.48);g.closePath();
  fillStroke(g,grad(g,-S*.48,S*.47,'#c8f0ff','#4cc3ff'),lw);gloss(g,-S*.13,-S*.02,S*.05,S*.11);
  return{x:0,y:S*.13,s:S*.36}}},
 Li:{color:'#8cc94d',draw(g,S,lw){ // 電池
  g.beginPath();g.roundRect(-S*.1,-S*.47,S*.2,S*.1,S*.03);fillStroke(g,'#cfd6e6',lw*.8);
  g.beginPath();g.roundRect(-S*.24,-S*.39,S*.48,S*.86,S*.08);fillStroke(g,grad(g,-S*.4,S*.47,'#d9f7a8','#7cc23f'),lw);
  g.save();g.beginPath();g.roundRect(-S*.24,-S*.39,S*.48,S*.86,S*.08);g.clip();g.fillStyle='#5fa52a';g.fillRect(-S*.3,S*.3,S*.6,S*.2);g.restore();
  g.fillStyle='#fff';g.fillRect(-S*.035,-S*.32,S*.07,S*.02);g.fillRect(-S*.01,-S*.345,S*.02,S*.07);gloss(g,-S*.15,-S*.15,S*.035,S*.14,.6);
  return{x:0,y:S*.04,s:S*.32}}},
 Be:{color:'#ffcf49',draw(g,S,lw){ // 宇宙望遠鏡の 金の 鏡（六角形）
  const hex=(x,y,r)=>{g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()};
  const r=S*.15,dx=r*Math.sqrt(3),cells=[[0,0],[dx,0],[-dx,0],[dx/2,r*1.5],[-dx/2,r*1.5],[dx/2,-r*1.5],[-dx/2,-r*1.5]];
  for(const [x,y] of cells){hex(x,y,r*.96);fillStroke(g,grad(g,y-r,y+r,'#fff3b0','#f2b51f'),lw*.7)}
  g.beginPath();g.moveTo(0,-S*.48);g.lineTo(0,-S*.4);g.lineWidth=lw*.7;g.strokeStyle=INK;g.stroke();g.beginPath();g.arc(0,-S*.48,S*.03,0,7);fillStroke(g,'#ffcf49',lw*.5);
  gloss(g,-dx/2-S*.03,-r*1.5-S*.03,S*.03,S*.06,.8);
  return{x:0,y:0,s:S*.3}}},
 B:{color:'#5fd8b4',draw(g,S,lw){ // スライム
  g.beginPath();g.moveTo(-S*.42,S*.36);g.bezierCurveTo(-S*.46,S*.05,-S*.3,-S*.4,0,-S*.4);g.bezierCurveTo(S*.3,-S*.4,S*.46,S*.05,S*.42,S*.36);
  g.quadraticCurveTo(S*.3,S*.42,S*.22,S*.36);g.quadraticCurveTo(S*.16,S*.5,S*.08,S*.36);g.quadraticCurveTo(0,S*.42,-S*.1,S*.36);g.quadraticCurveTo(-S*.18,S*.46,-S*.26,S*.36);g.closePath();
  fillStroke(g,grad(g,-S*.4,S*.45,'#c9fff0','#43c89e'),lw);gloss(g,-S*.2,-S*.2,S*.06,S*.1);gloss(g,S*.22,-S*.05,S*.03,S*.03,.6);
  return{x:0,y:S*.02,s:S*.36}}},
 C:{color:'#9fdcff',draw(g,S,lw){ // ダイヤモンド
  const t=-S*.26,m=-S*.06,b=S*.44,w1=S*.26,w2=S*.46;
  g.beginPath();g.moveTo(-w1,t);g.lineTo(w1,t);g.lineTo(w2,m);g.lineTo(0,b);g.lineTo(-w2,m);g.closePath();fillStroke(g,grad(g,t,b,'#f2fbff','#8fd3ff'),lw);
  g.lineWidth=lw*.55;g.strokeStyle=INK;g.beginPath();g.moveTo(-w2,m);g.lineTo(w2,m);g.moveTo(-w1*.35,t);g.lineTo(-w1*.6,m);g.lineTo(0,b);g.lineTo(w1*.6,m);g.lineTo(w1*.35,t);g.stroke();
  for(const [x,y,k] of [[S*.36,-S*.4,1],[-S*.4,-S*.34,.6]]){g.save();g.translate(x,y);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=lw*.4;g.beginPath();for(let i=0;i<8;i++){const rr=i%2?S*.025*k:S*.07*k,a=i*Math.PI/4;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.stroke();g.restore()}
  return{x:0,y:S*.06,s:S*.3}}},
 N:{color:'#ffa53c',draw(g,S,lw){ // ポテチの 袋（中に 窒素）
  const z=(y,dir)=>{for(let i=0;i<=8;i++)g.lineTo(-S*.32+i*S*.08,y+(i%2?dir*S*.035:0))};
  g.beginPath();g.moveTo(-S*.32,-S*.4);z(-S*.4,-1);g.quadraticCurveTo(S*.42,0,S*.32,S*.4);for(let i=8;i>=0;i--)g.lineTo(-S*.32+i*S*.08,S*.4+(i%2?S*.035:0));g.quadraticCurveTo(-S*.42,0,-S*.32,-S*.4);g.closePath();
  fillStroke(g,grad(g,-S*.4,S*.44,'#ffe08a','#ff9a2e'),lw);
  g.beginPath();g.ellipse(S*.16,S*.24,S*.09,S*.06,-.3,0,7);fillStroke(g,'#ffe9a8',lw*.5);gloss(g,-S*.2,-S*.18,S*.04,S*.12,.6);
  return{x:-S*.02,y:-S*.03,s:S*.34}}},
 O:{color:'#7fd3ff',draw(g,S,lw){ // 空気の あわ
  for(const [x,y,r] of [[S*.34,-S*.34,S*.08],[S*.42,-S*.12,S*.05],[-S*.38,S*.3,S*.06]]){g.beginPath();g.arc(x,y,r,0,7);fillStroke(g,'#e9f9ff',lw*.6);gloss(g,x-r*.35,y-r*.35,r*.25,r*.25,.9)}
  g.beginPath();g.arc(-S*.02,S*.02,S*.36,0,7);fillStroke(g,grad(g,-S*.34,S*.38,'#ffffff','#a9e4ff'),lw);gloss(g,-S*.18,-S*.16,S*.07,S*.1);
  return{x:-S*.02,y:S*.04,s:S*.36}}},
 F:{color:'#44bded',draw(g,S,lw){ // 歯みがき粉
  g.beginPath();g.moveTo(-S*.3,-S*.38);g.lineTo(S*.3,-S*.38);g.lineTo(S*.17,S*.28);g.lineTo(-S*.17,S*.28);g.closePath();fillStroke(g,'#ffffff',lw);
  g.save();g.clip();g.fillStyle='#bfeaff';g.fillRect(-S*.4,S*.12,S*.8,S*.2);g.restore();g.beginPath();g.moveTo(-S*.3,-S*.38);g.lineTo(S*.3,-S*.38);g.lineTo(S*.17,S*.28);g.lineTo(-S*.17,S*.28);g.closePath();g.lineWidth=lw;g.strokeStyle=INK;g.stroke();
  g.beginPath();g.roundRect(-S*.33,-S*.47,S*.66,S*.1,S*.02);fillStroke(g,'#dfe7f5',lw*.8);
  g.beginPath();g.roundRect(-S*.1,S*.28,S*.2,S*.18,S*.03);fillStroke(g,'#44bded',lw*.8);
  g.beginPath();g.moveTo(S*.3,-S*.2);g.quadraticCurveTo(S*.48,-S*.3,S*.42,-S*.44);g.lineWidth=S*.06;g.lineCap='round';g.strokeStyle='#bfeaff';g.stroke();g.lineCap='butt';
  return{x:0,y:-S*.1,s:S*.3}}},
 Ne:{color:'#ff5d8f',neon:true,draw(g,S,lw){ // ネオンサイン（記号そのものが 光る）
  g.lineWidth=lw*.6;g.strokeStyle=INK;g.beginPath();g.moveTo(-S*.22,-S*.44);g.lineTo(-S*.28,-S*.26);g.moveTo(S*.22,-S*.44);g.lineTo(S*.28,-S*.26);g.stroke();
  g.beginPath();g.roundRect(-S*.46,-S*.26,S*.92,S*.58,S*.08);fillStroke(g,'#3a2d63',lw);
  g.beginPath();g.roundRect(-S*.4,-S*.2,S*.8,S*.46,S*.05);g.lineWidth=lw*.5;g.strokeStyle='#6c5aa8';g.stroke();
  return{x:0,y:S*.03,s:S*.36}}},
};
// 記号を のせる（シールふう）。ネオンは 光る 線で。
function label(g,sym,x,y,px,neon,glow=1){
 g.save();g.font=`800 ${Math.round(px)}px "Baloo 2",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 if(neon){g.shadowColor='#ff4f7e';g.shadowBlur=px*.5*glow;g.lineWidth=px*.12;g.strokeStyle='#ff7aa5';g.strokeText(sym,x,y);g.shadowBlur=px*.25*glow;g.fillStyle='#ffe3ee';g.fillText(sym,x,y)}
 else{g.lineWidth=px*.3;g.strokeStyle='#fff';g.strokeText(sym,x,y);g.lineWidth=px*.13;g.strokeStyle=INK;g.strokeText(sym,x,y);g.fillStyle='#fff';g.fillText(sym,x,y)}
 g.restore();
}
// draw(g,記号,x,y,大きさ,{label:true/false}) → 記号を のせる 場所 {x,y,s}（画面の 座標）
// Generated Cosmii-style artwork. Keep the vector artwork as a load-error fallback.
const artBase=new URL('toon/elements/',document.currentScript.src);
const images={};
const anchors={H:[0,.13,.36],He:[0,-.12,.32],Li:[0,.05,.32],Be:[0,0,.28],B:[0,.04,.36],C:[0,0,.30],N:[0,-.04,.34],O:[-.02,.04,.36],F:[0,-.05,.30],Ne:[0,.15,.32]};
const ready=Promise.all(Object.keys(ICONS).map(sym=>new Promise(resolve=>{
 const im=images[sym]=new Image();
 im.onload=()=>resolve(true);im.onerror=()=>resolve(false);
 im.src=new URL(sym+'.png',artBase).href;
})));
function draw(g,sym,x,y,S,o={}){
 const ic=ICONS[sym];if(!ic)return{x,y,s:S*.3};const lw=Math.max(2,S*.035);
 g.save();g.translate(x,y);let L;const im=images[sym];
 if(im.complete&&im.naturalWidth){
  g.drawImage(im,-S/2,-S/2,S,S);
  const a=anchors[sym];L={x:S*a[0],y:S*a[1],s:S*a[2]};
 }else L=ic.draw(g,S,lw);
 g.restore();
 const spot={x:x+L.x,y:y+L.y,s:L.s};
 if(o.label)label(g,sym,spot.x,spot.y,spot.s*(sym.length>1?1:1.2),ic.neon,o.glow??1);
 return spot;
}
window.ElementIcons={draw,label,ICONS,images,ready};
})();
