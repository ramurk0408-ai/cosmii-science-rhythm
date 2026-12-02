'use strict';
// 分子サイファー（テスト）：元素サイファーの バトル（曲・キャラ・ゲージ・演出）は そのまま、
// 4択の かわりに「相手が 出した 分子を、元素ボタンで くみたてて 返す」。
//  相手のターン：分子の おだいを ラップ（前半は 見本を おして みせる）
//  自分のターン：白い 線（タイミングだけ）に あわせて 元素を えらんで おす → そろうと できた！
//  ヒントは だんだん へる：A 名前＋式＋見本 → B 式だけ → C 名前だけ。まちがえた 分子は 後半に もう一度。
const MB_SUB='₀₁₂₃₄₅₆₇₈₉';
const MB_MOLS={
 He :{n:'ヘリウム',icon:'🎈',p:[['He',1]],fact:'ヘリウムは 1つで ふわふわ。風船が うかぶ。',ang:[]},
 H2 :{n:'水素',icon:'⚡',p:[['H',2]],fact:'水素は 2つ くっついて H₂。燃えると 水に なる。',ang:[180,0]},
 O2 :{n:'酸素',icon:'🫁',p:[['O',2]],fact:'空気の 約2割。息を すると 体に とりこむ。',ang:[180,0]},
 H2O:{n:'水',icon:'💧',p:[['H',2],['O',1]],c:'O',fact:'水素が 燃える（酸素と むすびつく）と 水に なる。',ang:[215,325]},
 N2 :{n:'窒素',icon:'🥔',p:[['N',2]],fact:'空気の 約8割。お菓子の 袋にも 入って しけるのを ふせぐ。',ang:[180,0]},
 CO2:{n:'二酸化炭素',icon:'🥤',p:[['C',1],['O',2]],c:'C',fact:'息を はくと 出る。炭酸ジュースの あわ。植物は これで 光合成。',ang:[180,0]},
 CH4:{n:'メタン',icon:'🔥',p:[['C',1],['H',4]],c:'C',fact:'都市ガスの おもな 成分。燃やして お湯を わかす。',ang:[45,135,225,315]},
 NH3:{n:'アンモニア',icon:'🌱',p:[['N',1],['H',3]],c:'N',fact:'つんと くさい におい。畑の 肥料の 原料に なる。',ang:[90,210,330]},
};
// 10ラウンド：A（見本あり）×4 → B（式だけ）×4 → C（名前だけ・まちがえた ものは B で もう一度）×2
const MB_PLAN=[['He','A'],['H2','A'],['O2','A'],['H2O','A'],['N2','B'],['CO2','B'],['CH4','B'],['NH3','B'],['H2O','C'],['CO2','C']];
const MB_NAMES={H:'水素',He:'ヘリウム',Li:'リチウム',Be:'ベリリウム',B:'ホウ素',C:'炭素',N:'窒素',O:'酸素',F:'フッ素',Ne:'ネオン'};
const MB_ATOM={H:'#ffffff',He:'#ffd45e',C:'#5b5f73',N:'#5aa0ff',O:'#ff6b6b',Ne:'#ff9a3d',F:'#8cc94d',Li:'#c58bff'};
const MB_POOL=['H','O','C','N','He','Ne','F','Li'];
// 自分の 原子ノーツ＝黄緑の 非言語ボーカルの 出だし（2,4,4.75,5.5,6,6.5,7拍）から えらぶ
const MB_PL={1:[4],2:[4,6],3:[4,5.5,7],4:[2,4,5.5,7],5:[2,4,4.75,6,7]};
// 相手の 見本＝ブルーの 声の 出だし（0,.75,1.5,2,3,4,4.75,5.5,6拍）から えらぶ
const MB_OP={1:[4],2:[4,6],3:[3,4.75,6],4:[2,3,4.75,6],5:[1.5,2,3,4.75,6]};
const mbAtoms=m=>m.p.flatMap(([s,k])=>Array(k).fill(s));
const mbF=m=>m.p.map(([s,k])=>s+(k>1?MB_SUB[k]:'')).join('');
const mbShuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

