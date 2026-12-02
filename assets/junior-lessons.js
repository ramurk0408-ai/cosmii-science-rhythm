'use strict';
const JUNIOR_LESSONS=[
 {id:'junior-seasons-v1',title:'きせつの リズム',goal:'しぜんの ようすから きせつを えらぼう',opp:'pendulum',oppName:'ピンク・コスミー',character:'pink',bpm:92,root:196,mechanic:'cycle',hook:'1しょうせつで 1ねん。きせつが きたら タップ！',howto:'① きせつの おとを きく　② はりを みる<br>③ きせつが きたら タップ　④ おとだけで あてる',phaseTitles:['① きせつの おとを きこう','② はりに あわせて タップ','③ じぶんで タップ','④ はりなし！ おとで わかる？'],tip:'おさんぽで、いまの きせつを みつけよう。ばしょや としで ようすは かわるよ。',
 items:[
  {key:'spring',name:'さくらが さくのは？',symbol:'はる',pair:'さくらが さく、はる',question:'さくらが さくのは、いつかな？'},
  {key:'summer',name:'せみが なくのは？',symbol:'なつ',pair:'せみが なく、なつ',question:'せみが なくのは、いつかな？'},
  {key:'autumn',name:'どんぐりを ひろうのは？',symbol:'あき',pair:'どんぐりを ひろう、あき',question:'どんぐりを ひろうのは、いつかな？'},
  {key:'winter',name:'ゆきだるまを つくるのは？',symbol:'ふゆ',pair:'ゆきだるまを つくる、ふゆ',question:'ゆきだるまを つくるのは、いつかな？'}]},
 {id:'junior-grow-v1',title:'たねから はなへ',goal:'ひまわりの そだつ じゅんを えらぼう',opp:'drop',oppName:'ブルー・コスミー',character:'blue',bpm:80,root:220,mechanic:'grow',hook:'じゅんばんに せいかいすると、きょくも そだつ！',howto:'① そだつ じゅんを きく　② じゅんばんに えらぶ<br>③ せいかいで がっきが ふえる　④ さいごまで そだてる',phaseTitles:['① そだつ じゅんを きこう','② じゅんばんに たたこう','③ じぶんで そだてよう','④ ばしょを かえて そだてよう'],tip:'ほんものの ひまわりも そだてて、めや はを よく みてみよう。そだつには じかんが かかるよ。',
 items:[
  {key:'seed',name:'はじめに まくのは？',symbol:'たね',pair:'はじめに まくのは、たね',question:'はじめに まくのは、なにかな？'},
  {key:'sprout',name:'たねの つぎは？',symbol:'め',pair:'たねから、めが でる',question:'たねの つぎに、でるのは なにかな？'},
  {key:'leaves',name:'めが そだつと？',symbol:'は',pair:'めが そだつと、はが ふえる',question:'めが そだつと、なにが ふえるかな？'},
  {key:'flower',name:'おおきく そだつと？',symbol:'はな',pair:'おおきく そだつと、はなが さく',question:'おおきく そだつと、なにが さくかな？'}]},
 {id:'junior-greetings-v1',title:'くらしの あいさつ',goal:'ばめんに あう ことばを えらぼう',opp:'spark',oppName:'レッド・コスミー',character:'red',bpm:84,root:174.61,mechanic:'words',hook:'えらんだら、ことばの リズムで たたこう！',howto:'① こえを きく　② あう ことばを えらぶ<br>③ お・は・よ・う と 1おんずつ たたく　④ ばしょを かえて ためす',phaseTitles:['① ことばの リズムを きこう','② まねして いってみよう','③ じぶんで えらぼう','④ ばしょを かえて ためそう'],tip:'おうちや がっこうでも、あいてに つたえてみよう。あいさつには いろいろな いいかたが あるよ。',
 items:[
  {key:'morning',name:'あさ おきたら？',symbol:'おはよう',mora:['お','は','よ','う'],pair:'あさ おきたら、おはよう',question:'あさ おきたら、なんて いう？'},
  {key:'meal',name:'たべる まえは？',symbol:'いただきます',mora:['い','た','だ','き','ま','す'],pair:'たべる まえは、いただきます',question:'たべる まえは、なんて いう？'},
  {key:'thanks',name:'なにか してもらったら？',symbol:'ありがとう',mora:['あ','り','が','と','う'],pair:'してもらったら、ありがとう',question:'なにか してもらったら、なんて いう？'},
  {key:'night',name:'ねる まえは？',symbol:'おやすみ',mora:['お','や','す','み'],pair:'ねる まえは、おやすみ',question:'ねる まえは、なんて いう？'}]}
];
JUNIOR_LESSONS.forEach(s=>{s.lab='elements';s.unit=s.goal;s.pats=[0,0,0,0,0];s.lines=[];s.facts=[];s.explanation='';s.items.forEach(e=>{e.read=e.symbol;e.image=new Image();e.image.src='assets/junior/'+e.key+'.png'})});
