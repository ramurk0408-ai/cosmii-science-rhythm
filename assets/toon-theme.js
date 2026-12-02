'use strict';
// Shared canvas finish: colored typography, no ink outlines.
const toonTextColors={
 '#fff':'#3f6d9e','#ffffff':'#3f6d9e','#fff4cf':'#4876a1','#fffdf6':'#4876a1',
 '#ffcf49':'#b78422','#ffe066':'#ba8929','#ffd56a':'#b88b29','#cfc0e2':'#6389a9','#ddd0ee':'#6389a9',
 '#c5b7d9':'#7998b1','#d6cee8':'#6487a8','#b9aecb':'#7697b2','#cfc6ff':'#638ab7',
 '#c4ff57':'#4d976d','#b8ff50':'#4c9974','#ff8ed0':'#bc689f','#ffb5dc':'#c2769e',
 '#35e7ff':'#3989b9','#a8f52a':'#65984e','#ff49b8':'#c35d98','#ffcd45':'#b38530',
 '#f57ab4':'#b95e94','#44bded':'#3d8dbb','#8cc94d':'#63944f','#f4bd42':'#ae802c',
 '#090910':'#416d9c','#11101d':'#416d9c','#16152b':'#416d9c'
};
text=function(t,x,y,font,fill,align='center',stroke=0){
 g.save();g.font=font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=toonTextColors[fill]||fill;g.fillText(t,x,y);g.restore();
};
const toonButton=new Image();toonButton.src='assets/toon/tap-button.png';
arrow=function(x,y,s,lane,fill,stroke,lw){
 g.save();g.translate(x,y);
 g.fillStyle=COL[lane];g.beginPath();g.roundRect(-s*.47,-s*.46,s*.94,s*.99,s*.19);g.fill();
 if(toonButton.complete&&toonButton.naturalWidth){g.drawImage(toonButton,-s*.43,-s*.47,s*.86,s*.86)}
 if(fill===LIGHT[lane]){g.globalAlpha=.25;g.fillStyle='#fff';g.beginPath();g.roundRect(-s*.47,-s*.46,s*.94,s*.99,s*.19);g.fill()}
 g.restore();
};
const sticker=document.querySelector('.crew-sticker');if(sticker)sticker.textContent=document.body.dataset.audience==='junior'?'いっしょに あそぼう':'LET’S LEARN!';
Object.assign(toonTextColors,{'#ff9e7a':'#bf725c','#7fd3ff':'#4188b0','#b8f08f':'#648f53','#c58bff':'#8c73b3','#ffd56a':'#ac852f'});