RAP_SONG.title='分子サイファー';RAP_SONG.unit='8分子 / 非言語ボーカル / くみたて';
document.title='分子サイファー（テスト）';
$('.select-heading small').textContent='分子を くみたてて 返す ラップバトル（テスト）';
{const l2=document.querySelector('#title .l2');if(l2)l2.innerHTML='<span>分子</span><br>サイファー<span class="logo-bang">!</span>'}

// ラウンドに 分子を わりあてる（後半の もう一度は 遊んでいる とちゅうで さしかえる）
function mbAssign(C,r,key,stage,again=false){
 const m=MB_MOLS[key],at=mbAtoms(m),need=[...new Set(at)],f=mbF(m),i=r.i,cb=4+i*16,rb=cb+8,T=b=>C.rapTime(b);
 r.key=key;r.m=m;r.stage=stage;r.again=again;r.state='wait';r.toast=null;
 r.lanes=mbShuffle([...need,...mbShuffle(MB_POOL.filter(s=>!need.includes(s))).slice(0,4-need.length)]);
 r.slots=at.map(s=>({s,fill:false,t:0}));
 r.notes=MB_PL[at.length].map(k=>({b:rb+k,t:T(rb+k),done:false}));
 r.end=r.notes[r.notes.length-1].t+.2;
 // 見本（A だけ）：相手の 声に あわせて 原子を 1つずつ 見せる。相手の レーンも その 元素の レーンに。
 r.demo=stage==='A'?MB_OP[at.length].map((k,j)=>({b:cb+k,t:T(cb+k),s:at[j],fired:false})):[];
 for(const d of r.demo){const o=C.opp.find(n=>Math.abs(n.b-d.b)<.01);if(o)o.lane=r.lanes.indexOf(d.s)}
 r.call.text=stage==='A'?`${m.n}！ ${f}！ まねして 返して！`:stage==='B'?`${again?'もう一度！ ':''}${f}！ ${f}を つくって 返して！`:`${m.n}！ 化学式で 返して！`;
 r.reply.text=stage==='A'?`${m.n}（${f}）を つくれ！`:stage==='B'?`${f} を つくれ！`:`${m.icon} ${m.n} を つくれ！`;
}
const mbBaseChart=buildChart;
buildChart=function(s,d){
 const C=mbBaseChart(s,d);if(s.id!=='elements-rap')return C;
 C.notes=[];C.ans=[];C.asks=[];C.molR=[];
 MB_PLAN.forEach(([key,stage],i)=>{const r={i,call:C.phrases[i*2],reply:C.phrases[i*2+1]};mbAssign(C,r,key,stage);C.molR.push(r)});
 return C;
};
const mbOn=()=>song&&song.id==='elements-rap'&&P&&P.molR;
// 原子を おす
const mbBasePress=press;
press=function(lane){
 if(mode==='play'&&mbOn()&&!P.ended){
  const t=judgeTime();let best=null,br=null;
  for(const r of P.molR)for(const n of r.notes)if(!n.done&&Math.abs(n.t-t)<=.16&&(!best||Math.abs(n.t-t)<Math.abs(best.t-t))){best=n;br=r}
  if(best){
   held[lane]=true;best.done=true;const now=performance.now(),sym=br.lanes[lane],slot=br.slots.find(x=>!x.fill&&x.s===sym),e=Math.abs(best.t-t);
   P.strumFlash[lane]=now;P.lastHitLane=lane;
   if(slot){
    slot.fill=true;slot.t=now;const good=e<.06;P.cnt[good?0:1]++;P.score+=good?300:200;P.combo++;P.maxCombo=Math.max(P.maxCombo,P.combo);
    P.pl={lane,t:now,miss:P.pl.miss,hold:false};P.pops.push({text:good?'ぴったり！':'いいね！',color:good?'#ffe066':'#7fd3ff',born:now});
    const fx=window.ELEMENT_FACTS&&ELEMENT_FACTS[sym];br.toast={text:`${fx?fx.icon+' ':''}${sym} ${MB_NAMES[sym]||''}`,t:now,l:lane};
    for(let i=0;i<10;i++)P.sparks.push({lane,a:Math.random()*6.28,v:140+Math.random()*180,born:now});
    osc(P.bus,ac.currentTime,660+br.slots.filter(x=>x.fill).length*110,'triangle',.08,.12);
   }else{
    const need=br.slots.some(x=>x.s===sym);P.combo=0;P.pl.miss=now;P.health=Math.max(.1,P.health-.015);
    br.toast={text:need?`${sym}は もう たりてるよ`:`${sym}（${MB_NAMES[sym]}）は 入ってないよ`,t:now,l:lane,ng:true};
    P.pops.push({text:'おしい',color:'#c58bff',born:now});osc(P.bus,ac.currentTime,220,'triangle',.08,.18);
   }
   return;
  }
 }
 return mbBasePress(lane);
};
const mbBaseAuto=autoJudge;
autoJudge=function(){
 mbBaseAuto();if(!mbOn()||P.ended||mode!=='play')return;
 const t=judgeTime(),st=heard(),now=performance.now();
 for(const r of P.molR){
  // 後半の ラウンドは、相手が 歌いはじめる 前に「まちがえた 分子」に さしかえる
  if(r.stage==='C'&&!r.checked&&st>r.call.t0-1.2){r.checked=true;const miss=P.molR.find(q=>q.state==='ng'&&!q.revenged&&q.i<r.i);if(miss){miss.revenged=true;mbAssign(P,r,miss.key,'B',true)}}
  for(const d of r.demo)if(!d.fired&&st>=d.t){d.fired=true;d.at=now}
  for(const n of r.notes)if(!n.done&&t-n.t>.16){n.done=true;P.miss++;P.combo=0;P.pl.miss=now;P.health=Math.max(.1,P.health-.02);P.pops.push({text:'ミス',color:'#c58bff',born:now})}
  if(r.state==='wait'&&t>r.end){
   r.at=now;const lane=P.lastHitLane||0,f=mbF(r.m);
   if(r.slots.every(x=>x.fill)){r.state='ok';P.score+=r.again?1600:800;P.health=Math.min(1,P.health+.06);answerFx('ok',lane,r.again);r.reply.text=`${f}＝${r.m.n}！ できた！`}
   else{r.state='ng';P.health=Math.max(.1,P.health-.05);answerFx('ng',lane,r.again);r.reply.text=`こたえは ${f}（${r.m.n}）`}
  }
 }
};
// ---- 描画
function mbT(t,x,y,px,fill,big=false,align='center'){
 t=String(t);g.save();g.font=/^[\x20-\x7e]*$/.test(t)?`800 ${px}px "Baloo 2"`:`400 ${px}px "Mochiy Pop One","Baloo 2"`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.miterLimit=2;
 if(big){g.lineWidth=px*.42;g.strokeStyle='#4665a955';g.strokeText(t,x,y+px*.1);g.lineWidth=px*.38;g.strokeStyle='#fff';g.strokeText(t,x,y);g.lineWidth=px*.16;g.strokeStyle='#4665a9';g.strokeText(t,x,y)}
 else{g.lineWidth=Math.max(3,px*.26);g.strokeStyle='#fff';g.strokeText(t,x,y)}
 g.fillStyle=fill;g.fillText(t,x,y);g.restore();
}
function mbFormula(m,x,y,px,fill){g.save();const parts=[];let w=0;
 for(const [s,k] of m.p){g.font=`800 ${px}px "Baloo 2"`;const a=g.measureText(s).width+px*.08;parts.push([s,px,0,a]);w+=a;if(k>1){g.font=`800 ${px*.58}px "Baloo 2"`;const b=g.measureText(k).width+px*.06;parts.push([String(k),px*.58,px*.3,b]);w+=b}}
 g.restore();let cx=x-w/2;for(const [t,p,dy,a] of parts){mbT(t,cx+a/2,y+dy,p,fill,dy===0);cx+=a}}
