'use strict';
// Original wordless character voice: glottal buzz, moving vowel resonances,
// scooped pitch and vibrato. No speech engine, phonemes, or spoken samples.
function nonverbalVoice(dest,t,hz,duration,who,vowel=0){
 const player=who==='pl',formants=[[580,1750],[900,1400],[450,2650],[680,2200],[480,1250]];
 const pair=formants[vowel%formants.length],o=ac.createOscillator(),sub=ac.createOscillator(),v=ac.createGain();
 o.type=player?'square':'sawtooth';sub.type='triangle';
 const target=hz*(player?2:2**(5/12)),end=t+duration,tail=.025;
 // Fast pitch scoop, dry stop and bright nasal resonance for a punchy game voice.
 o.frequency.setValueAtTime(target*.86,t);o.frequency.exponentialRampToValueAtTime(target,t+.022);o.frequency.setValueAtTime(target,end-.025);o.frequency.exponentialRampToValueAtTime(target*(duration>.25?1.06:.98),end+tail);
 sub.frequency.value=target;const subGain=ac.createGain();subGain.gain.value=.13;sub.connect(subGain).connect(v);
 const grit=ac.createWaveShaper(),curve=new Float32Array(256);for(let i=0;i<curve.length;i++)curve[i]=Math.tanh(1.6*(i/255*2-1))/Math.tanh(1.6);grit.curve=curve;grit.oversample='2x';o.connect(grit);
 pair.forEach((f,i)=>{const bp=ac.createBiquadFilter(),level=ac.createGain();bp.type='bandpass';bp.Q.value=i?6:4;bp.frequency.setValueAtTime(f*(player?1.15:1)*.9,t);bp.frequency.exponentialRampToValueAtTime(f*(player?1.15:1),t+duration*.45);level.gain.value=i?.34:.72;grit.connect(bp).connect(level).connect(v)});
 const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=player?8:6.5;depth.gain.setValueAtTime(0,t);depth.gain.setValueAtTime(0,t+.07);depth.gain.linearRampToValueAtTime(target*.009,t+.12);lfo.connect(depth).connect(o.frequency);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.66,t+.006);v.gain.exponentialRampToValueAtTime(.46,t+.035);v.gain.setValueAtTime(.46,Math.max(t+.036,end-.03));v.gain.exponentialRampToValueAtTime(.0001,end+tail);v.connect(dest);
 for(const source of [o,sub,lfo]){source.start(t);source.stop(end+tail+.01)}
 return {frequency:target,start:t,end:end+tail,who};
}
function scheduleNonverbalBattle(dest,t0,chart){
 const roots=[261.63,220,174.61,196],scale=[0,4,7,9,12],events=[];
 const motifs=[[0,2,1,3,2,0,1,2,4],[2,2,1,0,1,2,3,2,0],[0,1,2,4,3,2,1,2,0]];
 for(let i=0;i<10;i++){
  const motif=motifs[i%3],call=chart.opp.filter(n=>Math.floor((n.b-4)/16)===i);
  call.forEach((n,j)=>{const hz=roots[i%4]*2**(scale[motif[j]]/12),length=[.28,.28,.36,.6,.28,.28,.3,.34,.82][j];events.push(nonverbalVoice(dest,t0+n.t,hz,chart.beat*length,'opp',[2,2,0,1,3,2,0,3,1][j]))});
 }
 for(let i=0;i<10;i++){
  const rb=12+i*16;
  for(const [j,k] of [2,4,4.75,5.5,6,6.5,7].entries()){
   // Echo the call's hook, then finish with a higher held note.
   const motif=motifs[i%3],degree=motif[[0,5,6,7,8,7,8][j]],hz=roots[i%4]*2**(scale[degree]/12);
   events.push(nonverbalVoice(dest,t0+(chart.rapTime?chart.rapTime(rb+k):(rb+k)*chart.beat),hz,chart.beat*[.55,.25,.3,.3,.32,.28,.82][j],'pl',[2,2,0,3,1,3,1][j]));
  }
 }
 return events;
}
