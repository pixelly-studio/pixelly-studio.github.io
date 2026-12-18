/* Çay Ocağı — ses motoru
   1) Gerçek kayıt varsa onu çalar: oyna/ses/liste.json içinde adı geçen dosyalar (ör. "kasik": "kasik.mp3").
   2) Yoksa sesi fiziksel modellerle anında üretir: cam çınlaması (çok tonlu), dolan bardağın yükselen perdesi,
      damlalar, kahvehane uğultusu, tavla zarı. Küçük bir oda yankısı hepsini aynı mekâna oturtur.
   3) Müşteri sohbetleri için cihazın Türkçe sesli okumasını (Web Speech) kullanır. */
(function(){
  const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const Snd={ac:null,out:null,dry:null,wet:null,sfx:store.get('co-sfx',true),amb:store.get('co-amb',true),talk:store.get('co-talk',true),samples:{},ambOn:false};
  const R=(a,b)=>a+Math.random()*(b-a);
  function mkNoise(ac,brown){const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}return b}
  function mkRoom(ac){const n=Math.floor(ac.sampleRate*.7),b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++){const t=i/n;d[i]=(Math.random()*2-1)*Math.pow(1-t,3.2)*(i<ac.sampleRate*.012?.2:1)}}return b}

  Snd.unlock=function(){
    try{
      if(!Snd.ac){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=Snd.ac=new AC();
        const comp=ac.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;comp.connect(ac.destination);
        Snd.out=ac.createGain();Snd.out.gain.value=.9;Snd.out.connect(comp);
        Snd.dry=ac.createGain();Snd.dry.connect(Snd.out);
        const rev=ac.createConvolver();rev.buffer=mkRoom(ac);Snd.wet=ac.createGain();Snd.wet.gain.value=.22;Snd.wet.connect(rev).connect(Snd.out);
        Snd.noise=mkNoise(ac,false);Snd.brown=mkNoise(ac,true);
        buildPour();buildAmb();loadSamples();
      }
      if(Snd.ac.state==='suspended')Snd.ac.resume();
      Voice.prime();
    }catch(e){}
  };
  const ok=()=>Snd.ac&&Snd.sfx&&Snd.ac.state==='running';
  const now=()=>Snd.ac.currentTime;
  function bus(send=.25){const g=Snd.ac.createGain();g.connect(Snd.dry);const s=Snd.ac.createGain();s.gain.value=send;g.connect(s).connect(Snd.wet);return g}

  /* ---- kayıtlı sesler (varsa) ---- */
  function loadSamples(){
    let base='ses/';
    fetch(base+'liste.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(!j)return;
      Object.entries(j).forEach(([name,file])=>fetch(base+file).then(r=>r.arrayBuffer()).then(b=>Snd.ac.decodeAudioData(b)).then(buf=>{Snd.samples[name]=buf;if(name==='ortam')startAmbSample()}).catch(()=>{}))}).catch(()=>{});
  }
  function playS(name,vol=1,rate=1){const b=Snd.samples[name];if(!b||!ok())return false;const s=Snd.ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate*R(.95,1.05);const g=bus(.2);g.gain.value=vol;s.connect(g);s.start();return true}

  /* ---- yapı taşları ---- */
  /* cam/porselen/metal: üst üste binen, farklı hızda sönen tonlar */
  function modal(f,parts,vol,t0,send=.3){const ac=Snd.ac,g=bus(send);parts.forEach(([m,a,d])=>{const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*m*R(.995,1.005);e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(vol*a,t0+.002);e.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(e).connect(g);o.start(t0);o.stop(t0+d+.05)})}
  function hiss(t0,dur,vol,type,freq,q=1,f2,send=.2){const ac=Snd.ac,s=ac.createBufferSource(),f=ac.createBiquadFilter(),e=ac.createGain();s.buffer=Snd.noise;f.type=type;f.frequency.setValueAtTime(freq,t0);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t0+dur);f.Q.value=q;
    e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(vol,t0+Math.min(.01,dur/4));e.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f).connect(e).connect(bus(send));s.start(t0,Math.random()*1.5);s.stop(t0+dur+.05)}
  function tone(f,t0,dur,type,vol,f2,send=.2){const ac=Snd.ac,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur*.8);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(bus(send));o.start(t0);o.stop(t0+dur+.02)}
  const GLASS=[[1,1,.5],[2.32,.42,.32],[4.25,.22,.18],[6.63,.1,.1]];
  const BELL=[[1,1,1.1],[2.01,.5,.8],[2.76,.32,.6],[5.4,.12,.3]];
  const COIN=[[1,1,.25],[1.58,.6,.2],[2.36,.35,.14]];

  /* ---- dökme: dolan kabın perdesi yükselir, şırıltı ve damlalar ---- */
  let P=null;
  function buildPour(){const ac=Snd.ac,s=ac.createBufferSource();s.buffer=Snd.noise;s.loop=true;
    const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;
    const b1=ac.createBiquadFilter();b1.type='bandpass';b1.Q.value=4;const b2=ac.createBiquadFilter();b2.type='bandpass';b2.Q.value=3;
    const g1=ac.createGain();g1.gain.value=.9;const g2=ac.createGain();g2.gain.value=.45;const air=ac.createBiquadFilter();air.type='highpass';air.frequency.value=3500;const ga=ac.createGain();ga.gain.value=.06;
    const out=ac.createGain();out.gain.value=0;g1.gain.value=.35;g2.gain.value=.15;ga.gain.value=0;
    s.connect(hp);hp.connect(b1).connect(g1).connect(out);hp.connect(b2).connect(g2).connect(out);hp.connect(air).connect(ga).connect(out);
    out.connect(bus(.18));s.start();const grain=ac.createGain();grain.gain.value=1;grain.connect(bus(.25));P={out,b1,b2,grain,lvl:0,nextGurgle:0,src:null}}
  Snd.pour=function(level,water,fill=0){if(!Snd.ac||!P)return;const t=now();level=Snd.sfx?Math.max(0,Math.min(1,level)):0;
    if(Snd.samples.dokme){if(level>.02&&!P.src){const s=Snd.ac.createBufferSource();s.buffer=Snd.samples.dokme;s.loop=true;P.sg=Snd.ac.createGain();P.sg.gain.value=0;s.connect(P.sg).connect(bus(.15));s.start();P.src=s}
      if(P.src){P.sg.gain.setTargetAtTime(level*.9,t,.05);P.src.playbackRate.setTargetAtTime(.9+fill*.35,t,.1);if(level<.01){const s=P.src;P.src=null;setTimeout(()=>{try{s.stop()}catch(e){}},300)}}return}
    const f1=(water?520:440)+fill*1250,jit=R(.97,1.03);
    P.b1.frequency.setTargetAtTime(f1*jit,t,.04);P.b2.frequency.setTargetAtTime(f1*2.15*jit,t,.04);
    if(t>P.nextGurgle){P.nextGurgle=t+R(.03,.08);const g=level*.1*R(.6,1.1);P.out.gain.setTargetAtTime(g,t,.02)}
    /* kabarcık taneleri: her biri yükselen perdeli, birkaç milisaniyelik bir "blup" */
    const n=level>.02?Math.floor(level*5+Math.random()*level*4):0;
    for(let i=0;i<n;i++){const f=R(500,1300)*(1+fill*1.3),d=R(.006,.022),t0=t+Math.random()*.016,o=Snd.ac.createOscillator(),e=Snd.ac.createGain();
      o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*R(1.2,1.6),t0+d);e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(R(.012,.04)*level,t0+.002);e.gain.exponentialRampToValueAtTime(.0001,t0+d);
      o.connect(e).connect(P.grain);o.start(t0);o.stop(t0+d+.01)}
    if(level<.01)P.out.gain.setTargetAtTime(0,t,.03);
    if(level>.05&&Math.random()<level*.35)drop(R(900,2400),.05*level);
    if(level>0&&level<.35&&Math.random()<.12)drop(R(700,1600),.06);
  };
  function drop(f,v){if(!ok())return;const t=now();tone(f,t,.05,'sine',v,f*1.8,.25)}

  /* ---- kahvehane ortamı ---- */
  let A=null;
  /* Not: gürültüden üretilen uğultu rüzgâr gibi duyulduğu için kaldırıldı. Ortam sesi yalnızca ses/ klasöründe "ortam" kaydı varsa çalar. */
  function buildAmb(){A={clink:3,dice:8}}
  function startAmbSample(){if(!Snd.ac||A.sample)return;const s=Snd.ac.createBufferSource();s.buffer=Snd.samples.ortam;s.loop=true;A.sg=Snd.ac.createGain();A.sg.gain.value=0;s.connect(A.sg).connect(Snd.dry);s.start();A.sample=s}
  Snd.ambient=function(on){Snd.ambOn=on;if(!Snd.ac||!A)return;const t=now(),v=on&&Snd.amb?1:0;
    if(A.sample)A.sg.gain.setTargetAtTime(v*.5,t,.5)};
  Snd.ambTick=function(dt,opt){if(!Snd.ac||!A||!Snd.ambOn||!Snd.amb||Snd.ac.state!=='running')return;const t=now();
    A.clink-=dt;if(A.clink<=0){A.clink=R(2,5);if(!playS('kasik',.15))modal(R(2600,3400),GLASS,.018,t,.6);if(Math.random()<.4)modal(R(2600,3400),GLASS,.012,t+R(.08,.15),.6)}
    if(opt&&opt.tavla){A.dice-=dt;if(A.dice<=0){A.dice=R(7,14);Snd.dice(.5)}}
  };
  Snd.dice=function(v=1){if(!Snd.ac||Snd.ac.state!=='running')return;if(playS('tavla',.4*v))return;let t=now();const n=6+Math.floor(Math.random()*5);for(let i=0;i<n;i++){t+=R(.025,.075);hiss(t,.02,.09*v*(1-i/n*.6),'bandpass',R(2200,3800),2.5,null,.5)}t+=.25;for(let i=0;i<2;i++){hiss(t+i*.18,.04,.07*v,'bandpass',900,3,null,.5)}};

  /* ---- olay sesleri ---- */
  Snd.click=()=>{if(ok())hiss(now(),.03,.08,'bandpass',2200,3)};
  Snd.clink=(vol=.16)=>{if(!ok())return;if(playS('kasik',vol*3))return;const t=now();hiss(t,.006,vol*.6,'highpass',5000);modal(R(2500,3300),GLASS,vol*.55,t)};
  Snd.stir=()=>{if(!ok())return;if(playS('karistirma',.6))return;const t=now(),f=R(2700,3300);hiss(t,.12,.035,'lowpass',1200,1,500);hiss(t,.005,.05,'highpass',5000);modal(f,GLASS,.06,t);if(Math.random()<.8)modal(f*R(.97,1.03),GLASS,.04,t+R(.07,.11))};
  Snd.saucer=()=>{if(!ok())return;if(playS('tabak',.6))return;const t=now();hiss(t,.02,.12,'bandpass',1800,2);modal(R(1700,2000),[[1,1,.12],[2.7,.4,.08]],.08,t)};
  Snd.bubble=()=>{if(!ok())return;if(Snd.samples.fokurtu&&Math.random()<.5){playS('fokurtu',.5);return}const t=now(),f=R(160,300);tone(f,t,.08,'sine',.07,f*2.2,.3);hiss(t,.06,.05,'bandpass',f*2,6,f*4,.3)};
  Snd.kasa=()=>{if(!ok())return;if(playS('kasa',.7))return;let t=now();for(let i=0;i<6;i++)hiss(t+i*.022,.012,.12,'highpass',2600);hiss(t+.13,.22,.08,'lowpass',1500,1,500);modal(2093,BELL,.11,t+.17,.35)};
  Snd.coin=()=>{if(!ok())return;if(playS('para',.6))return;const t=now();modal(R(3600,4200),COIN,.06,t);modal(R(3000,3500),COIN,.04,t+.09)};
  Snd.door=()=>{if(!ok())return;if(playS('kapi',.5))return;const t=now();modal(1318,BELL,.06,t,.4);modal(1047,BELL,.05,t+.16,.4)};
  Snd.angry=()=>{if(!ok())return;const t=now();hiss(t,.35,.06,'lowpass',600,1,300);hiss(t+.05,.25,.05,'bandpass',300,2,180)};
  Snd.spill=()=>{if(!ok())return;if(playS('tasma',.7))return;const t=now();hiss(t,.6,.3,'lowpass',3200,1,500);for(let i=0;i<7;i++)setTimeout(()=>drop(R(600,1800),.08),80+i*R(60,140))};
  Snd.tick=()=>{if(!ok())return;const t=now();modal(1250,[[1,1,.05],[2.4,.4,.03]],.1,t,.1)};
  Snd.ding=()=>{if(!ok())return;modal(1760,BELL,.07,now(),.35)};
  Snd.wash=()=>{if(!ok())return;if(playS('yikama',.4))return;const t=now();hiss(t,.35,.06,'bandpass',1400,1.2,2600);modal(R(2400,3000),GLASS,.03,t+.2)};
  Snd.ice=()=>{if(!ok())return;if(playS('buz',.55))return;Snd.clink(.08)};
  Snd.pop=()=>{if(!ok())return;if(playS('gazozac',.6))return;const t=now();hiss(t,.03,.15,'bandpass',900,2)};
  Snd.fizz=()=>{if(!ok())return;playS('kopuk',.35)};
  Snd.goal=()=>{if(!ok())return;if(playS('gol',.45))return;Snd.fanfare()};
  Snd.meow=(v=.35)=>{if(!ok())return;playS('kedi',v)};
  Snd.sugar=()=>{if(!ok())return;const t=now();modal(R(1900,2300),[[1,1,.08],[2.3,.5,.05]],.05,t);hiss(t,.05,.05,'highpass',4000)};
  Snd.spoon=()=>{if(!ok())return;const t=now();hiss(t,.14,.07,'bandpass',R(2500,3500),.8);modal(R(3000,3600),GLASS,.025,t+.12)};
  Snd.warn=()=>{if(!ok())return;const t=now();tone(660,t,.12,'triangle',.07);tone(520,t+.12,.18,'triangle',.07)};
  Snd.combo=n=>{if(!ok())return;const t=now(),b=[523,659,784];b.forEach((f,i)=>modal(f*2*(1+.06*Math.min(n,6)),BELL,.05,t+i*.07,.3))};
  Snd.win=()=>{if(!ok())return;const t=now();[523,659,784,1047,1319].forEach((f,i)=>modal(f,BELL,.07,t+i*.11,.3))};
  Snd.fail=()=>{if(!ok())return;const t=now();[392,330,262].forEach((f,i)=>tone(f,t+i*.16,.35,'triangle',.08))};
  Snd.fanfare=()=>{if(!ok())return;const t=now();[784,988,1175,1568].forEach((f,i)=>modal(f,BELL,.04,t+i*.08,.3))};
  Snd.setSfx=v=>{Snd.sfx=v;store.set('co-sfx',v);if(!v)Snd.pour(0)};
  Snd.setAmb=v=>{Snd.amb=v;store.set('co-amb',v);Snd.ambient(Snd.ambOn)};
  Snd.setTalk=v=>{Snd.talk=v;store.set('co-talk',v);if(!v)Voice.hush()};

  /* ---- sesli sohbet (cihazın Türkçe sesi) ---- */
  const Voice={list:[],primed:false,busy:false,
    load(){try{const all=speechSynthesis.getVoices();Voice.list=all.filter(v=>/^tr/i.test(v.lang))}catch(e){}},
    has(){return 'speechSynthesis' in window&&Voice.list.length>0},
    prime(){if(Voice.primed||!('speechSynthesis' in window))return;Voice.primed=true;Voice.load();try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='tr-TR';speechSynthesis.speak(u)}catch(e){}},
    pickVoice(female){const L=Voice.list;if(!L.length)return null;const fem=L.filter(v=>/yelda|emel|filiz|seda|female|kadın|zeynep|ayşe/i.test(v.name)),mal=L.filter(v=>/tolga|cem|ahmet|male|erkek/i.test(v.name)&&!/female/i.test(v.name));return(female?fem[0]:mal[0])||L[0]},
    say(text,o,cb){const est=900+text.length*60;let done=false;const fin=()=>{if(done)return;done=true;Voice.busy=false;cb&&cb()};
      if(!Snd.talk||!Voice.has()){setTimeout(fin,est);return false}
      try{const u=new SpeechSynthesisUtterance(text);u.lang='tr-TR';const v=Voice.pickVoice(o.female);if(v)u.voice=v;u.pitch=o.pitch;u.rate=o.rate;u.volume=o.vol||.85;u.onend=fin;u.onerror=fin;Voice.busy=true;speechSynthesis.speak(u);setTimeout(fin,est*2.2+1500)}catch(e){setTimeout(fin,est)}return true},
    hush(){try{speechSynthesis.cancel()}catch(e){}Voice.busy=false}};
  if('speechSynthesis' in window){Voice.load();try{speechSynthesis.onvoiceschanged=Voice.load}catch(e){}}
  window.Snd=Snd;window.Voice=Voice;
})();