function mbBall(x,y,sym,r,a=1){g.save();g.globalAlpha*=a;const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,'#fff');gr.addColorStop(1,MB_ATOM[sym]||'#ccc');
 g.fillStyle=gr;g.strokeStyle='#4665a9';g.lineWidth=Math.max(2,r*.1);g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
 g.font=`800 ${Math.round(r*(sym.length>1?.85:1.05))}px "Baloo 2"`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=sym==='C'?'#fff':'#3f5f99';g.fillText(sym,x,y+r*.06);g.restore()}
function mbModel(m,x,y,R){
 const at=mbAtoms(m);if(at.length===1){mbBall(x,y,at[0],R);return}
 const c=m.c,others=c?at.filter((s,i)=>!(s===c&&i===at.indexOf(c))):at;
 const pos=others.map((s,i)=>{const a=m.ang[i]*Math.PI/180,d=R*(c?1.35:.75);return[s,x+Math.cos(a)*d,y+Math.sin(a)*d]});
 g.save();g.strokeStyle='#4665a9';g.lineWidth=R*.22;if(c)for(const [,px,py] of pos){g.beginPath();g.moveTo(x,y);g.lineTo(px,py);g.stroke()}g.restore();
 for(const [s,px,py] of pos.filter(p=>p[2]<y))mbBall(px,py,s,R*(s==='H'?.7:1));if(c)mbBall(x,y,c,R);for(const [s,px,py] of pos.filter(p=>p[2]>=y))mbBall(px,py,s,R*(s==='H'?.7:1));
}
// タイミングの 見せかた（動き）を くらべる。画面の 左上の ボタンで きりかえ（スマホでも）。?cue=0〜4 でも えらべる。
const MB_CUES=[{k:'ring',name:'A まる'},{k:'ball',name:'B ボール'},{k:'slot',name:'C わく'},{k:'hop',name:'D ジャンプ'},{k:'bar',name:'E ぼう'}];
let mbCue=(()=>{const q=new URLSearchParams(location.search).get('cue'),v=q!=null?+q:+(localStorage.getItem('mb_cue')||0);return v>=0&&v<MB_CUES.length?v:0})();
{const st=document.createElement('style');st.textContent='#mbCue{position:fixed;left:6px;top:6px;z-index:6;display:flex;gap:4px}#mbCue button{min-height:34px;border:0;border-radius:10px;padding:4px 9px;font:400 12px "Mochiy Pop One",sans-serif;background:#f5fcffee;color:#4f76aa;box-shadow:0 2px #7fb4dd55}#mbCue button[aria-pressed=true]{background:#ffd45e;color:#7a5718}body[data-mode=title] #mbCue,body[data-mode=result] #mbCue{display:none}';document.head.append(st);
 const bar=document.createElement('div');bar.id='mbCue';document.body.append(bar);
 const draw=()=>{bar.innerHTML=MB_CUES.map((c,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===mbCue}">${c.name}</button>`).join('')};
 bar.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;e.preventDefault();mbCue=+b.dataset.i;localStorage.setItem('mb_cue',mbCue);draw()});draw()}
