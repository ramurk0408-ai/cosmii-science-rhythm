'use strict';
// ゲーム画面の 文字（text-lab の A ポップ）
//  日本語＝Mochiy Pop One、英数字だけ＝Baloo 2。
//  大きい 文字（判定・カウント・せいかい！）＝白の 太ふち＋紺ふち＋下に かげ、色は 明るい まま。
//  小さい 文字（問題・歌詞・スコア）＝白ふち＋読みやすい 濃い色（toon-theme の 色がえ）。
// 小さい 文字の はばは もとの フォント以下に おさえる（ふきだしの 折り返し・レイアウトを くずさない）。大きい 文字は そのまま。
// Mochiy は 文字の 種類ごとに 分かれて とどくので、かな＋ゲームで 出る 漢字を 先に よむ
const POP_SAMPLE=(()=>{let k='';for(let c=0x3041;c<=0x30fa;c++)k+=String.fromCharCode(c);return k+'ー！？、。・／記号元素択返答一度拍曲名前問題正解歌声右左上下手番相手自分0123456789'})();
if(document.fonts)['400 40px "Mochiy Pop One"','800 40px "Baloo 2"'].forEach(f=>document.fonts.load(f,POP_SAMPLE).catch(()=>{}));
const popAscii=t=>/^[\x20-\x7e]*$/.test(t);
function popText(t,x,y,font,fill,align='center',big){
 t=String(t);const px=+(font.match(/([\d.]+)px/)||[0,16])[1];big??=px>=26;
 g.save();g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.miterLimit=2;
 g.font=font;const w0=g.measureText(t).width;
 g.font=popAscii(t)?`800 ${px}px "Baloo 2","Zen Maru Gothic",sans-serif`:`400 ${px}px "Mochiy Pop One","Zen Maru Gothic",sans-serif`;
 const w1=g.measureText(t).width;g.translate(x,y);if(!big&&w1>w0&&w0>0){const k=w0/w1;g.scale(k,k)}   // 小さい 文字だけ、つぶさず まるごと 小さく
 if(big){
  g.lineWidth=px*.42;g.strokeStyle='#4665a955';g.strokeText(t,0,px*.1);
  g.lineWidth=px*.38;g.strokeStyle='#fff';g.strokeText(t,0,0);
  g.lineWidth=px*.16;g.strokeStyle='#4665a9';g.strokeText(t,0,0);
  g.fillStyle=fill;g.fillText(t,0,0);
 }else{
  g.lineWidth=Math.max(3,px*.26);g.strokeStyle='#fff';g.strokeText(t,0,0);
  g.fillStyle=(typeof toonTextColors!=='undefined'&&toonTextColors[fill])||fill;g.fillText(t,0,0);
 }
 g.restore();
}
text=function(t,x,y,font,fill,align='center'){popText(t,x,y,font,fill,align)};
fxText=function(t,x,y,size,fill){popText(t,x,y,`900 ${size}px "Zen Maru Gothic"`,fill,'center',true)};
