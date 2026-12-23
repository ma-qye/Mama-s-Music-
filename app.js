"use strict";
{
const $=i=>document.getElementById(i),rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],nice=s=>s.replace(/b/g,'♭').replace(/#/g,'♯');
const L='CDEFGAB',PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=n=>{const m=n.match(/^([A-G])([#b]?)(\d)$/);return 12*(+m[3]+1)+PC[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)};
const MAJ=[0,2,4,5,7,9,11],SOL=['do','re','mi','fa','so','la','ti'];
const scale=k=>{const i=L.indexOf(k[0]),r=PC[k[0]]+(k[1]=='#'?1:k[1]=='b'?-1:0);return MAJ.map((s,j)=>{const l=L[(i+j)%7],d=((r+s-PC[l])%12+18)%12-6;return l+(d>0?'#'.repeat(d):'b'.repeat(-d))})};
const pcOf=n=>(PC[n[0]]+[...n.slice(1)].reduce((a,c)=>a+(c=='#'?1:-1),0)+12)%12;

/* ---- saved progress ---- */
let S={days:{},sound:'piano',level:1,song:0,bpm:60};try{S=Object.assign(S,JSON.parse(localStorage.getItem('mms1')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('mms1',JSON.stringify(S))}catch(e){}};
const dk=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const allDone=()=>{const d=S.days[dk()]||{};return d.ear>=5&&d.hymn>=1&&d.sing>=3},bump=k=>{const b=allDone(),d=S.days[dk()]??={};d[k]=(d[k]||0)+1;save();today();if(!b&&allDone()){cheer('laugh');setTimeout(()=>party(true),700)}};

/* ---- sound ---- */
let ac,out,master,lim,live=new Set(),timers=[];
const audio=()=>{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();out=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=S.loud?1.9:.85;lim=ac.createDynamicsCompressor();lim.threshold.value=-3;lim.ratio.value=16;lim.attack.value=.002;out.connect(master).connect(lim).connect(ac.destination)}if(ac.state!='running')ac.resume();return ac};
const tone=(m,at=0,dur=.8,vol=.5)=>{audio();const t=ac.currentTime+.03+at,f=440*2**((m-69)/12),org=S.sound=='organ',g=ac.createGain(),end=t+dur+(org?.08:.45);
 g.gain.setValueAtTime(0,t);
 if(org){g.gain.linearRampToValueAtTime(vol*.4,t+.03);g.gain.setValueAtTime(vol*.4,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.07)}
 else{const dk=Math.max(.6,3.2-(m-40)*.035);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.setTargetAtTime(0,t+.01,dk/2.6);g.gain.setTargetAtTime(0,t+dur,.09)}
 g.connect(out);(org?[[1,.6],[2,.45],[3,.15],[4,.2]]:[[1,.65],[2,.3],[3,.13],[4,.07],[5,.03]]).forEach(([h,a])=>{const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f*h*(org?1:1+.0004*h*h);q.gain.setValueAtTime(a,t);if(!org&&h>1)q.gain.setTargetAtTime(a*.15,t,.5/h);o.connect(q).connect(g);o.start(t);o.stop(end);if(h==1)o.onended=()=>live.delete(g)});live.add(g)};
const later=(f,s)=>{timers.push(setTimeout(f,s*1000))};
let playing=false,rest=false,steps=null;
/* a real voice that cheers after each answer */
const VO={},VN=['yes1','yes2','yes3','mhm1','mhm2','wow1','wow2','ohno','laugh'];let voN=0,voSrc=null;
const loadVo=()=>VN.forEach(n=>{if(VO[n]===undefined){VO[n]=null;fetch('assets/voice/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>audio().decodeAudioData(b)).then(b=>VO[n]=b).catch(()=>{VO[n]=undefined})}});
const cheer=(n,vol=1)=>{if(S.cheer===false)return;loadVo();if(!VO[n])return;try{voSrc?.stop()}catch(e){}const q=ac.createBufferSource(),v=ac.createGain();q.buffer=VO[n];v.gain.value=vol*(S.loud?1.7:1);q.connect(v).connect(lim);q.start(ac.currentTime+.12);voSrc=q;window.__said=n};
const good=()=>cheer(['yes1','mhm1','yes2','mhm2','yes3'][voN++%5]);
/* confetti and claps when they do well: a small burst for one right answer, a big one for a streak or a finished piece */
const party=big=>{const P=window.Party;if(!P)return;try{P.confetti(big?110:40);if(S.claps!==false){audio();P.claps(big?2.2:.9,big?.45:.3)}}catch(e){}};
addEventListener('pointerdown',()=>{if(S.cheer!==false){audio();loadVo()}},{once:true});
const stop=()=>{timers.forEach(clearTimeout);timers=[];live.forEach(g=>{try{g.gain.cancelScheduledValues(0);g.gain.setTargetAtTime(0,ac.currentTime,.02)}catch(e){}});live.clear();playing=false;$('listen').textContent='Listen';$('whole').textContent='Play the whole hymn'};

/* ---- piano keys ---- */
const blk=m=>[1,3,6,8,10].includes(m%12);
const kb=(el,lo,hi,tap)=>{el.innerHTML='';const W=[];for(let m=lo;m<=hi;m++)if(!blk(m))W.push(m);const w=100/W.length,K={};
 for(let m=lo;m<=hi;m++){const d=document.createElement('div'),b=blk(m),i=W.filter(x=>x<m).length;d.className=b?'b':'w';d.style.left=(b?i*w-w*.3:i*w)+'%';d.style.width=(b?w*.6:w)+'%';el.append(d);K[m]=d}
 const at=e=>{const q=el.getBoundingClientRect(),x=(e.clientX-q.left)/q.width*100,y=(e.clientY-q.top)/q.height;if(x<0||x>=100||y<0||y>1)return null;if(y<.63)for(const m in K)if(blk(+m)){const l=parseFloat(K[m].style.left);if(x>=l&&x<l+w*.6)return +m}return W[Math.floor(x/w)]??null},P=new Map(),dn=(id,m)=>{const o=P.get(id);if(o===m)return;if(o!=null)K[o]?.classList.remove('dn');P.set(id,m);if(m!=null){K[m].classList.add('dn');tone(m);navigator.vibrate?.(7);tap?.(m,'tap');window.Hub?.screen(m)}};
 el.onpointerdown=e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}P.delete(e.pointerId);dn(e.pointerId,at(e))};el.onpointermove=e=>{if(P.has(e.pointerId)&&!steps)dn(e.pointerId,at(e))};el.onpointerup=el.onpointercancel=e=>{const m=P.get(e.pointerId);if(m!=null)K[m].classList.remove('dn');P.delete(e.pointerId)};
 const base=()=>{for(const m in K){K[m].className=blk(+m)?'b':'w';K[m].textContent=m%12==0?'C':''}};base();
 return{clear:base,light(m,c,t=''){if(K[m]){K[m].classList.add(c);K[m].textContent=t}},flash(m,c){if(K[m]){K[m].classList.add(c);setTimeout(()=>K[m].classList.remove(c),350)}}}};

/* ---- hymns: note,beats,finger,word. Left hand is a simple part written for this app. ---- */
const A1=['F4,1,3,lit- F4,1,2,tle F4,1,1,town G4,1,2,of','A4,.5,3,Beth- G4,.5,2, A4,.5,3,le- Bb4,.5,4, C5,1,5,hem, A4,1,3,How','Bb4,1,4,still A4,.5,3,we F4,.5,1, G4,1,3,see G4,1,2,thee'];
const word=(b,ws)=>{let i=0;return b.split(' ').map(t=>{const p=t.split(',');const had=p.slice(3).join(',');return p.slice(0,3).join(',')+','+(had?ws[i++]:'')}).join(' ')};
const SONGS=[{name:'Forest Green',what:'“O little town of Bethlehem”. Traditional English melody, in F major. B is flat.',key:'F',why:'The whole hymn uses three chords: F is home, B♭ is chord 4 and C is chord 5. Listen for C pulling you back to F at the end of a line.',
R:['C4,1,1,O',...A1,'F4,3,1,lie! C4,1,1,A-',word(A1[0],['bove','thy','deep','and']),word(A1[1],['dream-','less','sleep','The']),word(A1[2],['si-','lent','stars','go']),'F4,3,1,by: F4,.5,1,Yet A4,.5,2,','C5,1.5,4,in D5,.5,5,thy C5,.5,4,dark Bb4,.5,3, A4,.5,2,street G4,.5,1,','F4,.5,2,shin- G4,.5,1, A4,.5,2, Bb4,.5,3, C5,1,4,eth C4,1,1,The','F4,1,2,e- A4,1,4,ver- G4,1,3,last- F4,1,2,ing','C4,3,1,Light; C4,1,1,The',word(A1[0],['hopes','and','fears','of']),word(A1[1],['all','the','years','Are']),word(A1[2],['met','in','thee','to-']),'F4,3,1,night.'],
H:['','F Bb','F F','Bb C','F.','F Bb','F F','Bb C','F.','C C','F C','F Bb','C.','F Bb','F F','Bb C','F.'],
C:{F:['F3,1','F3 A3 C4|A3 C4'],Bb:['Bb2,5'],C:['C3,4']},V:{F:'C3 F3 A3',Bb:'Bb2 D3 F3',C:'C3 E3 G3'}},
{name:'Frogmore',what:'“Beloved, let us love”. Tune by W. Parratt, in D major. F and C are sharp.',key:'D',why:'D is home, G is chord 4 and A is chord 5. Em is chord 2, a softer cousin of G. The line that stops on A feels unfinished on purpose, then the last line comes home to D.',
R:['A4,1,4,Be-','B4,1,5,lov- G4,1,3,ed F#4,1,2,let E4,1,1,us','A4,3,3,love, D5,1,5,Love','C#5,2,4,is B4,2,3,of','A4,3,2,God: B4,1,5,In','G4,1,4,God F#4,1,3,a- E4,1,2,lone D4,1,1,hath','C#4,3,2,love A4,1,5,Its','F#4,2,3,true E4,2,2,a-','D4,3,1,bode.'],
H:['','G A','D.','A Em','A.','G Em','A.','D A','D.'],
C:{D:['D3,5'],G:['G3,2'],A:['A3,1'],Em:['E3,4']},V:{D:'D3 F#3 A3',G:'D3 G3 B3',A:'C#3 E3 A3',Em:'B2 E3 G3'}}];
let lhMode='one',hand='R',sec=0,song,secs;
const parse=()=>{song=SONGS[S.song];let t=0;song.bars=song.R.map((b,i)=>{const r=[];let u=0;b.split(' ').forEach(x=>{const [n,d,f,...w]=x.split(',');r.push({n,m:midi(n),d:+d,f,w:w.join(','),t:t+u,h:'r'});u+=+d});const l=[];let v=0;song.H[i].split(' ').filter(Boolean).forEach(c=>{const d=c.endsWith('.')?3:2;c=c.replace('.','');const [bn,bf]=song.C[c][0].split(',');l.push({c,d,t:t+v,h:'l',ns:lhMode=='one'?[bn]:song.V[c].split(' '),f:lhMode=='one'?bf:''});v+=d});const o={r,l,t,len:u};t+=u;return o});song.len=t;secs=[[0,2]];for(let i=3;i<song.bars.length;i+=2)secs.push([i,i+1])};
const secBars=()=>song.bars.slice(secs[sec][0],secs[sec][1]+1);
let kp,els=[];
const useR=()=>hand!='L',useL=()=>hand!='R';
const draw=()=>{const box=$('score');box.innerHTML='';els=[];if(!window.Vex){box.textContent='The sheet music did not load. The keys and sound still work.';return}
 const V=Vex.Flow,bars=secBars(),W=470,r=new V.Renderer(box,V.Renderer.Backends.SVG);r.resize(W,262);const c=r.getContext(),svg=box.querySelector('svg');svg.setAttribute('viewBox',`0 0 ${W} 262`);svg.removeAttribute('width');svg.removeAttribute('height');svg.style.cssText='width:100%;height:auto';
 const wt=bars.map(b=>Math.max(b.r.length,1.6)),sum=wt.reduce((a,b)=>a+b),head=sec?70:88;let x=16;
 const txt=(s,X,Y,z,b,f)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','text');e.textContent=s;e.setAttribute('x',X);e.setAttribute('y',Y);e.setAttribute('text-anchor','middle');e.style.cssText=`font:${b||400} ${z}px Figtree,sans-serif;fill:${f||'#2a0d17'}`;svg.append(e)};
 bars.forEach((b,i)=>{const w=(W-24-head)*wt[i]/sum+(i?0:head),s=new V.Stave(x,22,w),q=new V.Stave(x,142,w);if(!i){s.addClef('treble').addKeySignature(song.key);q.addClef('bass').addKeySignature(song.key);if(!sec){s.addTimeSignature('4/4');q.addTimeSignature('4/4')}}if(b==song.bars.at(-1)){s.setEndBarType(3);q.setEndBarType(3)}s.setContext(c);q.setContext(c);const nx=Math.max(s.getNoteStartX(),q.getNoteStartX());s.setNoteStartX(nx);q.setNoteStartX(nx);s.draw();q.draw();
  if(!i){for(const T of [3,1])new V.StaveConnector(s,q).setType(T).setContext(c).draw()}
  const du=d=>({.5:'8',1:'q',1.5:'qd',2:'h',3:'hd'})[d],ky=n=>n.replace(/(\d)/,'/$1').toLowerCase();
  const rn=b.r.map(n=>{const N=new V.StaveNote({keys:[ky(n.n)],duration:du(n.d),auto_stem:true});if(du(n.d).endsWith('d'))V.Dot.buildAndAttach([N],{all:true});return N});
  const ln=[];if(!b.l.length)ln.push(new V.StaveNote({keys:['d/3'],duration:'qr',clef:'bass'}));let u=0;b.l.forEach(n=>{const N=new V.StaveNote({keys:n.ns.map(ky),duration:du(n.d),clef:'bass',auto_stem:true});if(n.d==3)V.Dot.buildAndAttach([N],{all:true});ln.push(N);u+=n.d});if(b.l.length&&u<b.len)ln.push(new V.StaveNote({keys:['d/3'],duration:'qr',clef:'bass'}));
  const mk=a=>new V.Voice({num_beats:b.len,beat_value:4}).setMode(2).addTickables(a),v1=mk(rn),v2=mk(ln);const bm=V.Beam.generateBeams(rn,{groups:[new V.Fraction(2,4)]});
  new V.Formatter().joinVoices([v1]).joinVoices([v2]).format([v1,v2],Math.max(20,w-(nx-x)-16));v1.draw(c,s);v2.draw(c,q);bm.forEach(k=>k.setContext(c).draw());
  const el=N=>document.getElementById('vf-'+N.getAttribute('id'));
  b.r.forEach((n,j)=>{const X=rn[j].getAbsoluteX()+6;els.push([n,el(rn[j])]);txt(n.f,X,20,14,700,'#0a7a6f');if(n.w)txt(n.w,X,150,14.5,600)});
  b.l.forEach((n,j)=>{const X=ln[j].getAbsoluteX()+6;els.push([n,el(ln[j])]);txt(nice(n.c),X,255,15,700,'#a85f00')});x+=w})};
const mark=n=>{const e=els.find(x=>x[0]==n);e?.[1]?.classList.add(n.h=='r'?'onr':'onl')},unmark=()=>els.forEach(e=>e[1]?.classList.remove('onr','onl'));
const sol=m=>{const i=MAJ.indexOf(((m-pcOf(song.key))%12+12)%12);return i<0?'':SOL[i]};
const cue=(a,b='')=>{$('cue').textContent=a;$('cue2').textContent=b};
const setSong=()=>{parse();sec=Math.min(sec,secs.length-1);$('sName').textContent=song.name;$('sWhat').textContent=song.what;$('why').textContent=song.why;[...$('songs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==S.song));show()};
const range=()=>hand=='R'?[60,76]:hand=='L'?[45,60]:[45,76];
const show=()=>{const [a,b]=secs[sec];$('secName').textContent=a?`Bars ${a} and ${b}`:'Start to bar 2';$('prev').disabled=!sec;$('next').disabled=sec==secs.length-1;kp=kb($('kbPlay'),...range(),got);draw();$('secCh').innerHTML=[...new Set(secBars().flatMap(x=>x.l.map(n=>n.c)))].map(c=>`<span>${nice(c)}</span>`).join('');cue('Listen first, then try','Green is the right hand. Orange is the left hand.');steps=null};
const lightNote=n=>{if(n.h=='r')kp.light(n.m,'r',n.f);else n.ns.forEach(x=>kp.light(midi(x),'l',n.f))};
const run=(all,then)=>{stop();$('score').scrollIntoView({block:'start'});steps=null;playing=true;const bt=60/S.bpm,bars=all?song.bars:secBars(),t0=bars[0].t;if(all&&sec){sec=0;show()}
 const ev=bars.flatMap(b=>[...(useR()?b.r:[]),...(useL()?b.l:[])]),ts=[...new Set(ev.map(e=>e.t))].sort((a,b)=>a-b);
 later(()=>{ts.forEach(t=>later(()=>{if(all){const bi=song.bars.findLastIndex(b=>b.t<=t),si=secs.findIndex(s=>bi<=s[1]);if(si!=sec){sec=si;show()}}
  kp.clear();unmark();const on=ev.filter(e=>e.t<=t&&e.t+e.d>t);on.forEach(e=>{lightNote(e);mark(e);if(e.t==t)(e.h=='r'?[e.m]:e.ns.map(midi)).forEach(m=>tone(m,0,e.d*bt*.95,e.h=='r'?.5:lhMode=='one'?.34:.22))});const r=on.find(e=>e.h=='r'),l=on.find(e=>e.h=='l');cue(r?nice(r.n.slice(0,-1))+' · '+sol(r.m)+(l?'   over '+nice(l.c):''):l?nice(l.c)+' chord':'',r?.w?'“'+r.w+'”':'')},(t-t0)*bt));
  const last=bars.at(-1);later(()=>{kp.clear();unmark();stop();then?then():cue('Your turn','Press Teach me and the app will wait for each note.')},(last.t+last.len-t0)*bt+.2)},.15)};
/* teach: wait for the right note */
let si=0,need=new Set(),miss=0,tries=0,inp='tap';
const teach=()=>{$('retry').hidden=true;cue('Listen once…');run(false,()=>{const ev=secBars().flatMap(b=>[...(useR()?b.r:[]),...(useL()?b.l:[])]);steps=[...new Set(ev.map(e=>e.t))].sort((a,b)=>a-b).map(t=>ev.filter(e=>e.t==t));si=0;miss=0;ask()})};
const ask=()=>{kp.clear();unmark();if(si>=steps.length){steps=null;miss?good():cheer(pick(['wow1','wow2']));party(!miss);bump('hymn');$('retry').hidden=false;const more=sec<secs.length-1;cue(miss?`Finished, with ${miss} ${miss==1?'slip':'slips'}`:'Every note right!',miss?'Press Try again. Once more will make it smoother.':more?'Press Next for the next bars.':'You have reached the end of the hymn.');return}
tries=0;const st=steps[si];need=new Set(st.flatMap(e=>e.h=='r'?[e.m]:e.ns.map(midi)));st.forEach(e=>{lightNote(e);mark(e)});const r=st.find(e=>e.h=='r'),l=st.find(e=>e.h=='l');cue('Play '+[r&&nice(r.n.slice(0,-1))+' ('+sol(r.m)+')',l&&l.ns.map(x=>nice(x.slice(0,-1))).join(' ')].filter(Boolean).join(' with '),r?`Right hand, finger ${r.f}${r.w?' · “'+r.w+'”':''}`:l.f?`Left hand, finger ${l.f}`:`Left hand, ${nice(l.c)} chord`)};
const got=(m,src)=>{if(!steps||playing)return;if(src=='mic'){const hit=[...need].some(x=>(x-m)%12==0);if(hit)need.clear();else return}
 else if(need.has(m)){need.delete(m);if(need.size)return}else{miss++;kp.flash(m,'x');if(++tries>=3){[...need].forEach(x=>tone(x,0,1,.5));$('cue2').textContent='Listen, this is the one. Play the lit key.'}else $('cue2').textContent='Good try. Look for the lit key.';return}
 si++;ask()};

/* ---- microphone ---- */
let mic=null,buf,last=null,cnt=0,fired=null,low=1,onPitch=null;
const pitch=(b,sr)=>{let e=0;for(const v of b)e+=v*v;e=Math.sqrt(e/b.length);if(e<.008)return[0,e];const n=b.length>>1,mn=Math.floor(sr/1100),mx=Math.min(n-1,Math.floor(sr/85)),d=new Float32Array(mx+2);let s=0;for(let t=1;t<=mx+1;t++){let q=0;for(let i=0;i<n;i+=2){const z=b[i]-b[i+t];q+=z*z}s+=q;d[t]=s?q*t/s:1}
 let t=mn;while(t<mx&&d[t]>.15)t++;if(t>=mx)return[0,e];while(t<mx&&d[t+1]<d[t])t++;const a=d[t-1],c=d[t+1],k=a+c-2*d[t];return[sr/(t+(k?(a-c)/(2*k):0)),e]};
/* pick the phone's own microphone when a Bluetooth speaker is connected, since many speakers have none or switch to call mode */
const BT=/bluetooth|headset|hands.?free|airpods|buds|\bbt\b/i,MICA={echoCancellation:false,noiseSuppression:false,autoGainControl:false};
const phoneMic=async()=>{try{return(await navigator.mediaDevices.enumerateDevices()).find(d=>d.kind=='audioinput'&&d.label&&d.deviceId&&!/^(default|communications)$/.test(d.deviceId)&&!BT.test(d.label))}catch(e){return null}};
const getMic=async()=>{const md=navigator.mediaDevices,by=p=>md.getUserMedia({audio:{...MICA,deviceId:{exact:p.deviceId}}});let s;
 try{s=await md.getUserMedia({audio:MICA})}catch(e){if(/NotAllowed|Security/.test(e.name))throw e;const p=await phoneMic();if(!p)throw e;return by(p)}
 if(BT.test(s.getAudioTracks()[0]?.label||'')){const p=await phoneMic();if(p)try{const s2=await by(p);s.getTracks().forEach(t=>t.stop());return s2}catch(e){}}return s};
const micOn=async msg=>{if(mic){mic.getTracks().forEach(t=>t.stop());mic=null;msg('The microphone is off.');micLbl();return}
 try{const s=await getMic();mic=s;s.getAudioTracks()[0]?.addEventListener('ended',()=>{if(mic==s){mic=null;micLbl();msg('The microphone stopped. Tap Use the microphone to start it again.')}});audio();const an=ac.createAnalyser();an.fftSize=2048;ac.createMediaStreamSource(s).connect(an);buf=new Float32Array(2048);micLbl();msg('Listening. Play or sing one note at a time, close to the phone.');
  const loop=()=>{if(mic!=s)return;setTimeout(loop,45);if(playing||live.size&&onPitch==null)return;an.getFloatTimeDomainData(buf);const [f,e]=pitch(buf,ac.sampleRate);low=Math.min(low*1.02,e);if(!f){last=null;cnt=0;fired=null;return}const x=69+12*Math.log2(f/440),m=Math.round(x);onPitch?.(x);if(m==last)cnt++;else{last=m;cnt=1}if(cnt==3&&(m!=fired||e>low*1.7)||cnt>3&&m==fired&&e>low*1.7){fired=m;low=e;got(m,'mic');window.Hub?.mic(m)}};loop()}
 catch(e){msg(/NotAllowed|Security/.test(e.name)?'The microphone is blocked. Open this page in Chrome, then tap Allow when it asks for the microphone.':'The microphone could not start. If a Bluetooth speaker is connected, switch Bluetooth off, then tap Use the microphone again.')}};
const micLbl=()=>['mic1','mic2'].forEach(i=>$(i).textContent=mic?'Turn microphone off':'Use the microphone');
$('mic1').onclick=()=>micOn(t=>$('inMsg').textContent=t);$('mic2').onclick=()=>micOn(t=>$('earSub').textContent=t);
$('midi').onclick=()=>Hub.connect(t=>$('inMsg').textContent=t);

/* ---- ear ---- */
const KEYS=['C','G','D','A','E','B','F#','F','Bb','Eb','Ab','Db'];
const EX={note:['Name the note','You hear the key first, then one note. Which note of the scale is it?'],updown:['Higher or lower','Two notes. Is the second one higher or lower?'],chord:['Happy or sad chord','Major chords sound bright. Minor chords sound darker.'],beat:['Two time or three time','Clap along. Does the strong beat come every two or every three?'],change:['Spot the change','You hear a tune twice. One note changes the second time. Is it near the beginning or near the end?'],sing:['Sing it back','Listen to the note, then sing it. This trains your voice and your ear together.']};
let ex='note',Q=null,streak=0;
const LV={note:[[0,2,4],[0,1,2,3,4],[0,1,2,3,4,5,6]],updown:[[5,7,9],[2,3,4],[1,2]]};
const newQ=()=>{const l=S.level-1;let o={};
 if(ex=='note'){const k=l?pick(KEYS):'C',r=60+pcOf(k)-(pcOf(k)>6?12:0),d=pick(LV.note[l]),sc=scale(k);o={ans:d,opts:LV.note[l].map(i=>[i,SOL[i]+' · '+nice(sc[i])]),play:()=>{[0,3,4,0].forEach((c,i)=>chordAt(r,c,i*.55,.5));tone(r+MAJ[d],2.7,1.4);return 4.1},say:`It is ${SOL[d]}, the note ${nice(sc[d])}`,sub:'Key of '+nice(k)+' major',m:r+MAJ[d]}}
 if(ex=='updown'){const a=55+rnd(14),i=pick(LV.updown[l])*pick([1,-1]);o={ans:i>0?1:0,opts:[[1,'Higher'],[0,'Lower']],play:()=>{tone(a,0,.9);tone(a+i,1.1,1.1);return 2.2},say:i>0?'It went higher':'It went lower'}}
 if(ex=='chord'){const a=52+rnd(12),mi=rnd(2);o={ans:mi,opts:[[0,'Major'],[1,'Minor']],play:()=>{[0,mi?3:4,7].forEach((x,i)=>{if(l<2)tone(a+x,i*.45,.45,.4);tone(a+x,l<2?1.5:0,1.6,.3)});return l<2?3.1:1.6},say:mi?'It is minor':'It is major',sub:mi?'The middle note is three small steps above the lowest.':'The middle note is four small steps above the lowest.'}}
 if(ex=='beat'){const n=pick([2,3]),sp=[.55,.45,.36][l],r=55+rnd(6),tu=Array.from({length:n*4+1},()=>pick([0,2,4,5,7]));o={ans:n,opts:[[2,'Two time'],[3,'Three time']],play:()=>{for(let i=0;i<n*4+1;i++){const s=i%n==0;tone(r+12+tu[i],i*sp,sp*.8,s?.55:.2);if(s)tone(r-12,i*sp,sp,.5);else[4,7].forEach(x=>tone(r+x,i*sp,sp*.6,.14))}return(n*4+1)*sp},say:n==2?'It is in two time':'It is in three time',sub:n==2?'ONE two, ONE two':'ONE two three, ONE two three'}}
 if(ex=='change'){const n=8,r=60+rnd(5),sc=[0,2,4,5,7,9,11,12],a=[2];while(a.length<n)a.push(Math.max(0,Math.min(7,a.at(-1)+pick([-1,1,1,-1,2,-2]))));const e=rnd(2),i=e?6:1,b=[...a],j=[3,2,1][l];b[i]=a[i]>=4?a[i]-j:a[i]+j;const one=(z,t)=>z.forEach((d,q)=>tone(r+sc[d],t+q*.45,.42));o={ans:e,opts:[[0,'Near the beginning'],[1,'Near the end']],play:()=>{one(a,0);one(b,4.6);return 8.2},say:e?'It changed near the end':'It changed near the beginning'}}
 if(ex=='sing'){const m=pick([[60,62,64],[57,59,60,62,64,65],[55,57,58,60,62,63,65,67,69]][l]);o={m,opts:[],play:()=>{tone(m,0,2);return 2.1},say:''}}
 Q=o;Q.done=false;$('opts').innerHTML='';o.opts.forEach(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.dataset.v=v;b.onclick=()=>answer(v,b);$('opts').append(b)});$('singBox').hidden=ex!='sing';$('singBox').style.display=ex=='sing'?'grid':'none';$('needle').style.left='50%';hold=0;$('earMsg').textContent='Press Play when you are ready';$('earSub').textContent=streak>1?streak+' right in a row':'';Q.tries=0;$('earRetry').hidden=true};
const triad=(r,d)=>[0,2,4].map(i=>r+MAJ[(d+i)%7]+12*Math.floor((d+i)/7));
const chordAt=(r,d,at,dur)=>triad(r,d).forEach(m=>tone(m>r+12?m-12:m,at,dur,.24));
const playQ=()=>{stop();$('earMsg').textContent='Listen…';playing=true;const s=Q.play();later(()=>{playing=false;if(!Q.done)$('earMsg').textContent=ex=='sing'?'Now sing it':'What did you hear?'},s)};
const optBtns=()=>[...$('opts').children],showAns=()=>optBtns().find(x=>x.dataset.v==Q.ans)?.classList.add('ok');
const answer=(v,b)=>{if(Q.done||Q.wait)return;const ok=v===Q.ans,first=!Q.tries;b.classList.add(ok?'ok':'no');$('earMsg').parentNode.scrollIntoView({block:'center',behavior:'smooth'});
 if(!ok&&++Q.tries<3){Q.wait=true;streak=0;optBtns().forEach(x=>x.disabled=true);cheer('ohno',.7);$('earMsg').textContent='Good try! Listen again and have another go.';$('earSub').textContent=(3-Q.tries==1?'One more try':'Two more tries')+', then I will show you the answer.';$('earRetry').hidden=false;return}
 Q.done=true;$('earRetry').hidden=true;optBtns().forEach(x=>x.disabled=true);showAns();
 if(ok){streak=first?streak+1:0;first?streak%3?good():cheer(streak%2?'wow1':'wow2'):good();party(first&&streak%3==0);$('earMsg').textContent=(first?'Correct! ':'You got it! ')+Q.say;$('earSub').textContent=(Q.sub?Q.sub+'. ':'')+(streak>=5&&S.level<3?'Five in a row. Try the next level!':first?'':'Well done for trying again.')}
 else{streak=0;cheer('mhm2',.8);$('earMsg').textContent='Here is the answer. '+Q.say;$('earSub').textContent=(Q.sub?Q.sub+'. ':'')+'Press Play to hear it, then Next question.'}
 bump('ear')};
const retryQ=()=>{if(!Q)return;Q.wait=false;if(ex=='sing'){Q.done=false;hold=0;$('needle').style.left='50%'}optBtns().forEach(x=>{x.disabled=false;x.classList.remove('no','ok')});$('earRetry').hidden=true;playQ()};
let hold=0;const sungIt=()=>{if(Q.done)return;Q.done=true;$('earMsg').textContent='That is it! You matched the note';$('earSub').textContent='Press Try again to sing it once more, or Next question for another.';$('earRetry').hidden=false;good();party(true);bump('sing')};
onPitch=x=>{if(ex!='sing'||!Q||Q.done||$('v-ear').hidden)return;let d=((x-Q.m)%12+18)%12-6;$('needle').style.left=Math.max(3,Math.min(97,50+d*16))+'%';if(Math.abs(d)<.5){if(++hold>12)sungIt()}else{hold=Math.max(0,hold-2);$('earMsg').textContent=d<0?'A little higher':'A little lower'}};
$('selfOk').onclick=sungIt;$('earPlay').onclick=()=>Q?.wait?retryQ():playQ();$('earRetry').onclick=retryQ;$('earNext').onclick=()=>{newQ();playQ()};
$('exSel').innerHTML=Object.entries(EX).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
const setEx=k=>{stop();ex=k;$('exSel').value=k;$('exHelp').textContent=EX[k][1];streak=0;newQ()};$('exSel').onchange=e=>setEx(e.target.value);
const seg=(id,a,get,set)=>{const f=()=>{$(id).innerHTML='';a.forEach(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',get()==v);b.onclick=()=>{stop();set(v);f()};$(id).append(b)})};f()};
seg('lvls',[[1,'Level 1'],[2,'Level 2'],[3,'Level 3']],()=>S.level,v=>{S.level=v;save();streak=0;newQ()});
seg('hands',[['R','Right hand'],['L','Left hand'],['B','Both']],()=>hand,v=>{hand=v;show()});
seg('lhs',[['one','Left hand: one note'],['three','Left hand: full chords']],()=>lhMode,v=>{lhMode=v;parse();show()});

/* ---- listening while resting ---- */
let wl;const speak=t=>new Promise(r=>{$('restNow').textContent=t;let d=0;const f=()=>{if(!d){d=1;r()}};try{const u=new SpeechSynthesisUtterance(t.replace(/♭/g,' flat').replace(/♯/g,' sharp'));u.rate=.9;u.onend=f;speechSynthesis.speak(u)}catch(e){}setTimeout(f,4500)}),wait=s=>new Promise(r=>setTimeout(r,s*1000));
$('restBtn').onclick=async()=>{if(rest){rest=false;$('restBtn').textContent='Start listening';$('restNow').textContent='';stop();try{speechSynthesis.cancel()}catch(e){}wl?.release?.();return}
 stop();audio();const id=rest={};$('restBtn').textContent='Stop';try{wl=await navigator.wakeLock.request('screen')}catch(e){}let n=0;
 while(rest==id){const k=pick(['C','F','G','D']),r=60+pcOf(k)-(pcOf(k)>6?12:0),d=pick(LV.note[S.level-1]),sc=scale(k);await speak('Key of '+nice(k)+'. This is do.');if(rest!=id)break;tone(r,0,1.4);await wait(1.8);if(rest!=id)break;await speak('And this one?');if(rest!=id)break;tone(r+MAJ[d],0,1.8);await wait(5);if(rest!=id)break;await speak(`That was ${SOL[d]}, the note ${nice(sc[d])}.`);if(rest!=id)break;tone(r+MAJ[d],0,1.4);await wait(3);if(++n==5)bump('ear')}};

/* ---- chords ---- */
const kc=kb($('kbCh'),53,79);const ROM=['1','2','3','4','5','6','7'],QU=['','m','m','','','m','dim'],JOB=['Home. Songs usually start and end here.','A gentle step that likes to lead to 5.','A soft colour between home and 5.','Walks away from home. Warm and open.','Pulls strongly back to chord 1.','The sad cousin of chord 1. They share two notes.','Tense. It wants to move up to 1.'];
let key='C',root=60;const cname=d=>scale(key)[d]+QU[d],cnotes=d=>[0,2,4].map(i=>scale(key)[(d+i)%7]);
const hear=(d,at=0)=>{triad(root,d).forEach(m=>tone(m>79?m-12:m,at,1.1,.28));tone(root+MAJ[d]-12-(root+MAJ[d]>69?12:0),at,1.1,.3)};
const seeCh=d=>{kc.clear();triad(root,d).forEach((m,i)=>kc.light(m>79?m-12:m,'r',nice(cnotes(d)[i])));$('chMsg').textContent=nice(cname(d))+': '+nice(cnotes(d).join('  '));$('chSub').textContent='Chord '+ROM[d]+'. '+JOB[d]};
const cbtn=(d,small)=>{const b=document.createElement('button');b.innerHTML=`${nice(cname(d))}<small>${small??'chord '+ROM[d]}</small>`;b.onclick=()=>{stop();seeCh(d);hear(d)};return b};
const PR=[['Hymn style',[0,3,4,0],'Away from home, a pull, then back. Forest Green is built from these three chords.'],['Praise and highlife favourite',[0,4,5,3],'Four chords that turn round and round. Many worship songs sit on it.'],['The gentle turn',[0,5,3,4],'The 6 adds a little sadness before 4 and 5 lift it.'],['Jazz and gospel ending',[1,4,0],'2 leads to 5, and 5 leads home. Use it to finish a song.']];
const progs=()=>{$('progs').innerHTML='';PR.forEach(([n,c,w])=>{const d=document.createElement('div');d.className='prog';d.innerHTML=`<h3>${n}</h3><div class="chs">${c.map(x=>`<span>${nice(cname(x))}</span>`).join('')}</div><p>${w}</p>`;const b=document.createElement('button');b.textContent='Play it';b.onclick=()=>{stop();const sp=[...d.querySelectorAll('span')];c.forEach((x,i)=>later(()=>{seeCh(x);hear(x);sp.forEach((s,j)=>s.classList.toggle('on',j==i))},i*1.3));later(()=>sp.forEach(s=>s.classList.remove('on')),c.length*1.3)};d.append(b);$('progs').append(d)})};
const mel=(d=2)=>{$('mel').innerHTML='';scale(key).forEach((n,i)=>{const b=document.createElement('button');b.textContent=nice(n);b.setAttribute('aria-pressed',i==d);b.onclick=()=>{mel(i);tone(root+MAJ[i]+12)};$('mel').append(b)});$('fit').innerHTML='';[0,3,4,1,5,2].filter(c=>[0,2,4].some(i=>(c+i)%7==d)).forEach(c=>{const b=cbtn(c);b.addEventListener('click',()=>tone(root+MAJ[d]+12,0,1.3,.5));$('fit').append(b)})};
const setKey=k=>{key=k;root=60+pcOf(k)-(pcOf(k)>6?12:0);if(root<53)root+=12;$('cg').replaceChildren(...ROM.map((_,d)=>cbtn(d)));kc.clear();progs();mel()};
$('keySel').innerHTML=KEYS.map(k=>`<option value="${k}">${nice(k)} major</option>`).join('');$('keySel').onchange=e=>{stop();setKey(e.target.value)};

/* ---- today ---- */
const T=[['ear','Train your ear','Answer 5 questions',5,()=>{go('ear');setEx('note')}],['hymn','Learn two bars','Finish one “Teach me”',1,()=>go('play')],['sing','Sing it back','Match 3 notes',3,()=>{go('ear');setEx('sing')}]];
function today(){const h=new Date().getHours();$('hello').textContent=`Good ${h<12?'morning':h<17?'afternoon':'evening'}, Naa\u00a0Prah\u00a0❤️`;const d=S.days[dk()]||{};let n=0,i=S.days[dk()]?0:1;while(S.days[dk(i)]){n++;i++}$('streak').textContent=n>1?`${n} days in a row. Play something to warm up.`:n?'You have started. Come back tomorrow and make it two days in a row.':'Tap the keys to warm up.';
 $('tasks').innerHTML='';T.forEach(([k,a,b,g,f])=>{const v=Math.min(d[k]||0,g),e=document.createElement('div');e.className='task'+(v>=g?' done':'');e.innerHTML=`<div class="tick" style="--p:${v/g*100}">${v>=g?'✓':v+'/'+g}</div><div><h3>${a}</h3><p class="mut">${b}</p></div>`;const q=document.createElement('button');q.textContent=v>=g?'Again':'Start';q.setAttribute('aria-label',q.textContent+': '+a);q.onclick=f;e.append(q);$('tasks').append(e)})}
const snd=()=>{$('sPiano').setAttribute('aria-pressed',S.sound=='piano');$('sOrgan').setAttribute('aria-pressed',S.sound=='organ')};
$('sPiano').onclick=()=>{S.sound='piano';save();snd();tone(60)};$('sOrgan').onclick=()=>{S.sound='organ';save();snd();tone(60)};
$('how').onclick=()=>{const v=$('howV');stop();v.hidden=!v.hidden;$('how').textContent=v.hidden?'New here? Watch how it works':'Close the video';if(v.hidden)v.pause();else v.play().catch(()=>{})};
const chr=()=>{$('chr').textContent='Cheers: '+(S.cheer===false?'off':'on');$('chr').setAttribute('aria-pressed',S.cheer!==false)};$('chr').onclick=()=>{S.cheer=S.cheer===false;save();chr();if(S.cheer)cheer('yes1');else try{voSrc?.stop()}catch(e){}};chr();
const clp=()=>{$('clp').textContent='Claps: '+(S.claps===false?'off':'on');$('clp').setAttribute('aria-pressed',S.claps!==false)};$('clp').onclick=()=>{S.claps=S.claps===false;save();clp();if(S.claps)party(false)};clp();
const go=v=>{stop();$('howV').pause();if(rest)$('restBtn').click();steps=null;$('retry').hidden=true;document.querySelectorAll('main>section').forEach(x=>x.hidden=x.id!='v-'+v);document.querySelectorAll('nav button').forEach(b=>b.dataset.v==({play:'learn',chords:'learn',tracks:'learn'}[v]||v)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));$('main').scrollTop=0;if(v=='play')show();dispatchEvent(new CustomEvent('view',{detail:v}))};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.v));
SONGS.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.name;b.style.flex=1;b.onclick=()=>{stop();S.song=i;sec=0;save();setSong()};$('songs').append(b)});
$('prev').onclick=()=>{stop();sec--;show()};$('next').onclick=()=>{stop();sec++;show()};
$('listen').onclick=()=>{if(playing){stop();show();return}run(false);$('listen').textContent='Stop'};$('whole').onclick=()=>{if(playing){stop();show();return}run(true);$('whole').textContent='Stop'};$('teach').onclick=teach;$('retry').onclick=teach;
const bp=()=>$('bpmV').textContent=S.bpm+' beats a minute';$('bpm').value=S.bpm;$('bpm').oninput=e=>{S.bpm=+e.target.value;bp();save()};bp();
kb($('kbHome'),60,76);snd();today();setSong();setKey('C');setEx('note');
const fb=()=>$('fbGo').href='https://wa.me/?text='+encodeURIComponent('Music studio: '+($('fb').value.trim()||'I tried it!'));$('fb').value=S.fb||'';$('fb').oninput=()=>{S.fb=$('fb').value;save();fb()};fb();
let ip;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('instBox').hidden=false});$('inst').onclick=async()=>{ip?.prompt();$('instBox').hidden=true};
if(!window.claude&&location.protocol=='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
window.Studio={$,tone,stop,audio,cheer,good,S,save,bump,nice,scale,pcOf,KEYS,SONGS,kb,go,today,midi,dk,rnd,pick,speak,micOn,got:(m,src)=>got(m,src),ac:()=>ac,out:()=>out,loud(v){S.loud=v;save();audio();master.gain.value=v?1.9:.85}};
window.__t={song:()=>song,pitch,scale,KEYS};
}
