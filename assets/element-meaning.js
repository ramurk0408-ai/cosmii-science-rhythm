'use strict';
// 元素サイファー「いみで 4択」（テスト）：4択の バトルは そのまま、元素が「なにか」を いっしょに 覚える。
//  1回の プレイで 5元素。前半5問＝ヒントあり（名前＋読み方＋身近な もの）→ 後半5問＝同じ 5元素を いみだけで（順番は シャッフル）。
//  問いは イラスト（文字を 読まなくて いい）。答えると 記号が イラストに はりつく（element-icons.js）。
//  まちがえた 元素・まだ 出て いない 元素から えらぶので、くりかえし あそぶと 10元素 ぜんぶ まわる。
const EM_DIST={H:['He','N','O','Ne'],He:['H','Ne','Be','F'],Li:['Be','B','F','He'],Be:['B','Li','He','Ne'],B:['Be','C','N','F'],C:['O','N','B','H'],N:['Ne','O','H','C'],O:['C','N','F','H'],F:['Ne','O','He','Li'],Ne:['N','He','F','H']};
const emStore=store.get('em_record',{});   // {H:{ok:1,ng:0,last:時刻}}
function emPick(){
 // まちがえが 多い → 出た 回数が 少ない → ひさしぶり の 順。同じ 点は ランダム。
 const score=s=>{const r=emStore[s]||{ok:0,ng:0,last:0};return (r.ng-r.ok)*10-(r.ok+r.ng)*3-r.last/1e12+Math.random()};
 return RAP_ELEMENTS.map(e=>e[0]).sort((a,b)=>score(b)-score(a)).slice(0,5);
}
RAP_SONG.unit='5元素 / いみで 4択 / 非言語ボーカル';
document.title='元素サイファー';
$('.select-heading small').textContent='5元素を、名前 → イラスト の 順に 4択で';