const mbBaseFrame=playFrame;
playFrame=function(){
 // 上の 曲名ラベルだけ さしかえる
 const baseText=text;if(mbOn())text=function(t,...a){if(typeof t==='string'&&t.startsWith('元素サイファー / '))t='分子サイファー / くみたて ラップバトル（テスト）';return baseText.call(this,t,...a)};
 try{mbBaseFrame()}finally{text=baseText}
 if(!mbOn())return;
 const st=heard(),now=performance.now(),portrait=W<H,big=Math.min(W,H);
 const s=Math.min(W*(portrait?.16:.1),H*(window.TOUCH?.17:.13),104),gap=portrait||window.TOUCH?W/4:s*1.18,sx=W/2-gap*1.5,sy=H-s*.85,spd=(sy+s)/1.25;
 const r=P.molR.find(q=>st<q.reply.t1)||P.molR[P.molR.length-1];
 const live=st>=r.call.t0-.3;
 const n=r.slots.length,R=Math.min(s*.3,big*.05),sg=R*2.5,x0=W/2-sg*(n-1)/2,yy=sy-s*1.75,slotX=i=>x0+i*sg;
 const cue=MB_CUES[mbCue].k,BT=P.beat||.5;
 // D：記号が ジャンプして、着地した ときに おす
 const hopDur=Math.min(.42,BT*.9);let hop=0;
 if(cue==='hop')for(const q of P.molR)for(const nn of q.notes){if(nn.done)continue;const dt=nn.t-st;if(dt>=0&&dt<hopDur)hop=Math.max(hop,Math.sin(Math.PI*(1-dt/hopDur)))}
 // E：いまの 白い ぼう（くらべる 用）
 if(cue==='bar')for(const q of P.molR)for(const nn of q.notes){if(nn.done)continue;const dt=nn.t-st;if(dt>1.4||dt<-.16)continue;const y=sy-dt*spd,bx=sx-gap*.55,w=gap*4.1;
  g.save();g.globalAlpha=Math.min(1,(1.4-dt)/.3);g.shadowColor='#fff';g.shadowBlur=14;g.fillStyle='#fff';g.strokeStyle='#4665a9';g.lineWidth=3;g.beginPath();g.roundRect(bx,y-s*.09,w,s*.18,s*.09);g.fill();g.shadowBlur=0;g.stroke();g.restore()}
 if(live){
  // ボタンの 元素記号（タイミングが ちかづくと 光る）＋ 名前
  const nx=r.notes.find(q=>!q.done),near=nx?clamp01(1-(nx.t-st)/.6):0;
  for(let l=0;l<4;l++){const x=sx+l*gap;quizBig(x,sy-hop*s*.5,s,r.lanes[l],l,'',r.state==='wait'?near:0);mbT(MB_NAMES[r.lanes[l]]||'',x,Math.min(H-8,sy+s*.62),Math.max(10,s*.17),'#4776b8')}
  // わく（原子の 数）
  if(st>=r.reply.t0-1.5||r.stage==='A')r.slots.forEach((sl,i)=>{const x=slotX(i);
   if(sl.fill){const k=Math.min(1,(now-sl.t)/180);mbBall(x,yy,sl.s,R*(1.3-.3*k))}
   else{g.save();g.setLineDash([5,5]);g.strokeStyle='#4665a9aa';g.lineWidth=3;g.fillStyle='#ffffffaa';g.beginPath();g.arc(x,yy,R,0,7);g.fill();g.stroke();g.restore();
    if(r.stage==='A')mbT(sl.s,x,yy,R*.9,'#9db7d8');if(r.state==='ng')mbBall(x,yy,sl.s,R,.5)}});
  const ring=(x,y,rad,a,col,lw)=>{g.save();g.globalAlpha=a;g.lineWidth=lw+4;g.strokeStyle='#4665a9';g.beginPath();g.arc(x,y,rad,0,7);g.stroke();g.lineWidth=lw;g.strokeStyle=col;g.stroke();g.restore()};
  // A：4つの ボタンに まるが ちぢんで くる（ボタンの ふちに かさなったら おす）
  if(cue==='ring')for(const nn of r.notes){if(nn.done)continue;const dt=nn.t-st;if(dt<0||dt>.9)continue;const k=dt/.9;
   for(let l=0;l<4;l++)ring(sx+l*gap,sy,s*.55+s*1.1*k,Math.min(1,(1-k)*1.6),'#fff',Math.max(3,s*.07))}
  // C：つぎの わくに まるが ちぢんで くる
  if(cue==='slot')r.notes.forEach((nn,i)=>{if(nn.done)return;const dt=nn.t-st;if(dt<0||dt>.9)return;const k=dt/.9;ring(slotX(i),yy,R*1.1+R*2.6*k,Math.min(1,(1-k)*1.6),'#ffcf49',Math.max(3,R*.22))});
  // B：ボールが わくから わくへ はねて、着地で おす（カラオケの ボール）
  if(cue==='ball'&&r.notes.length&&r.state==='wait'){const ns=r.notes,first=ns[0].t-BT;
   if(st>first-.3&&st<ns[ns.length-1].t+.3){let i=ns.findIndex(q=>st<=q.t);const br=R*.62;let x,y;
    if(i<0){x=slotX(ns.length-1);y=yy-R-br}
    else{const pt=i?ns[i-1].t:first,px=i?slotX(i-1):x0-sg,u=clamp01((st-pt)/(ns[i].t-pt)),h=R*2.4*Math.min(1,Math.max(.45,(ns[i].t-pt)/.6));x=px+(slotX(i)-px)*u;y=yy-R-br-h*Math.sin(Math.PI*u)}
    g.save();g.globalAlpha=.25;g.fillStyle='#4665a9';g.beginPath();g.ellipse(x,yy-R*.98,br*.9,br*.3,0,0,7);g.fill();g.restore();
    const gr=g.createRadialGradient(x-br*.3,y-br*.35,br*.1,x,y,br);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#ffcf49');g.save();g.shadowColor='#fff';g.shadowBlur=12;g.fillStyle=gr;g.strokeStyle='#4665a9';g.lineWidth=3;g.beginPath();g.arc(x,y,br,0,7);g.fill();g.shadowBlur=0;g.stroke();g.restore()}}
 // 相手の 見本：声に あわせて 原子が ぽんっと 出る
  const os=Math.min(H*.4,W*.29);
  for(const d of r.demo){if(!d.fired)continue;const k=(now-d.at)/900;if(k>1)continue;g.save();g.globalAlpha=1-Math.max(0,k-.6)/.4;mbBall(W*.23+os*.62,H*.84-os*.75-k*30,d.s,big*.05*(1+.3*Math.max(0,1-k*5)));g.restore()}
 }
 // おした 元素の ひとこと
 if(r.toast){const k=(now-r.toast.t)/900;if(k<1){g.save();g.globalAlpha=1-Math.max(0,k-.7)/.3;mbT(r.toast.text,sx+r.toast.l*gap,sy-s*1.2-k*16,Math.max(12,s*.22),r.toast.ng?'#a487d8':'#4776b8');g.restore()}}
 // できた！／こたえ カード（演出の あと 約2.5秒）。つぎの おだい（左の ふきだし）を かくさないよう 右がわに
 const done=[...P.molR].reverse().find(q=>q.state!=='wait');
 if(done){const k=(now-done.at-700)/1000;if(k>=0&&k<2.6){
  const cw=Math.min(W*.44,460),ch=Math.min(H*.38,big*.4),cx=W-cw/2-W*.03,cy=H*.38,a=Math.min(1,k/.15,(2.6-k)/.25),sc=1+.12*Math.exp(-k*8);
  g.save();g.globalAlpha=a;g.translate(cx,cy);g.scale(sc,sc);g.fillStyle=done.state==='ok'?'#fffdf2':'#f4f1fa';g.strokeStyle=done.state==='ok'?'#7bd23a':'#9a8cc0';g.lineWidth=5;g.beginPath();g.roundRect(-cw/2,-ch/2,cw,ch,16);g.fill();g.stroke();
  mbT(done.state==='ok'?'できた！':'こたえ',-cw/2+12,-ch/2+ch*.13,ch*.1,done.state==='ok'?'#5cb82a':'#8c73b3',false,'left');
  mbModel(done.m,-cw*.3,-ch*.02,ch*.12);
  g.font=`${Math.round(ch*.22)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(done.m.icon,cw*.03,-ch*.06);
  mbFormula(done.m,cw*.29,-ch*.17,ch*.17,'#ff7eb6');mbT(done.m.n,cw*.29,ch*.03,ch*.11,'#4776b8',true);
  const fs=Math.max(11,ch*.075);g.font=`400 ${fs}px "Mochiy Pop One"`;const lines=[];let line='';for(const c of done.m.fact){if(g.measureText(line+c).width>cw-30&&line){lines.push(line);line=''}line+=c}lines.push(line);
  lines.slice(0,2).forEach((L,i)=>mbT(L,0,ch*.27+i*fs*1.45,fs,'#4776b8'));
  g.restore();
 }}
};
const mbBaseFinish=finish;
finish=function(){
 mbBaseFinish();if(!mbOn())return;
 const ok=P.molR.filter(r=>r.state==='ok').length;
 $('#rSong').textContent=`分子サイファー（テスト） / できた 分子 ${ok}/${P.molR.length}`;
 $('#rMemo').innerHTML='<h3>📓 きょうの 分子メモ</h3>'+P.molR.map(r=>`<div>${r.state==='ok'?'◯':'✕'} ${r.m.icon} <b>${mbF(r.m)}</b> ${r.m.n}${r.again?'（もう一度）':''} … ${r.m.fact}</div>`).join('');
};