const emBaseChart=buildChart;
buildChart=function(s,d){
 const C=emBaseChart(s,d);if(s.id!=='elements-rap'||!C.ans)return C;
 const pick=emPick(),later=rapShuffle(pick);if(later[0]===pick[4])later.push(later.shift());   // 5問目と 6問目が 同じに ならない
 const order=[...pick,...later];
 C.ans.forEach((a,i)=>{
  const sym=order[i],[,name,read,letters]=RAP_ELEMENTS.find(e=>e[0]===sym),f=ELEMENT_FACTS[sym],stage=i<5?'A':'B',call=C.phrases[i*2];
  const wrong=rapShuffle(EM_DIST[sym]).slice(0,3),lanes=a.choices.map(c=>c.lane);
  a.choices=[sym,...wrong].map((text,j)=>({lane:lanes[j],text,correct:j===0}));
  a.answer=sym;a.em={sym,name,f,stage};
  if(stage==='A'){call.text=`${f.icon} ${read}！ ${letters}！ ${f.where}の ${name}！`;a.ph.text=`${name}の 記号は？ 4択で 返そう！`;a.question=`${name}（${f.where}）の 記号は？`}
  else{call.text=`${f.icon} ${f.quiz}`;a.ph.text='いみから 思い出して 4択で 返そう！';a.question=f.quiz}
  a.full=`${sym}！ ${name}！ ${f.where}`;
 });
 C.asks=[];   // 相手の「？」マークは ふきだしの 問題文に かさなるので 出さない
 return C;
};
// ---- イラストで 出題（文字を 読まなくて いい）。答えると 記号が とんで いって イラストに ぴたっと はりつく（icon-lab の A）。
//  場所：画面の まん中・レーン 1 と 2 の あいだ（ノーツに かさならない はば）。相手が 歌いはじめて から つぎの 問いまで。
const emEase=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3),emBack=t=>{t=Math.max(0,Math.min(1,t));return 1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2)};
// 「せいかい！」「おしい！」の 文字は イラストに かさなるので 出さない（ハナマル・紙ふぶき・けむりは のこす）
// （pop-text.js が あとから fxText を 入れなおすので、読みこみが おわってから けす）
addEventListener('load',()=>{fxText=function(){}});
const emBaseFrame=playFrame;
playFrame=function(){
 emBaseFrame();
 const on=song&&song.id==='elements-rap'&&P&&P.ans&&P.ans[0]&&P.ans[0].em&&window.ElementIcons;if(!on)return;
 const st=heard(),now=performance.now(),a=P.ans.find(q=>st>=P.phrases[q.i*2].t0-.2&&st<q.ph.t1);if(!a)return;
 const portrait=W<H,s=Math.min(W*(portrait?.16:.1),H*(window.TOUCH?.17:.13),104),gap=portrait||window.TOUCH?W/4:s*1.18,sx=W/2-gap*1.5,sy=H-s*.85;
 const S=Math.min(H*.3,gap*.62,W*.16),ix=W/2,iy=Math.min(H*.56,sy-s*1.05-S*.5),sym=a.answer;
 const intro=emBack((st-P.phrases[a.i*2].t0+.2)/.35),bob=Math.sin(now/420)*S*.025;
 const sp=ElementIcons.draw(g,sym,ix,iy+bob,S*intro);
 const k=a.done&&a.at?(now-a.at)/1000-(a.correct?0:.45):-1;   // まちがいは 0.45秒 あとに こたえを はる
 if(k<0){g.save();g.setLineDash([5,4]);g.strokeStyle='#4665a9';g.lineWidth=3;g.fillStyle='#ffffffcc';g.beginPath();g.arc(sp.x,sp.y,sp.s*.62,0,7);g.fill();g.stroke();g.restore();
  popText('?',sp.x,sp.y,`800 ${Math.round(sp.s*.9)}px "Baloo 2"`,'#ffcf49','center',true);return}
 const t=k/.35,c=a.choices.find(q=>q.correct),fx=sx+c.lane*gap,fy=sy-s*.42;
 if(t<1){const e=emEase(t),x=fx+(sp.x-fx)*e,y=fy+(sp.y-fy)*e-Math.sin(Math.PI*t)*S*.5;const s2=s*(1-.4*e);quizBig(x,y+s2*.42,s2,sym,c.lane,'')}
 else{const pop=1+.25*Math.exp(-(t-1)*8);ElementIcons.label(g,sym,sp.x,sp.y,sp.s*(sym.length>1?1:1.2)*pop,ElementIcons.ICONS[sym].neon,1+Math.exp(-(t-1)*4));
  if(t<1.6)for(let i=0;i<10;i++){const an=i/10*6.28,r=sp.s*(.6+(t-1)*1.6);g.save();g.globalAlpha=Math.max(0,1-(t-1)/.6);g.fillStyle=i%2?'#ffe066':'#fff';g.beginPath();g.arc(sp.x+Math.cos(an)*r,sp.y+Math.sin(an)*r,3+S*.012,0,7);g.fill();g.restore()}}
};
const emBaseFinish=finish;
finish=function(){
 emBaseFinish();if(!(song&&song.id==='elements-rap'&&P.ans&&P.ans[0]&&P.ans[0].em))return;
 const now=Date.now();for(const a of P.ans){const r=emStore[a.answer]||(emStore[a.answer]={ok:0,ng:0,last:0});if(a.correct)r.ok++;else r.ng++;r.last=now}store.set('em_record',emStore);
 const A=P.ans.filter(a=>a.em.stage==='A'),B=P.ans.filter(a=>a.em.stage==='B');
 $('#rSong').textContent=`元素サイファー / 名前で ${A.filter(a=>a.correct).length}/5 ・ いみで ${B.filter(a=>a.correct).length}/5`;
 $('#rMemo').innerHTML='<h3>📓 きょうの 元素メモ</h3>'+A.map(a=>{const b=B.find(q=>q.answer===a.answer),{f,name,sym}=a.em;
  return `<div>${a.correct?'◯':'✕'}${b?(b.correct?'◯':'✕'):''} ${f.icon} <b>${sym}</b> ${name} … ${f.fact}</div>`}).join('')+'<div>左の ◯✕＝名前で、右の ◯✕＝いみで。まちがえた 元素は つぎも 出るよ。</div>';
};
