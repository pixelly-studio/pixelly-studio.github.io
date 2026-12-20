/* Çay Ocağı — oyun mantığı */
(function(){
const $=id=>document.getElementById(id);
const S={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const Snd=window.Snd;
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

/* ---------- kayıt ---------- */
const blankUp=()=>({masa:0,bardak:0,demlik:0,bakir:0,pogaca:0,cirak:0,buz:0,cezve:0,demci:0,garson:0});
function loadSave(){
  let s=S.get('co2-save',null);if(!s||typeof s!=='object'||Array.isArray(s))s=null;
  if(!s){s={level:1,money:0,stars:{},up:blankUp(),deco:{}};const old=S.get('co-save',null);
    if(old&&old.up){s.money=old.money||0;for(const k of Object.keys(s.up))if(old.up[k])s.up[k]=old.up[k]}}
  s.up=Object.assign(blankUp(),s.up||{});s.deco=s.deco||{};s.size=s.size||0;s.paint=s.paint||'krem';s.paints=s.paints||{krem:1};s.floor=s.floor||'damali';s.floors=s.floors||{damali:1};s.branches=s.branches||{};s.seen=s.seen||{};s.made=s.made||{};s.stars=s.stars||{};s.level=Math.max(1,s.level||1);s.money=s.money||0;return s}
let save=loadSave();const persist=()=>S.set('co2-save',save);

/* ---------- veri ---------- */
const ORD=[{ad:'Açık',d:.2},{ad:'Tavşan kanı',d:.3},{ad:'Tavşan kanı',d:.3},{ad:'Demli',d:.4},{ad:'Koyu',d:.5}];
const ORA=[{k:'portakal',ad:'Portakal',sub:'portakallı',c1:'#f7dfb4',c2:'#f28a1e'},{k:'kusburnu',ad:'Kuşburnu',sub:'kuşburnulu',c1:'#f4d4c8',c2:'#c9352a'},{k:'elma',ad:'Elma',sub:'elmalı',c1:'#f5ecc0',c2:'#d4b12a'}];
const TOZ_KASIK=2,ACC={simit:'simidi',pogaca:'poğaçayı',lokum:'lokumu',su:'suyu',gullac:'güllacı',leblebi:'leblebiyi'};
const ICE=k=>k==='limonata'||k==='buzcay',STEEPK=k=>k==='ihlamur'||k==='adacayi',TOPK=k=>k==='sahlep'||k==='boza',STEEP_S={ihlamur:6,adacayi:4.5};
const KAH=[{sub:'sade',s:0},{sub:'orta şekerli',s:1},{sub:'şekerli',s:2}];
const DR={buzcay:{price:14,tip:1.1},adacayi:{price:13,tip:1.1},boza:{price:16,tip:1.2},cay:{price:10,tip:1},oralet:{price:12,tip:1},kahve:{price:25,tip:1.6},limonata:{price:14,tip:1},ayran:{price:10,tip:1},gazoz:{price:12,tip:1},sahlep:{price:18,tip:1.3},ihlamur:{price:12,tip:1.1}};
const EXTRA={simit:{ad:'simit',price:6},pogaca:{ad:'poğaça',price:8},lokum:{ad:'lokum',price:5},su:{ad:'su',price:2},gullac:{ad:'güllaç',price:12},leblebi:{ad:'leblebi',price:4}};
const KOP=.9,KAHVE_KASIK=2,COST={buzcay:4,adacayi:3,boza:5,cay:3,oralet:4,kahve:8,limonata:4,ayran:3,gazoz:5,sahlep:6,ihlamur:3},XCOST={leblebi:2,simit:3,pogaca:4,lokum:2,su:1,gullac:5};
const REFUSE=.35,MEH=.45;
const SEASONS={ilkbahar:{ad:'İlkbahar',kisa:'Bahar',menu:'Bahar geldi: çay, oralet ve kahve menüde.'},yaz:{ad:'Yaz',kisa:'Yaz',menu:'Yaz geldi! Menüde buz gibi limonata, köpüklü ayran ve gazoz var.'},sonbahar:{ad:'Sonbahar',kisa:'Güz',menu:'Güz geldi: ıhlamur menüye girdi. Demlenmesini bekle, yeşil bölgede servis et.'},kis:{ad:'Kış',kisa:'Kış',menu:'Kış geldi! Sahlep ve ıhlamur menüde. Sahlebin üstüne tarçını sen serp.'},ramazan:{ad:'Ramazan',kisa:'Ramazan',menu:'Hoş geldin Ramazan! İftar topu atılınca ocak dolup taşar, bahşişler bereketli. Çayın yanına güllaç isteyen olur.'}};
function seasonOf(n){if(n>=8&&(n-8)%12===0)return'ramazan';return['ilkbahar','yaz','sonbahar','kis'][Math.floor((n-1)/3)%4]}
const MENU={ilkbahar:[['cay',.46],['oralet',.2],['kahve',.16],['limonata',.08],['ihlamur',.1]],yaz:[['cay',.24],['limonata',.18],['ayran',.15],['gazoz',.12],['buzcay',.17],['oralet',.06],['kahve',.08]],sonbahar:[['cay',.38],['oralet',.17],['ihlamur',.16],['adacayi',.13],['kahve',.16]],kis:[['cay',.3],['oralet',.15],['sahlep',.18],['ihlamur',.11],['boza',.12],['kahve',.14]],ramazan:[['cay',.48],['kahve',.4],['oralet',.12]]};
const VES={buzcay:'uzun',adacayi:'lale',boza:'uzun',cay:'lale',oralet:'lale',ihlamur:'lale',limonata:'uzun',ayran:'uzun',gazoz:'uzun',sahlep:'kupa',kahve:'kahve'};
const SIZES=[{ad:'Mahalle ocağı',ac:'En fazla 4 masa',max:4},{ad:'Kahvehane',ac:'Dükkânı genişlet: en fazla 6 masa',max:6,f:450},{ad:'Büyük kahvehane',ac:'Yan dükkânı da al: en fazla 8 masa',max:8,f:1200}];
const PAINTS=[{id:'krem',ad:'Krem',c:['#f0dcb0','#d4b583'],f:0},{id:'cagla',ad:'Çağla yeşili',c:['#dbe8bc','#b3c78c'],f:60},{id:'gok',ad:'Gök mavisi',c:['#d3e6f1','#a6c4d8'],f:60},{id:'gul',ad:'Gül kurusu',c:['#f0d2ca','#d2a497'],f:60},{id:'hardal',ad:'Hardal',c:['#f2d57e','#d1aa45'],f:80},{id:'lacivert',ad:'Gece laciverti',c:['#44517a','#2c3653'],f:120}];
const FLOORS=[{id:'damali',ad:'Damalı karo',f:0},{id:'parke',ad:'Ahşap parke',f:120},{id:'mozaik',ad:'Mozaik',f:160},{id:'mermer',ad:'Mermer',f:220}];
const BRANCH=[{id:'moda',ad:'Moda şubesi',inc:30,f:1500},{id:'balat',ad:'Balat şubesi',inc:55,f:2800},{id:'uskudar',ad:'Üsküdar şubesi',inc:90,f:4500}];
const FAL=['Fincanında bir kuş var: üç vakte kadar güzel bir haber alacaksın.','Yolun açık görünüyor, kısa bir yolculuk var.','Kısmetin kapıda; bir dost seni arayacak.','Kalbinde bir ferahlık var, dertlerin dağılıyor.','Fincanın dibinde para var: kesen dolacak.','Bir yol ayrımındasın, sağ taraf aydınlık.','Evinde bir şenlik görünüyor, belki bir düğün.','Uzaklardan bir mektup geliyor, içi sevinçli.','Yakında yeni bir işe başlayacaksın, hayırlısı.','Bir dilek tutmuşsun, olacak gibi görünüyor.','Kahve kırk yıl hatır demiş; bir eski dost çıkıp gelecek.','Önünde bir merdiven var: adım adım yükseliyorsun.'];
const PEOPLE=[['Hasan Abi','kasket',1],['Ayşe Teyze','topuz',0],['Muhtar','kel',1],['Kaptan Rıza','kasket',1],['Zeynep Hoca','topuz',0],['Bakkal Cemil','kisa',1],['Tavlacı Necdet','kel',1],['Postacı Selim','kisa',0],['Berber Ali','kisa',1],['Nurten Hanım','topuz',0],['Şoför Kemal','kasket',0],['Öğrenci Deniz','kisa',0],['Balıkçı Yusuf','kasket',1],['Eczacı Leyla','topuz',0]];
const SKIN=['#f1c9a5','#d9a27a','#b07a52'],SHIRT=['#3f6fb5','#5c8f4a','#c9a227','#8a3f8f','#2f7f86','#d06b2f','#6b6b75'];
const EQUIP=[
 {id:'bardak',ad:'Bardak takımı',ac:'+2 bardak, bulaşık sıkıştırmaz',max:3,lvs:[1,4,8],f:l=>70+l*40},
 {id:'masa',ad:'Yeni masa',ac:'Bir masa daha. Daha çok masa için dükkânı büyüt (Ocak sekmesi)',max:5,lvs:[2,5,8,11,14],f:l=>140+l*80},
 {id:'demlik',ad:'Büyük demlik',ac:'8 yerine 12 bardak, daha geç bayatlar',max:1,lvs:[3],f:()=>120},
 {id:'pogaca',ad:'Poğaça tepsisi',ac:'Müşteriler poğaça da ister, tanesi 8 ₺',max:1,lvs:[3],f:()=>160},
 {id:'buz',ad:'Buz kovası',ac:'Limonata, ayran ve gazozda bahşiş +%15',max:1,lvs:[4],f:()=>140},
 {id:'cirak',ad:'Bulaşıkçı çırak',ac:'Boş bardakları kendisi toplar ve yıkar',max:1,lvs:[5],f:()=>320},
 {id:'bakir',ad:'Bakır çaydanlık',ac:'Su ve köpük yavaş akar, ayar kolaylaşır',max:1,lvs:[6],f:()=>150},
 {id:'cezve',ad:'Bakır cezve',ac:'Kahve köpüğü daha yavaş kabarır',max:1,lvs:[4],f:()=>180},
 {id:'demci',ad:'Demlikçi çırak',ac:'Demlik boşalınca ya da bayatlayınca çayı kendisi demler',max:1,lvs:[12],f:()=>420},
 {id:'garson',ad:'Garson çırak',ac:'Kalabalık masalara o bakar, herkesin içeceğini getirir. 2. çırakla aynı anda iki kalabalık masa',max:2,lvs:[13,16],f:l=>480+l*220}];
const LEARN_N=3,learning=k=>((save.made||{})[k]||0)<LEARN_N;
const needLv=(u,l)=>(u.lvs&&u.lvs[Math.min(l,u.lvs.length-1)])||1;
const eqAt=n=>EQUIP.filter(u=>(u.lvs||[]).includes(n)).map(u=>u.ad+((u.lvs||[]).indexOf(n)>0?' (2.)':''));
const DECO=[
 {id:'sardunya',ad:'Sardunyalar',ac:'Bahşişler %4 artar',f:80},
 {id:'saat',ad:'Duvar saati',ac:'Ocak her seviye 8 saniye daha açık',f:90},
 {id:'cerceve',ad:'Vapur tabloları',ac:'Bahşişler %4 artar',f:110},
 {id:'cini',ad:'Çini duvar',ac:'Bahşişler %5 artar',f:120},
 {id:'lamba',ad:'Pirinç lambalar',ac:'Müşteriler %8 daha sabırlı',f:150},
 {id:'radyo',ad:'Eski radyo',ac:'Müşteriler %8 daha sabırlı',f:180},
 {id:'tavla',ad:'Tavla köşesi',ac:'Müşteriler %8 daha sık gelir',f:200},
 {id:'hasir',ad:'Hasır sandalyeler',ac:'Müşteriler %10 daha sabırlı',f:220},
 {id:'semaver',ad:'Pirinç semaver',ac:'Demlik %30 daha geç bayatlar',f:260},
 {id:'nazar',ad:'Nazar boncuğu',ac:'Her seviyede ilk zarar (taşma ya da ret) affedilir',f:70},
 {id:'kanarya',ad:'Kanarya kafesi',ac:'Bahşişler %4 artar',f:120},
 {id:'kedi',ad:'Mahalle kedisi',ac:'Müşteriler %6 daha sabırlı',f:140},
 {id:'tv',ad:'Tüplü televizyon',ac:'Müşteriler %8 daha sık gelir, bahşiş %3 artar',f:260}];
const maxOf=u=>u.id==='masa'?SIZES[save.size].max-3:u.max;
function perks(){const d=save.deco;return{tip:1+(d.cini?.05:0)+(d.sardunya?.04:0)+(d.cerceve?.04:0)+(d.kanarya?.04:0)+(d.tv?.03:0),pat:1+(d.lamba?.08:0)+(d.radyo?.08:0)+(d.hasir?.1:0)+(d.kedi?.06:0),freq:(d.tavla?1.08:1)*(d.tv?1.08:1),time:d.saat?8:0,fresh:d.semaver?1.3:1}}
const RANKS=[[1,'Çırak'],[5,'Kalfa'],[10,'Usta'],[15,'Baş usta'],[20,'Ocakbaşı ustası'],[25,'Semtin efsanesi'],[30,'Çaycıbaşı']];
const rankOf=n=>RANKS.filter(r=>n>=r[0]).pop()[1],rankAt=n=>(RANKS.find(r=>r[0]===n&&n>1)||[])[1];
const DRINK_AT={cay:1,oralet:2,limonata:4,ayran:5,gazoz:6,ihlamur:7,kahve:3,sahlep:10,buzcay:16,adacayi:19,boza:22};
const DNAME={buzcay:'buzlu çay',adacayi:'adaçayı',boza:'boza',cay:'çay',oralet:'oralet',limonata:'limonata',ayran:'ayran',gazoz:'gazoz',ihlamur:'ıhlamur',kahve:'Türk kahvesi',sahlep:'sahlep'};
const UNL={
 1:{k:'cay',ad:'Çay',lead:'Ocağın temeli: tavşan kanı çay.',demo:'cay',steps:['Masaya dokun, servis ekranı açılsın','Basılı tut: demliği kesik çizgiye kadar dök, sonra bırak','Sonra suyu dolum çizgisine dök. Bırakınca akış bir an sürer, biraz erken bırak']},
 2:{k:'oralet',ad:'Oralet',lead:'Portakal, kuşburnu ya da elma: hangisini isterse.',demo:'oralet',steps:['Tepsiden siparişteki tozdan 2 kaşık koy','Basılı tut, suyu dolum çizgisine dök','Hızlı hızlı dokunarak karıştır']},
 9:{k:'simit',ad:'Simit',lead:'Çayın yanına sıcak simit isteyen olur.',demo:'simit',steps:['Siparişte sarı “+ simit” etiketi görünür','İçeceğe başlamadan önce tepsiden simidi koy','Unutursan müşteri bahşişi yarıya indirir']},
 4:{k:'limonata',ad:'Limonata',lead:'Yaz geldi, buz gibi limonata zamanı.',demo:'limonata',steps:['Tepsiden siparişteki kadar buz koy, isterse nane ekle','Basılı tut, sürahiden dök','Buz yer kaplar, çizgi daha çabuk gelir: erken bırak']},
 5:{k:'ayran',ad:'Ayran',lead:'Bol köpüklü ayran.',demo:'ayran',steps:['Basılı tut, ayranı dolum çizgisine dök','Sonra hızlı hızlı dokunarak köpürt','Köpüğü bol ayran daha çok bahşiş getirir']},
 6:{k:'gazoz',ad:'Gazoz',lead:'Buz gibi gazoz ama köpüğüne dikkat.',demo:'gazoz',steps:['Kısa kısa basarak dök, aralarda köpüğün inmesini bekle','Uzun basılı tutarsan köpük kabarıp taşar','Çizgiye gelince bırak: 2 saniye beklersen ya da Servis et’e basarsan servis edilir']},
 7:{k:'ihlamur',ad:'Ihlamur',lead:'Güz geldi, ıhlamur kokusu ocağı sardı.',demo:'ihlamur',steps:['Tepsiden bir dal ıhlamur at','Basılı tut, sıcak suyu dolum çizgisine dök','Çiçek yeşil TAM KIVAM bölgesine gelince (yaklaşık 4. saniye) ekrana dokun ya da Servis et']},
 8:{k:'ramazan',ad:'Ramazan ve güllaç',lead:'İftar topu atılınca ocak dolup taşar.',demo:'ramazan',steps:['Gün iftar kalabalığıyla başlar, hızlı ol','Çayın yanında güllaç isteyen olur: önce tepsiden güllacı koy','Bahşişler bereketli, %20 fazla']},
 3:{k:'kahve',ad:'Türk kahvesi',lead:'Köpüklü, kıvamında bir Türk kahvesi.',demo:'kahve',steps:['Tepsiden 2 kaşık kahve ve şeker koy (sade 0, orta 1, şekerli 2)','Yanında su ya da lokum isterse önce onları koy','Basılı tut, pişir. Köpük çizgiye gelince bırak']},
 10:{k:'sahlep',ad:'Sahlep',lead:'Kış geldi, bakır güğümden sıcak sahlep.',demo:'sahlep',steps:['Basılı tut, sahlebi dolum çizgisine dök','Fincanın üstünde basılı tut: tarçınlık sallanır, tarçın serpilir','Gösterge yeşil AZ ya da BOL bölgesine gelince bırak, sahlep servis edilir']},
 11:{k:'fal',ad:'Kahve falı',lead:'Kahvesini bitiren müşteri fincanı kapatır, falına bakarsın.',steps:['Masada mor “Fincanı kapattı” balonu çıkar','Dokun: oyun durur, fincanı çevirip içindeki şekle bakarsın','Her fal +8 ₺. 15 saniyen var, sen servis yaparken süre durur']},
 12:{k:'grup2',ad:'İki kişilik masalar',lead:'Ara sıra bir masaya iki arkadaş gelir.',steps:['Her biri ayrı sipariş verir; sıradaki kalın yazılır','Masaya her dokunuşta sıradakinin içeceğini hazırlarsın','Hesap herkes içeceğini alınca ödenir. Grup gelince yeni müşteriler biraz geç gelir']},
 13:{k:'rush',ad:'Öğle kalabalığı',lead:'Günün ortasında müşteri akını.',steps:['Günün ortasında kısa bir süre müşteri akın eder','Bahşişler %25 artar','Demliği ve bulaşığı önceden hazır tut']},
 14:{k:'vip',ad:'VIP müşteri',lead:'Sarı balonlu, takım elbiseli beyefendiler ve hanımefendiler.',steps:['Sarı balonlu müşteri VIP’dir','Sabrı azdır ama iki kat öder','Önce ona servis yap']},
 16:{k:'buzcay',ad:'Buzlu çay',lead:'Yazın en serin çayı.',demo:'buzcay',steps:['Tepsiden siparişteki kadar buz koy, isterse limon ekle','Basılı tut, demlikten dolum çizgisine dök','Buz yer kaplar: biraz erken bırak']},
 18:{k:'mac',ad:'Maç akşamı',lead:'Bütün mahalle ekranın başında.',steps:['Bazı akşamlar maç var: ocak birden dolar','Gol olunca bahşişler patlar, %35 fazla','Televizyonun varsa daha çok kişi gelir']},
 19:{k:'adacayi',ad:'Adaçayı',lead:'Güzün şifası, mis gibi adaçayı.',demo:'adacayi',steps:['Tepsiden adaçayı yaprağı at','Basılı tut, sıcak suyu dolum çizgisine dök','Adaçayı ıhlamurdan çabuk demlenir: yeşile gelince hemen servis et']},
 22:{k:'boza',ad:'Boza',lead:'Kış gecelerinin vazgeçilmezi: tarçınlı, leblebili.',demo:'boza',steps:['Leblebi isterse önce tepsiden koy','Basılı tut: boza koyu akar, dolum çizgisine dök','Üstünde basılı tutup tarçın serp, yeşilde bırak']},
 15:{k:'grup3',ad:'Üç kişilik masalar ve tavla',lead:'Kalabalık masalar ve tavla grupları.',steps:['Masalara üç kişi de gelebilir','Tavla köşen varsa tavla grupları gelir: iki çay, uzun oturma, %30 fazla bahşiş','Aynı anda en fazla bir kalabalık masa olur']}};
const seaOk=k=>k&&k!=='oto'&&(k!=='ramazan'||save.level>=8);
function LV(n){const sea=seaOk(save.sea)?save.sea:seasonOf(n),nu=!!UNL[n],hard=n>=10&&n%5===0,ramp=Math.max(0,n-6);
  const mac=n>=18&&n%3===0;
  return{n,season:sea,mac,drinks:Object.keys(DRINK_AT).filter(k=>n>=DRINK_AT[k]||(k==='kahve'&&sea==='ramazan')),groups:n>=12,g3:n>=15,fal:n>=11,simit:n>=9,hard,rush:n>=13||sea==='ramazan'||mac,vip:n>=14,
    len:Math.min(120,85+n*3)+perks().time,goal:Math.round((n<=20?50+n*24+Math.max(0,n-8)*6+ramp*6:686+(n-20)*14)*(hard?1.08:1)),
    pat:Math.max(11.5,27-n*.6-ramp*.25)*(nu&&n>1?1.12:1)*(hard?.9:1),arr:Math.max(3.4,8.4-n*.28-ramp*.05),rate:Math.min(1.6,1+.03*(n-1))}}
function menuText(n){const L2=LV(n),se=SEASONS[L2.season],ds=MENU[L2.season].map(x=>x[0]).filter(d=>L2.drinks.includes(d)).map(d=>DNAME[d]),nw=UNL[n]&&UNL[n].k;if(DRINK_AT[nw]&&!ds.includes(DNAME[nw]))ds.push(DNAME[nw]);
  return L2.season==='ramazan'?se.menu:`${se.ad} menüsü: ${ds.join(', ')}.`}
const NEWS={1:'İlk gün! Masaya dokun, çayı sen dök. Demlik kesik çizgiye, su dolum çizgisine.',2:'Yeni içecek: oralet! Tepsiden siparişteki tozdan 2 kaşık koy, suyu dök, sonra hızlı hızlı dokunup karıştır.',3:'Yeni: simit! Siparişte sarı etiketle görünür. Servis ekranında içeceğe başlamadan önce tepsiden simidi koy.',4:'Yeni: öğle kalabalığı! Günün ortasında müşteri akın eder, bahşişler %25 artar.',5:'Yeni içecek: Türk kahvesi! 2 kaşık kahve ve siparişe göre şekeri sen koy, köpüğü taşırma. Yanına su ve lokum isteyen de olur. Kahvesini bitiren fincanı kapatırsa masaya dokun, falına bak, ekstra bahşiş kap.',6:'Yeni: VIP müşteriler! Sabırları az ama iki kat öderler.',7:'Yeni: kalabalık masalar! Bir masaya 2–3 kişi gelir, her biri ayrı sipariş verir. Masa, herkese servis yapınca hesabı öder. Tavla köşen varsa tavla grupları da gelir.'};
const starGoals=g=>[g,Math.round(g*1.35),Math.round(g*1.7)];

/* ---------- çizimler ---------- */
let uid=0;const scope=(svg)=>{const k='u'+(++uid)+'_';return svg.replace(/id="(\w+)"/g,`id="${k}$1"`).replace(/url\(#(\w+)\)/g,`url(#${k}$1)`)};
function logoSvg(){return scope(`<svg viewBox="40 46 432 440" aria-hidden="true"><defs>
<linearGradient id="tea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2582e"/><stop offset=".55" stop-color="#c5381c"/><stop offset="1" stop-color="#7a160d"/></linearGradient>
<linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d27a"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#a8741f"/></linearGradient>
<radialGradient id="badge" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff8ea"/><stop offset="1" stop-color="#f2dfbd"/></radialGradient>
<clipPath id="bc"><circle cx="256" cy="262" r="196"/></clipPath>
</defs>
<circle cx="256" cy="270" r="206" fill="rgba(0,0,0,.28)"/>
<circle cx="256" cy="262" r="206" fill="#c62d1f"/>
<circle cx="256" cy="262" r="196" fill="url(#badge)"/>
<g clip-path="url(#bc)"><rect x="40" y="60" width="440" height="120" fill="#d2351d"/><rect x="56" y="60" width="20" height="120" fill="#fbf1de"/><rect x="96" y="60" width="20" height="120" fill="#fbf1de"/><rect x="136" y="60" width="20" height="120" fill="#fbf1de"/><rect x="176" y="60" width="20" height="120" fill="#fbf1de"/><rect x="216" y="60" width="20" height="120" fill="#fbf1de"/><rect x="256" y="60" width="20" height="120" fill="#fbf1de"/><rect x="296" y="60" width="20" height="120" fill="#fbf1de"/><rect x="336" y="60" width="20" height="120" fill="#fbf1de"/><rect x="376" y="60" width="20" height="120" fill="#fbf1de"/><rect x="416" y="60" width="20" height="120" fill="#fbf1de"/><path d="M56 176 q10 18 20 0z" fill="#d2351d"/><path d="M76 176 q10 18 20 0z" fill="#fbf1de"/><path d="M96 176 q10 18 20 0z" fill="#d2351d"/><path d="M116 176 q10 18 20 0z" fill="#fbf1de"/><path d="M136 176 q10 18 20 0z" fill="#d2351d"/><path d="M156 176 q10 18 20 0z" fill="#fbf1de"/><path d="M176 176 q10 18 20 0z" fill="#d2351d"/><path d="M196 176 q10 18 20 0z" fill="#fbf1de"/><path d="M216 176 q10 18 20 0z" fill="#d2351d"/><path d="M236 176 q10 18 20 0z" fill="#fbf1de"/><path d="M256 176 q10 18 20 0z" fill="#d2351d"/><path d="M276 176 q10 18 20 0z" fill="#fbf1de"/><path d="M296 176 q10 18 20 0z" fill="#d2351d"/><path d="M316 176 q10 18 20 0z" fill="#fbf1de"/><path d="M336 176 q10 18 20 0z" fill="#d2351d"/><path d="M356 176 q10 18 20 0z" fill="#fbf1de"/><path d="M376 176 q10 18 20 0z" fill="#d2351d"/><path d="M396 176 q10 18 20 0z" fill="#fbf1de"/><path d="M416 176 q10 18 20 0z" fill="#d2351d"/><path d="M436 176 q10 18 20 0z" fill="#fbf1de"/>
<rect x="40" y="58" width="440" height="10" fill="rgba(0,0,0,.12)"/></g>
<circle cx="256" cy="262" r="196" fill="none" stroke="#9e2217" stroke-width="5"/>
<g transform="translate(0 20)"><circle cx="256" cy="205" r="11" fill="none" stroke="url(#brass)" stroke-width="7"/>
<path d="M256 214 C170 222 128 290 140 356" stroke="url(#brass)" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M256 214 C342 222 384 290 372 356" stroke="url(#brass)" stroke-width="9" fill="none" stroke-linecap="round"/>
<ellipse cx="256" cy="368" rx="128" ry="26" fill="#a8741f"/>
<ellipse cx="256" cy="362" rx="128" ry="24" fill="url(#brass)"/>
<ellipse cx="256" cy="360" rx="110" ry="17" fill="#e9bd5c"/>
<path d="M160 356 q96 14 192 0" stroke="rgba(255,255,255,.45)" stroke-width="3" fill="none"/>
<ellipse cx="190" cy="354.46" rx="22.139999999999997" ry="4.92" fill="#fbf7f2" stroke="#c62d1f" stroke-width="2.46"/><clipPath id="g190"><path d="M172.78 288.04 h34.44 q-1.64 13.12 -8.2 22.959999999999997 q-4.1 7.38 0 14.76 q8.2 9.84 8.2 21.32 v4.92 h-34.44 v-4.92 q0 -11.479999999999999 8.2 -21.32 q4.1 -7.38 0 -14.76 q-6.56 -9.84 -8.2 -22.959999999999997z"/></clipPath><g clip-path="url(#g190)"><rect x="165.4" y="297.88" width="49.199999999999996" height="57.4" fill="url(#tea)"/><ellipse cx="190" cy="297.88" rx="15.579999999999998" ry="2.132" fill="#f58a5a"/></g><path d="M172.78 288.04 h34.44 q-1.64 13.12 -8.2 22.959999999999997 q-4.1 7.38 0 14.76 q8.2 9.84 8.2 21.32 v4.92 h-34.44 v-4.92 q0 -11.479999999999999 8.2 -21.32 q4.1 -7.38 0 -14.76 q-6.56 -9.84 -8.2 -22.959999999999997z" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="2.624" stroke-linejoin="round"/><path d="M178.52 294.6 q1.64 11.479999999999999 6.56 18.04" stroke="rgba(255,255,255,.7)" stroke-width="2.624" fill="none" stroke-linecap="round"/><ellipse cx="322" cy="354.46" rx="22.139999999999997" ry="4.92" fill="#fbf7f2" stroke="#c62d1f" stroke-width="2.46"/><clipPath id="g322"><path d="M304.78 288.04 h34.44 q-1.64 13.12 -8.2 22.959999999999997 q-4.1 7.38 0 14.76 q8.2 9.84 8.2 21.32 v4.92 h-34.44 v-4.92 q0 -11.479999999999999 8.2 -21.32 q4.1 -7.38 0 -14.76 q-6.56 -9.84 -8.2 -22.959999999999997z"/></clipPath><g clip-path="url(#g322)"><rect x="297.4" y="297.88" width="49.199999999999996" height="57.4" fill="url(#tea)"/><ellipse cx="322" cy="297.88" rx="15.579999999999998" ry="2.132" fill="#f58a5a"/></g><path d="M304.78 288.04 h34.44 q-1.64 13.12 -8.2 22.959999999999997 q-4.1 7.38 0 14.76 q8.2 9.84 8.2 21.32 v4.92 h-34.44 v-4.92 q0 -11.479999999999999 8.2 -21.32 q4.1 -7.38 0 -14.76 q-6.56 -9.84 -8.2 -22.959999999999997z" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="2.624" stroke-linejoin="round"/><path d="M310.52 294.6 q1.64 11.479999999999999 6.56 18.04" stroke="rgba(255,255,255,.7)" stroke-width="2.624" fill="none" stroke-linecap="round"/><ellipse cx="256" cy="359.0" rx="27.0" ry="6.0" fill="#fbf7f2" stroke="#c62d1f" stroke-width="3.0"/><clipPath id="g256"><path d="M235.0 278.0 h42.0 q-2.0 16.0 -10.0 28.0 q-5.0 9.0 0 18.0 q10.0 12.0 10.0 26.0 v6.0 h-42.0 v-6.0 q0 -14.0 10.0 -26.0 q5.0 -9.0 0 -18.0 q-8.0 -12.0 -10.0 -28.0z"/></clipPath><g clip-path="url(#g256)"><rect x="226.0" y="290.0" width="60.0" height="70.0" fill="url(#tea)"/><ellipse cx="256" cy="290.0" rx="19.0" ry="2.6" fill="#f58a5a"/></g><path d="M235.0 278.0 h42.0 q-2.0 16.0 -10.0 28.0 q-5.0 9.0 0 18.0 q10.0 12.0 10.0 26.0 v6.0 h-42.0 v-6.0 q0 -14.0 10.0 -26.0 q5.0 -9.0 0 -18.0 q-8.0 -12.0 -10.0 -28.0z" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/><path d="M242.0 286.0 q2.0 14.0 8.0 22.0" stroke="rgba(255,255,255,.7)" stroke-width="3.2" fill="none" stroke-linecap="round"/>
<g class="steam"><path d="M242 262q-9-8 0-16t0-16" fill="none" stroke="#c9b8a6" stroke-width="7" stroke-linecap="round"/></g>
<g class="steam s2"><path d="M264 258q-9-8 0-16t0-16" fill="none" stroke="#c9b8a6" stroke-width="7" stroke-linecap="round"/></g></g>
<path d="M392 300l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" fill="#f5a836"/>
<path d="M116 300l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z" fill="#f5a836"/></svg>`)}

function avatarInner(l){
  const hair={kisa:'<path d="M15 19c0-7 4-10 9-10s9 3 9 10c-2-3-5-4-9-4s-7 1-9 4z" fill="#2b1a12"/>',
    kasket:'<path d="M14.5 16c1-5 4.5-8 9.5-8s8.5 3 9.5 8z" fill="#5b5348"/><rect x="20" y="14.5" width="17" height="3" rx="1.5" fill="#403a33"/>',
    topuz:'<circle cx="24" cy="8.5" r="4" fill="#3a2418"/><path d="M15 20c0-7 4-10 9-10s9 3 9 10c-1-3-4-5-9-5s-8 2-9 5z" fill="#3a2418"/>',
    kel:'<path d="M15 21c0-2 1-3 1.5-3M33 21c0-2-1-3-1.5-3" stroke="#bdb3a8" stroke-width="2" fill="none"/>'}[l.hair];
  return`<path d="M8 46c2-9 8-13 16-13s14 4 16 13z" fill="${l.shirt}"/><rect x="21" y="26" width="6" height="7" fill="${l.skin}"/><circle cx="24" cy="20" r="9" fill="${l.skin}"/>${hair}<circle cx="21" cy="19.5" r="1.1" fill="#2a1a12"/><circle cx="27" cy="19.5" r="1.1" fill="#2a1a12"/>${wear(l)}${l.mood==='mad'?'<path d="M18.5 16.5l4 1.5M29.5 16.5l-4 1.5" stroke="#2a1a12" stroke-width="1.2"/><path d="M21.5 25q2.5-1.5 5 0" stroke="#7a3b2a" stroke-width="1.2" fill="none"/>':l.must?'<path d="M19.5 24c2 1.6 7 1.6 9 0c-1 2.2-8 2.2-9 0z" fill="#3a2418"/>':'<path d="M21.5 24.5q2.5 1.5 5 0" stroke="#7a3b2a" stroke-width="1.2" fill="none"/>'}`}
function wear(l){const a=l.acc;if(!a)return'';let s='';
  if(a==='mont')s+=`<path d="M8 46c2-9 8-13 16-13s14 4 16 13z" fill="${l.coat||'#4a3b30'}"/><path d="M20 33.5l4 8 4-8z" fill="${l.shirt}"/><path d="M18 34l4 7M30 34l-4 7" stroke="rgba(0,0,0,.25)" stroke-width="1"/>`;
  if(a==='atki'||a==='bere'||a==='mont')s+=`<path d="M16.5 30.5q7.5 4.5 15 0l.8 3.6q-8.3 4.8-16.6 0z" fill="${l.scarf||'#c8243b'}"/><path d="M18 32.4l1 2.6M22 33.6l.6 2.4M26 33.6l-.6 2.4M30 32.4l-1 2.6" stroke="rgba(255,255,255,.55)" stroke-width="1"/><rect x="26" y="33.5" width="4" height="9.5" rx="1.6" fill="${l.scarf||'#c8243b'}"/>`;
  if(a==='bere')s+=`<path d="M14.8 17q0-9.4 9.2-9.4t9.2 9.4z" fill="${l.scarf||'#2f6db5'}"/><rect x="14.2" y="14.2" width="19.6" height="3" rx="1.5" fill="rgba(0,0,0,.22)"/><circle cx="24" cy="7.3" r="2.3" fill="#fff"/>`;
  if(a==='gozluk')s+=`<rect x="18.2" y="17.7" width="5.2" height="3.5" rx="1.5" fill="#1d1d24"/><rect x="24.6" y="17.7" width="5.2" height="3.5" rx="1.5" fill="#1d1d24"/><path d="M23.4 19h1.2M18.2 18.6l-2.4-.8M29.8 18.6l2.4-.8" stroke="#1d1d24" stroke-width="1"/><path d="M19.2 18.4l1.4 0" stroke="rgba(255,255,255,.5)" stroke-width=".8"/>`;
  if(a==='hasir'||a==='turist')s+=`<ellipse cx="24" cy="14.6" rx="13.5" ry="3.2" fill="#e3c06a"/><path d="M16.8 14.6q0-7.4 7.2-7.4t7.2 7.4z" fill="#ecd085"/><rect x="16.9" y="11.8" width="14.2" height="2.2" fill="${a==='turist'?'#2f7f86':'#c8243b'}"/>`;
  if(a==='turist')s+=`<rect x="19.5" y="37" width="10" height="6.5" rx="1.2" fill="#2b2b2b"/><circle cx="24.5" cy="40.2" r="2" fill="#8fb3d9" stroke="#555" stroke-width=".6"/><path d="M17 33l3 4M32 33l-3 4" stroke="#2b2b2b" stroke-width=".8"/>`;
  if(a==='cicek')s+=`<g transform="translate(30 38)"><circle r="1.6" cx="0" cy="-1.6" fill="#f28fb1"/><circle r="1.6" cx="1.6" cy="0" fill="#f28fb1"/><circle r="1.6" cx="0" cy="1.6" fill="#f28fb1"/><circle r="1.6" cx="-1.6" cy="0" fill="#f28fb1"/><circle r="1.1" fill="#ffd24a"/></g>`;
  return s}
const avatar=l=>`<svg class="av" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="rgba(255,255,255,.08)"/>${avatarInner(l)}</svg>`;
const GLASS_P='M5 2h16q-1 6-4 10q-2 4 0 8q4 6 4 12v8H5v-8q0-6 4-12q2-4 0-8Q6 8 5 2z',CUP_P='M4 18h18l-2 14q-1 4-5 4h-4q-4 0-5-4z';
function vesselG(id,col,kind,dx=0){const v=VES[kind]||'lale';let g;
  if(v==='kahve')g=`<g transform="translate(46 47) scale(.95)"><defs><clipPath id="cl${id}"><path d="${CUP_P}"/></clipPath></defs><ellipse cx="13" cy="38" rx="15" ry="3" fill="#fbf7f2"/><rect class="lvl" x="0" y="44" width="30" height="44" fill="${col}" clip-path="url(#cl${id})"/><path d="${CUP_P}" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="1.4"/><path d="M22 21q5 0 4 5t-5 4" fill="none" stroke="#fff" stroke-width="1.6"/></g>`;
  else if(v==='kupa')g=`<g transform="translate(47 44) scale(.95)"><defs><clipPath id="cl${id}"><path d="M4 14h20v18q0 5-5 5h-10q-5 0-5-5z"/></clipPath></defs><rect class="lvl" x="0" y="44" width="30" height="44" fill="${col}" clip-path="url(#cl${id})"/><path d="M4 14h20v18q0 5-5 5h-10q-5 0-5-5z" fill="rgba(255,255,255,.3)" stroke="#fff" stroke-width="1.4"/><path d="M24 18q6 0 6 5.5t-6 5.5" fill="none" stroke="#fff" stroke-width="1.8"/></g>`;
  else if(v==='uzun')g=`<g transform="translate(52 34) scale(.78)"><defs><clipPath id="cl${id}"><path d="M4 2h18l-2 40H6z"/></clipPath></defs><rect class="lvl" x="0" y="44" width="26" height="44" fill="${col}" clip-path="url(#cl${id})"/><path d="M4 2h18l-2 40H6z" fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="1.4"/></g>`;
  else g=`<g transform="translate(51 40) scale(.72)"><defs><clipPath id="cl${id}"><path d="${GLASS_P}"/></clipPath></defs><ellipse cx="13" cy="43" rx="16" ry="3.5" fill="#fbf7f2" stroke="#d2351d" stroke-width="1.2"/><rect class="lvl" x="0" y="44" width="26" height="44" fill="${col}" clip-path="url(#cl${id})"/><path d="${GLASS_P}" fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="1.4"/></g>`;
  return dx?`<g transform="translate(${dx} 0)">${g}</g>`:g}
const EXI={
 simit:'<g><circle cx="20" cy="20" r="11" fill="none" stroke="#b8682a" stroke-width="8"/><circle cx="20" cy="20" r="11" fill="none" stroke="#d9934a" stroke-width="4.5"/><circle cx="12" cy="15" r="1" fill="#fff6dc"/><circle cx="27" cy="13" r="1" fill="#fff6dc"/><circle cx="29" cy="25" r="1" fill="#fff6dc"/><circle cx="15" cy="28" r="1" fill="#fff6dc"/></g>',
 pogaca:'<g><ellipse cx="20" cy="23" rx="14" ry="10" fill="#d89a3e"/><ellipse cx="20" cy="20" rx="12" ry="8" fill="#eeb45a"/><circle cx="16" cy="17" r="1" fill="#3a2418"/><circle cx="22" cy="16" r="1" fill="#3a2418"/><circle cx="25" cy="20" r="1" fill="#3a2418"/></g>',
 lokum:'<g><rect x="7" y="16" width="12" height="12" rx="2" fill="#f28fb1"/><rect x="20" y="14" width="12" height="12" rx="2" fill="#f6a8c4"/><rect x="14" y="22" width="12" height="12" rx="2" fill="#ffffff" opacity=".9"/><rect x="14" y="22" width="12" height="12" rx="2" fill="#f28fb1" opacity=".75"/></g>',
 su:'<g><path d="M11 8h18l-2 26q-1 3-4 3h-6q-3 0-4-3z" fill="rgba(190,225,255,.35)" stroke="#e8f4ff" stroke-width="1.6"/><path d="M12.5 16h15l-1.5 17q-1 2-3 2h-6q-2 0-3-2z" fill="rgba(140,200,255,.6)"/></g>',
 kahve:'<g><rect x="9" y="12" width="22" height="24" rx="5" fill="#6b3a1e"/><rect x="8" y="7" width="24" height="7" rx="3" fill="#c48f5a"/><rect x="13" y="19" width="14" height="10" rx="2" fill="#fff3e4"/><circle cx="20" cy="24" r="3" fill="#6b3a1e"/></g>',
 seker:'<g><rect x="8" y="14" width="13" height="13" rx="2.5" fill="#fff" stroke="#e5dccf"/><rect x="19" y="20" width="13" height="13" rx="2.5" fill="#fff" stroke="#e5dccf"/><rect x="14" y="8" width="11" height="11" rx="2.5" fill="#fffaf2" stroke="#e5dccf"/></g>'};
Object.assign(EXI,{
 gullac:'<g><rect x="7" y="16" width="26" height="14" rx="3" fill="#fdf8ef" stroke="#e8dcc8"/><path d="M7 21h26M7 25h26" stroke="#efe4d2"/><circle cx="14" cy="16" r="2" fill="#c8243b"/><circle cx="21" cy="15" r="2" fill="#d8344a"/><circle cx="27" cy="16.5" r="2" fill="#c8243b"/><path d="M11 13l3-2M23 12l2-2" stroke="#6aa84f" stroke-width="1.5"/></g>',
 buz:'<g><rect x="8" y="12" width="14" height="14" rx="3" fill="rgba(210,240,255,.7)" stroke="#fff" stroke-width="1.3"/><rect x="18" y="18" width="14" height="14" rx="3" fill="rgba(190,230,255,.75)" stroke="#fff" stroke-width="1.3"/><path d="M11 15l4 0M21 21l4 0" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></g>',
 nane:'<g><path d="M20 34V12" stroke="#3f7a2d" stroke-width="2"/><ellipse cx="14" cy="18" rx="6" ry="3.5" fill="#5daa3f" transform="rotate(-30 14 18)"/><ellipse cx="26" cy="16" rx="6" ry="3.5" fill="#6cbb4a" transform="rotate(30 26 16)"/><ellipse cx="14" cy="27" rx="6" ry="3.5" fill="#5daa3f" transform="rotate(-25 14 27)"/><ellipse cx="26" cy="25" rx="6" ry="3.5" fill="#6cbb4a" transform="rotate(25 26 25)"/></g>',
 tarcin:'<g><rect x="11" y="13" width="18" height="22" rx="4" fill="#b5703a"/><rect x="10" y="8" width="20" height="6" rx="2" fill="#d7d0c4"/><circle cx="16" cy="10.5" r="1" fill="#777"/><circle cx="20" cy="10.5" r="1" fill="#777"/><circle cx="24" cy="10.5" r="1" fill="#777"/><rect x="14" y="20" width="12" height="8" rx="2" fill="#fff3e4"/></g>',
 limon:'<g><circle cx="20" cy="21" r="11" fill="#f2c419"/><circle cx="20" cy="21" r="8.6" fill="#fff3a8"/><path d="M20 12.5v17M11.5 21h17M14 15l12 12M26 15l-12 12" stroke="#f0c419" stroke-width="1.4"/></g>',
 adacayi:'<g><path d="M20 35V14" stroke="#6b7a4a" stroke-width="2"/><ellipse cx="14" cy="18" rx="4" ry="9" fill="#9aab78" transform="rotate(-28 14 18)"/><ellipse cx="26" cy="18" rx="4" ry="9" fill="#8a9c66" transform="rotate(28 26 18)"/><ellipse cx="20" cy="12" rx="3.5" ry="8" fill="#a8b886"/></g>',
 leblebi:'<g><ellipse cx="20" cy="30" rx="13" ry="4" fill="#c9a36a"/><circle cx="14" cy="25" r="4" fill="#f0d68a"/><circle cx="21" cy="23" r="4" fill="#e8c873"/><circle cx="27" cy="26" r="4" fill="#f0d68a"/><circle cx="18" cy="19" r="4" fill="#f3dc95"/><circle cx="25" cy="20" r="3.6" fill="#e8c873"/></g>',
 ihlamur:'<g><ellipse cx="15" cy="22" rx="8" ry="6" fill="#b9b25a" transform="rotate(-20 15 22)"/><ellipse cx="25" cy="20" rx="8" ry="6" fill="#a59d45" transform="rotate(25 25 20)"/><circle cx="20" cy="28" r="2.5" fill="#e8d98a"/><circle cx="16" cy="30" r="2" fill="#e8d98a"/><path d="M20 30L24 10" stroke="#8a7d35" stroke-width="1.2"/></g>'});
ORA.forEach(f=>{EXI['toz_'+f.k]=`<g><rect x="10" y="13" width="20" height="23" rx="4" fill="rgba(255,255,255,.28)" stroke="#fff" stroke-width="1.2"/><rect x="11.5" y="20" width="17" height="14.5" rx="3" fill="${f.c2}"/><rect x="9" y="8" width="22" height="6" rx="2" fill="#c9c2b8"/><circle cx="16" cy="25" r="1.3" fill="rgba(255,255,255,.6)"/><circle cx="23" cy="29" r="1.3" fill="rgba(255,255,255,.6)"/></g>`});
const exIcon=k=>`<svg viewBox="0 0 40 40" aria-hidden="true">${EXI[k]}</svg>`;

/* kahvehane duvarı */
function wallSvg(sea,inGame){sea=sea||seasonOf(save.level);const d=save.deco,pc=(PAINTS.find(x=>x.id===save.paint)||PAINTS[0]).c,SK={ilkbahar:['#8fcdf0','#e2f3fb'],yaz:['#4fb2ee','#d6f0fd'],sonbahar:['#aab7c2','#f0d4a8'],kis:['#a3b0bb','#e9eef1'],ramazan:['#0c1838','#2d4172']}[sea];let s=`<defs><linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pc[0]}"/><stop offset="1" stop-color="${pc[1]}"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK[0]}"/><stop offset="1" stop-color="${SK[1]}"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".8"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient><linearGradient id="brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a6a1a"/><stop offset=".45" stop-color="#f3cd6a"/><stop offset="1" stop-color="#8a5a12"/></linearGradient></defs>`;
  s+=`<rect width="400" height="140" fill="url(#wl)"/>`;
  if(d.lamba||sea==='ramazan')s+=`<circle cx="150" cy="30" r="46" fill="url(#glow)"/><circle cx="262" cy="30" r="46" fill="url(#glow)"/>`;
  /* pencere: deniz, vapur, karşı kıyı */
  const night=sea==='ramazan',HILL={ramazan:'#1b2748',kis:'#8b9aa8',sonbahar:'#8a8f8a',yaz:'#7d93a8',ilkbahar:'#7d93a8'}[sea],SEA={ramazan:'#17284f',kis:'#5b7d97',sonbahar:'#4a7896',yaz:'#2f86c8',ilkbahar:'#3a78ab'}[sea];
  s+=`<rect x="14" y="12" width="94" height="80" rx="3" fill="#5a3420"/><svg x="19" y="17" width="84" height="70" viewBox="19 17 84 70"><rect x="19" y="17" width="84" height="70" fill="url(#sky)"/>`;
  if(night)s+=`<circle cx="86" cy="29" r="6.5" fill="#f6e7a1"/><circle cx="89" cy="27" r="6" fill="#16244a"/><path d="M74 26l1 2.4 2.5.3-1.9 1.6.6 2.5-2.2-1.4-2.2 1.4.6-2.5-1.9-1.6 2.5-.3z" fill="#f6e7a1"/>${[[28,24],[44,30],[58,22],[66,36],[36,38]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".8" fill="#fff"/>`).join('')}`;
  else if(sea!=='kis')s+=`<circle cx="88" cy="28" r="${sea==='yaz'?8:6}" fill="${sea==='sonbahar'?'#f3e2c0':'#fff2b0'}"/>`;
  if(sea==='sonbahar'||sea==='kis')s+=`<ellipse cx="40" cy="27" rx="14" ry="5" fill="rgba(255,255,255,.7)"/><ellipse cx="70" cy="33" rx="11" ry="4" fill="rgba(255,255,255,.6)"/>`;
  s+=`<path d="M19 66L30 60L38 62L46 56L52 54V46L53 42L54 46V54L60 57L70 55L80 58L92 56L103 61V70H19Z" fill="${HILL}"/><path d="M44 56a8 6 0 0 1 16 0z" fill="${night?'#16213f':'#6c8299'}"/>`;
  if(sea==='kis')s+=`<path d="M19 66L30 60L38 62L46 56L52 54V50h2V54L60 57L70 55L80 58L92 56L103 61V63L92 59L80 61L70 58L60 60L52 57L46 59L38 65L30 63L19 69Z" fill="#fff"/>`;
  if(night)s+=`<path d="M22 64Q53 56 100 64" stroke="#f6d36b" stroke-width=".6" fill="none"/>${[26,34,42,50,58,66,74,82,90,98].map((x,i)=>`<circle cx="${x}" cy="${64-Math.sin((x-22)/78*Math.PI)*7}" r="1.1" fill="#ffe38a"/>`).join('')}`;
  s+=`<rect x="19" y="68" width="84" height="19" fill="${SEA}"/>`;
  if(!night)s+=`<path d="M27 75h22l-3 5h-16z" fill="#fff"/><rect x="33" y="70" width="10" height="5" fill="#fff"/><rect x="36" y="66" width="3" height="4" fill="#d2351d"/>`;
  else s+=`<path d="M27 75h22l-3 5h-16z" fill="#3a4a72"/><circle cx="31" cy="77" r=".9" fill="#ffe38a"/><circle cx="36" cy="77" r=".9" fill="#ffe38a"/><circle cx="41" cy="77" r=".9" fill="#ffe38a"/>`;
  if(sea==='yaz')s+=`<path d="M80 66l6-14v14z" fill="#fff"/><path d="M76 67h14l-2 3h-10z" fill="#d2351d"/>${[[64,80],[86,84],[72,73]].map(([x,y])=>`<path d="M${x} ${y}h5" stroke="#fff" stroke-width="1"/>`).join('')}`;
  else s+=`<path d="M60 82h30" stroke="${night?'#2d4172':'#8fc3e8'}" stroke-width="1.5"/><path d="M70 78h18" stroke="${night?'#2d4172':'#8fc3e8'}" stroke-width="1.2"/>`;
  if(sea==='ilkbahar')s+=`<path d="M19 19Q34 22 46 30" stroke="#6b4a2e" stroke-width="2" fill="none"/>${[[26,21],[31,24],[36,24],[40,28],[44,31],[33,20],[29,27]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.3" fill="#f7b6c8"/>`).join('')}`;
  if(sea==='sonbahar')s+=[[30,40,20],[48,50,-30],[72,44,40],[90,58,10],[38,60,-20]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.4" fill="${r>0?'#d9772b':'#c4492a'}" transform="rotate(${r} ${x} ${y})"/>`).join('');
  if(sea==='kis')s+=[[25,25],[40,34],[52,22],[63,42],[77,30],[95,40],[33,50],[85,52],[47,46],[70,20],[30,38],[90,26]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1.1:1.5}" fill="#fff"><animate attributeName="cy" values="${y-40};${y+30}" dur="${4+i%4}s" begin="-${i*.7}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x+3};${x}" dur="3s" repeatCount="indefinite"/></circle>`).join('');
  if(sea==='sonbahar')s+=[22,34,46,58,70,82,94].map((x,i)=>`<path d="M${x} 0l-3 8" stroke="rgba(220,235,255,.7)" stroke-width=".9"><animateTransform attributeName="transform" type="translate" values="0 ${10+i*3};-8 ${80+i*3}" dur="${.9+i%3*.2}s" begin="-${i*.3}s" repeatCount="indefinite"/></path>`).join('');
  s+=`</svg><rect x="59" y="17" width="4" height="70" fill="#5a3420"/><rect x="19" y="50" width="84" height="3" fill="#5a3420"/><rect x="10" y="90" width="102" height="5" rx="2" fill="#4a2615"/>`;
  if(sea==='kis')s+=`<rect x="11" y="87.5" width="100" height="3.5" rx="1.75" fill="#fff"/>`;
  if(d.nazar)s+=`<path d="M30 17v6" stroke="#5a3420" stroke-width=".8"/><circle cx="30" cy="29" r="6" fill="#1e4fa8"/><circle cx="30" cy="29" r="4" fill="#fff"/><circle cx="30" cy="29" r="2.6" fill="#4fa3e0"/><circle cx="30" cy="29" r="1.2" fill="#111"/>`;
  if(d.kedi&&!inGame)s+=`<g><path d="M54 90q-4-9 6-12q-6-2-2-6" stroke="#8a8178" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="64" cy="84" rx="9" ry="6.5" fill="#9a9086"/><circle cx="71" cy="77" r="5" fill="#9a9086"/><path d="M67.5 74l.8-4.5 2.7 3.2zM73.5 73.2l1.6-4.2 1.4 4.2z" fill="#9a9086"/><circle cx="69.5" cy="77" r=".8" fill="#2a2a2a"/><circle cx="73" cy="77" r=".8" fill="#2a2a2a"/><path d="M71 79l.6.6.6-.6" stroke="#5a3a2a" stroke-width=".6" fill="none"/><path d="M60 82q2 2 4 0" stroke="#7d746a" stroke-width="1"/></g>`;
  if(d.sardunya)[30,88].forEach(x=>{s+=`<g><circle cx="${x-5}" cy="74" r="6" fill="#4f8a3a"/><circle cx="${x+5}" cy="73" r="6" fill="#5c9a44"/><circle cx="${x}" cy="69" r="5" fill="#4f8a3a"/><circle cx="${x-4}" cy="68" r="3" fill="#e23b3b"/><circle cx="${x+4}" cy="67" r="3" fill="#f05050"/><circle cx="${x}" cy="72" r="2.6" fill="#e23b3b"/><path d="M${x-8} 78h16l-2 12h-12z" fill="#c0582c"/><rect x="${x-9}" y="77" width="18" height="3" rx="1" fill="#a84a22"/></g>`});
  if(d.tavla){s+=`<g><rect x="120" y="46" width="52" height="42" rx="3" fill="#7a3f1d"/><rect x="124" y="50" width="21" height="34" fill="#ecd3a6"/><rect x="147" y="50" width="21" height="34" fill="#ecd3a6"/>`;for(let h=0;h<2;h++)for(let i=0;i<6;i++){const x=124+h*23+i*3.5,c=i%2?'#2f2a26':'#b8321e';s+=`<path d="M${x} 50l1.75 13 1.75-13z" fill="${c}"/><path d="M${x} 84l1.75-13 1.75 13z" fill="${i%2?'#b8321e':'#2f2a26'}"/>`}s+=`<circle cx="131" cy="66" r="2.5" fill="#fff"/><circle cx="160" cy="68" r="2.5" fill="#2f2a26"/><rect x="144.5" y="46" width="3" height="42" fill="#5a2c12"/></g>`}
  if(d.saat)s+=`<g><circle cx="205" cy="30" r="15" fill="#fff8ea" stroke="#4a2615" stroke-width="3"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=i*Math.PI/6;return`<circle cx="${205+11.5*Math.sin(a)}" cy="${30-11.5*Math.cos(a)}" r="${i%3?0.7:1.2}" fill="#4a2615"/>`}).join('')}<path d="M205 30V21" stroke="#2a1a12" stroke-width="1.8" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 205 30" to="360 205 30" dur="60s" repeatCount="indefinite"/></path><path d="M205 30l6 3" stroke="#2a1a12" stroke-width="2.2" stroke-linecap="round"/><circle cx="205" cy="30" r="1.6" fill="#d2351d"/></g>`;
  if(d.cerceve)s+=`<g><rect x="184" y="52" width="30" height="36" fill="#fdf3dc" stroke="#b8862b" stroke-width="3"/><rect x="187" y="72" width="24" height="13" fill="#5b9ccc"/><path d="M190 74h18l-2 4h-14z" fill="#fff"/><rect x="194" y="68" width="8" height="6" fill="#fff"/><rect x="197" y="64" width="3" height="4" fill="#2f2a26"/><rect x="220" y="52" width="30" height="36" fill="#fdf3dc" stroke="#b8862b" stroke-width="3"/><rect x="223" y="74" width="24" height="11" fill="#5b9ccc"/><rect x="231" y="62" width="8" height="16" fill="#e9e0d0"/><path d="M229 62l6-8 6 8z" fill="#6c7a8a"/><rect x="230" y="74" width="10" height="4" fill="#cfc5b4"/></g>`;
  /* raf ve bardaklar */
  s+=`<rect x="266" y="56" width="130" height="5" rx="2" fill="#5a3420"/><path d="M270 61l6 8M390 61l-6 8" stroke="#5a3420" stroke-width="3"/>`;
  for(let i=0;i<6;i++){const x=272+i*12;s+=`<path d="M${x} 40h8q-1 4-2.5 6q-1 2 0 3q2 3 2 7h-5q0-4 2-7q1-1 0-3q-1.5-2-2.5-6z" fill="${i%3===1?'rgba(190,60,30,.85)':'rgba(255,255,255,.45)'}" stroke="#fff" stroke-width=".8"/>`}
  if(d.radyo)s+=`<g><path d="M372 34l12-14" stroke="#2f2a26" stroke-width="1.5"/><rect x="348" y="33" width="44" height="23" rx="4" fill="#8a5a32"/><rect x="351" y="36" width="20" height="17" rx="3" fill="#d8c39a"/>${[39,42,45,48].map(y=>`<path d="M353 ${y}h16" stroke="#a08560" stroke-width="1"/>`).join('')}<rect x="374" y="37" width="15" height="6" rx="1" fill="#f3e2b0"/><circle cx="378" cy="49" r="2.5" fill="#3a2418"/><circle cx="386" cy="49" r="2.5" fill="#3a2418"/></g>`;
  else s+=`<g><ellipse cx="366" cy="49" rx="11" ry="8" fill="#d2351d"/><ellipse cx="366" cy="41" rx="6" ry="2" fill="#d2351d"/><path d="M376 47q6-2 8-7" stroke="#b0261a" stroke-width="3" fill="none"/><circle cx="362" cy="48" r="1.2" fill="#fff"/><circle cx="369" cy="51" r="1.2" fill="#fff"/></g>`;
  if(d.tv)s+=`<g><rect x="276" y="63" width="48" height="31" rx="4" fill="#5a3a22"/><rect x="280" y="66" width="32" height="25" rx="5" fill="#2e6b3e"/><path d="M296 66v25" stroke="#e8f4e8" stroke-width=".8"/><circle cx="296" cy="78.5" r="4" fill="none" stroke="#e8f4e8" stroke-width=".8"/><circle cx="291" cy="74" r="1.2" fill="#ffd24a"/><circle cx="318" cy="71" r="2" fill="#2a1a12"/><circle cx="318" cy="78" r="2" fill="#2a1a12"/><rect x="314" y="84" width="8" height="3" rx="1" fill="#2a1a12"/></g>`;
  if(d.kanarya)s+=`<g><line x1="298" y1="0" x2="298" y2="8" stroke="#3a2a1a" stroke-width="1"/><path d="M288 18q10-12 20 0" fill="none" stroke="#c9962e" stroke-width="1.2"/>${[289,292,295,298,301,304,307].map(x=>`<path d="M${x} 16v18" stroke="#c9962e" stroke-width=".7"/>`).join('')}<rect x="287" y="33" width="22" height="3" rx="1" fill="#c9962e"/><path d="M291 28h14" stroke="#8a6a2a" stroke-width=".8"/><ellipse cx="298" cy="25" rx="4" ry="3" fill="#ffd93b"/><circle cx="301" cy="23" r="2" fill="#ffd93b"/><path d="M303 23l2 .6-2 .6z" fill="#f08a1e"/><circle cx="301.5" cy="22.6" r=".5" fill="#222"/></g>`;
  if(sea==='ramazan')s+=`<path d="M0 4Q100 16 200 4T400 4" stroke="#3a2a1a" stroke-width=".8" fill="none"/>${Array.from({length:20},(_,i)=>{const x=10+i*20,y=4+Math.sin((x%200)/200*Math.PI)*12;return`<circle cx="${x}" cy="${y+3}" r="2.6" fill="${['#ffd24a','#e2433a','#4fb36b','#4f8fe0'][i%4]}"/>`}).join('')}`;
  /* lambri */
  s+=`<rect x="0" y="100" width="400" height="40" fill="#6b3d22"/><rect x="0" y="97" width="400" height="5" fill="#4a2615"/>`;for(let x=0;x<400;x+=50)s+=`<rect x="${x+6}" y="108" width="38" height="26" rx="2" fill="none" stroke="#56301a" stroke-width="2"/>`;
  if(d.cini){for(let x=0;x<400;x+=12)s+=`<rect x="${x}" y="100" width="12" height="11" fill="${(x/12)%2?'#2f6db5':'#245aa0'}"/><circle cx="${x+6}" cy="105.5" r="2.4" fill="#fff"/><circle cx="${x+6}" cy="105.5" r="1" fill="#d2351d"/>`;s+=`<rect x="0" y="99" width="400" height="1.5" fill="#1d3f70"/><rect x="0" y="111" width="400" height="1.5" fill="#1d3f70"/>`}
  if(d.semaver)s+=`<g><ellipse cx="374" cy="134" rx="18" ry="4" fill="rgba(0,0,0,.3)"/><path d="M362 132h24l-3-6h-18z" fill="#8a5a12"/><path d="M360 126q-2-26 14-30q16 4 14 30z" fill="url(#brass)"/><rect x="368" y="88" width="12" height="9" rx="2" fill="url(#brass)"/><path d="M370 82h8l-1 6h-6z" fill="#8a5a12"/><ellipse cx="374" cy="80" rx="6" ry="3" fill="#d22f1e"/><path d="M387 112h8v4h-6" fill="none" stroke="#8a5a12" stroke-width="2.5"/><path d="M362 104q-6 0-6 8" stroke="#8a5a12" stroke-width="2.5" fill="none"/></g>`;
  if(d.lamba)[150,262].forEach(x=>{s+=`<line x1="${x}" y1="0" x2="${x}" y2="18" stroke="#3a2a1a" stroke-width="1.5"/><path d="M${x-13} 30Q${x} 12 ${x+13} 30Z" fill="url(#brass)"/><circle cx="${x}" cy="30" r="3.8" fill="#fff4c2"/>`});
  else s+=`<line x1="205" y1="0" x2="205" y2="${d.saat?10:14}" stroke="#3a2a1a" stroke-width="1.2"/>${d.saat?'':'<circle cx="205" cy="17" r="3.5" fill="#fff4c2"/>'}`;
  /* mevsim eşyaları: kışın soba, yazın vantilatör ve güneş, güzün askılık, baharda lale */
  if(sea==='kis')s+=`<defs><radialGradient id="sbg"><stop offset="0" stop-color="#ff8a2a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient></defs><ellipse cx="242" cy="112" rx="46" ry="34" fill="url(#sbg)"><animate attributeName="opacity" values=".8;1;.85;1;.8" dur="2.4s" repeatCount="indefinite"/></ellipse>`
    +`<rect x="238" y="0" width="7" height="86" fill="#2b2622"/><rect x="236.5" y="40" width="10" height="3" rx="1" fill="#3a332e"/>`
    +`<rect x="225" y="86" width="34" height="44" rx="5" fill="#33302c"/><rect x="223" y="84" width="38" height="6" rx="2" fill="#4a4540"/><rect x="230" y="98" width="24" height="16" rx="3" fill="#1a1715"/>`
    +`<rect x="232" y="100" width="20" height="12" rx="2" fill="#ff7a1a"><animate attributeName="fill" values="#ff7a1a;#ffb03a;#ff5a10;#ff9a2a;#ff7a1a" dur="1.3s" repeatCount="indefinite"/></rect><path d="M235 112q3-8 6-2q2-7 5 0q2-5 4 2z" fill="#ffd24a"/>`
    +`<rect x="227" y="128" width="5" height="9" fill="#2b2622"/><rect x="252" y="128" width="5" height="9" fill="#2b2622"/>`
    +`<path d="M234 84q0-9 9-9t9 9z" fill="#c62d1f"/><path d="M252 79q6 0 8-5" stroke="#9e2217" stroke-width="2.4" fill="none"/><path d="M238 75q5-5 10 0" stroke="#7a160d" stroke-width="2" fill="none"/>`
    +`<g class="steam"><path d="M243 70q-4-5 0-10t0-10" stroke="rgba(255,255,255,.7)" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  if(sea==='yaz')s+=`<path d="M58 92h54l70 48H96z" fill="rgba(255,240,170,.20)"/><path d="M20 92h30l30 48H24z" fill="rgba(255,240,170,.13)"/>`
    +`<rect x="236" y="70" width="4" height="22" fill="#9aa3a8"/><rect x="229" y="90" width="18" height="4" rx="2" fill="#7d868b"/>`
    +`<circle cx="238" cy="56" r="15" fill="rgba(220,235,240,.35)" stroke="#b9c4c9" stroke-width="1.6"/><g><animateTransform attributeName="transform" type="rotate" from="0 238 56" to="360 238 56" dur=".35s" repeatCount="indefinite"/>`
    +`<ellipse cx="238" cy="48" rx="3.2" ry="7.5" fill="#7fb7d8"/><ellipse cx="245" cy="60" rx="3.2" ry="7.5" fill="#7fb7d8" transform="rotate(120 245 60)"/><ellipse cx="231" cy="60" rx="3.2" ry="7.5" fill="#7fb7d8" transform="rotate(240 231 60)"/></g><circle cx="238" cy="56" r="3" fill="#5a6a72"/>`
    +`<path d="M224 56a14 14 0 0 1 28 0M226 48h24M225 64h26" stroke="#b9c4c9" stroke-width=".8" fill="none"/>`;
  if(sea==='sonbahar')s+=`<rect x="240" y="18" width="4" height="116" fill="#5a3420"/><path d="M230 134h24" stroke="#4a2615" stroke-width="4" stroke-linecap="round"/><path d="M233 24l9 4 9-4" stroke="#4a2615" stroke-width="2.2" fill="none"/>`
    +`<path d="M230 28q12-6 24 0l3 40q-15 6-30 0z" fill="#7a4e2a"/><path d="M238 28l4 16 4-16" fill="#c9a227"/><path d="M234 30q8 6 16 0" stroke="#c8243b" stroke-width="3" fill="none"/>`
    +`<path d="M256 96l-6 38" stroke="#2b2622" stroke-width="1.6"/><path d="M247 96q9-14 18 0q-3-2-4.5 0q-3-2-4.5 0q-3-2-4.5 0q-2-2-4.5 0z" fill="#2f6db5" transform="rotate(10 256 96)"/>`;
  if(sea==='ilkbahar')s+=`<path d="M234 100h18l-2 6h-14z" fill="#4a2615"/><path d="M236 106h14l-2 16q-5 3-10 0z" fill="#3f7ab8"/><path d="M238 110h10" stroke="#fff" stroke-width="1" opacity=".6"/>`
    +[[236,78,'#e2443a'],[243,72,'#f2b81f'],[250,79,'#e86aa0']].map(([x,y,c])=>`<path d="M243 106Q${x} 96 ${x} ${y+6}" stroke="#3f7a2d" stroke-width="1.6" fill="none"/><path d="M${x-4} ${y+2}q0 8 4 8t4-8l-2 3-2-4-2 4z" fill="${c}"/>`).join('')
    +`<ellipse cx="238" cy="96" rx="2" ry="6" fill="#4f8a3a" transform="rotate(-25 238 96)"/><ellipse cx="248" cy="96" rx="2" ry="6" fill="#4f8a3a" transform="rotate(25 248 96)"/>`;
  return scope(s)}

/* masa + sandalye + müşteri */
function tableSvg(t){const hasir=save.deco.hasir,seat=hasir?'#d6b261':'#7a4a2a',seatD=hasir?'#b8923f':'#5a341c';
  const ps=t.party||[],n=Math.max(1,Math.min(3,ps.length||1));
  const POS={1:[[30,14,1.25]],2:[[6,20,1.05],[58,20,1.05]],3:[[-2,24,.9],[34,16,.9],[70,24,.9]]}[n];
  let s=`<svg class="set" viewBox="0 0 120 104" aria-hidden="true">`;
  if(n===1)s+=`<rect x="36" y="14" width="48" height="56" rx="8" fill="${seat}"/>${hasir?[22,30,38,46,54,62].map(y=>`<path d="M40 ${y}h40" stroke="${seatD}" stroke-width="2"/>`).join(''):`<rect x="42" y="20" width="36" height="8" rx="3" fill="${seatD}"/><rect x="42" y="34" width="36" height="8" rx="3" fill="${seatD}"/>`}`;
  else POS.forEach(([x,y,k])=>{const c=x+24*k;s+=`<rect x="${c-15}" y="${y-4}" width="30" height="48" rx="6" fill="${seat}"/><rect x="${c-11}" y="${y+2}" width="22" height="6" rx="2.5" fill="${seatD}"/>`});
  if(t.st==='wait'||t.st==='drink')ps.forEach((c,i)=>{if(c.refused||!POS[i])return;const [x,y,k]=POS[i];s+=`<g transform="translate(${x} ${y}) scale(${k})">${avatarInner(Object.assign({},c.look,{mood:t.st==='wait'&&t.mad?'mad':''}))}</g>`});
  s+=`<ellipse cx="60" cy="100" rx="20" ry="4" fill="rgba(0,0,0,.35)"/><rect x="56" y="78" width="8" height="20" fill="#2b2622"/><ellipse cx="60" cy="98" rx="16" ry="3.5" fill="#2b2622"/>`;
  s+=`<ellipse cx="60" cy="76" rx="52" ry="14" fill="#9c958b"/><ellipse cx="60" cy="74" rx="52" ry="14" fill="#f2eee7"/><path d="M24 70q20 6 40-2t30 4" stroke="#ddd6ca" stroke-width="1.5" fill="none"/>`;
  if(t.tavla&&(t.st==='wait'||t.st==='drink'))s+=`<g transform="translate(46 64)"><rect width="28" height="12" rx="1.5" fill="#7a3f1d"/><rect x="1.5" y="1.5" width="11.5" height="9" fill="#ecd3a6"/><rect x="15" y="1.5" width="11.5" height="9" fill="#ecd3a6"/><circle cx="7" cy="6" r="1.4" fill="#fff"/><circle cx="20" cy="6" r="1.4" fill="#2f2a26"/></g>`;
  const offs={1:[0],2:[-22,22],3:[-32,0,32]};
  if(t.st==='drink'||t.st==='dirty'){const vs=ps.filter(c=>c.done&&(t.st==='dirty'||!c.refused));const o=offs[Math.min(3,vs.length)]||[0];vs.slice(0,3).forEach((c,k)=>{s+=vesselG(`${t.i}_${k}`,t.st==='drink'?`rgb(${(c.col||[150,60,30]).join(',')})`:'rgba(120,60,30,.35)',c.dr,o[k])})}
  if(t.st==='drink'&&ps.length===1&&t.given)t.given.forEach((e,k)=>{s+=`<g transform="translate(${k%2?76:20} ${58+((k/2)|0)*4}) scale(.55)">${EXI[e]}</g>`});
  return s+'</svg>'}

/* ---------- bardak profilleri ---------- */
const N=400;
function mkProf(pts){const r=t=>{for(let i=1;i<pts.length;i++){if(t<=pts[i][0]){const a=pts[i-1],b=pts[i],u=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*(1-Math.cos(Math.PI*u))/2}}return pts[pts.length-1][1]};
  const c=new Float32Array(N+1);for(let i=1;i<=N;i++){const x=r((i-.5)/N);c[i]=c[i-1]+x*x}for(let i=1;i<=N;i++)c[i]/=c[N];return{r,c}}
const PROF={lale:mkProf([[0,.46],[.08,.6],[.3,.6],[.55,.37],[.78,.45],[1,.62]]),uzun:mkProf([[0,.38],[.05,.42],[1,.52]]),kupa:mkProf([[0,.56],[.08,.64],[1,.68]])};
let PR=PROF.lale;
function rad(t){return PR.r(t)}
function levelOf(v){const cum=PR.c;v=Math.max(0,Math.min(1,v));let lo=1,hi=N;while(lo<hi){const m=(lo+hi)>>1;if(cum[m]<v)lo=m+1;else hi=m}const a=cum[lo-1],b=cum[lo];return(lo-1+(b>a?(v-a)/(b-a):0))/N}
const FILL=.9,fT=()=>levelOf(FILL);
const hx=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const STOPS=[hx('#f7d78e'),hx('#c5381c'),hx('#3a0703')],MUD=hx('#6b4a2e');
function teaRGB(ratio,stale=0){const k=Math.min(1,Math.max(0,ratio*1.55));const s=k<.5?0:1,u=k<.5?k*2:(k-.5)*2;const a=STOPS[s],b=STOPS[s+1];return a.map((x,i)=>Math.round(x+(b[i]-x)*u+(MUD[i]-x-(b[i]-x)*u)*stale*.55))}
const rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix=(a,b,u)=>a.map((x,i)=>Math.round(x+(b[i]-x)*u));

/* ---------- ekranlar ---------- */
const APP=(()=>{try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}catch(e){return false}})();
const TWA=(()=>{try{if(/^android-app:\/\//.test(document.referrer)||/[?&]src=twa\b/.test(location.search))sessionStorage.setItem('co-twa','1');return sessionStorage.getItem('co-twa')==='1'}catch(e){return false}})();
if(TWA)document.documentElement.classList.add('app');
const APP_ID='com.pixellystudio.cayocagi',STORE_URL='https://play.google.com/store/apps/details?id='+APP_ID;
if(APP)document.documentElement.classList.add('app');
if(/\.netlify\.app$/.test(location.hostname))document.documentElement.classList.add('nbadge');
let D=null,L=null,paused=false,screen='splash';
function showScreen(id){['splash','home','game'].forEach(s=>$(s).hidden=s!==id);screen=id}
function renderHome(){
  $('homeWall').innerHTML=wallSvg();
  const st=Object.values(save.stars).reduce((a,b)=>a+b,0);
  $('hSub').textContent=`Seviye ${save.level} · kasada ${save.money} ₺${save.money<0?' (borçtasın!)':''} · ${st} ★`;
  $('hPlay').textContent=`Oyna · Seviye ${save.level}`;$('hRank').textContent=`Unvanın: ${rankOf(save.level)}`;
  soundIcon();Snd.music(true);
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;$('hInstall').hidden=!!standalone||APP||TWA;
}
function soundIcon(){$('hSound').innerHTML=Snd.sfx?'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6m0-6l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'}
function goHome(){Voice.hush();chat.busy=false;if(D){D.running=false;D=null}paused=false;closePour();Snd.ambient(false);['intro','pause','end','shop','how','inst','map','tut'].forEach(o=>$(o).hidden=true);showScreen('home');renderHome()}

/* açılış */
$('splashLogo').innerHTML=logoSvg();$('homeLogo').innerHTML=logoSvg();
let splashDone=false;function endSplash(){if(splashDone)return;splashDone=true;$('splash').classList.add('out');setTimeout(()=>{goHome()},380)}
setTimeout(endSplash,2000);$('splash').addEventListener('pointerdown',endSplash);
document.addEventListener('pointerdown',()=>Snd.unlock(),{capture:true});
document.addEventListener('keydown',()=>Snd.unlock(),{capture:true});

/* ana sayfa düğmeleri */
$('hPlay').onclick=()=>{Snd.click();startLevel(save.level)};
$('hShop').onclick=()=>{Snd.click();openShop()};
$('hMap').onclick=()=>{Snd.click();openMap()};
$('hHow').onclick=()=>{Snd.click();$('how').hidden=false};
$('howClose').onclick=()=>{Snd.click();$('how').hidden=true};
$('hSound').onclick=()=>{Snd.setSfx(!Snd.sfx);Snd.setAmb(Snd.sfx);soundIcon();Snd.click();Snd.music(Snd.sfx)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)Snd.music(false);else if(screen==='home')Snd.music(true)});

/* telefona ekle */
let deferredPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e});
addEventListener('appinstalled',()=>{$('hInstall').hidden=true;toast('Ana ekrana eklendi!')});
$('hInstall').onclick=async()=>{Snd.click();
  if(deferredPrompt){deferredPrompt.prompt();try{const r=await deferredPrompt.userChoice;if(r&&r.outcome==='accepted')$('hInstall').hidden=true}catch(e){}deferredPrompt=null;return}
  const ua=navigator.userAgent,ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/android/i.test(ua);
  let steps;
  if(ios)steps=['Bu sayfayı <b>Safari</b> ile aç.','Alttaki <b>Paylaş</b> simgesine dokun (yukarı oklu kare).','Listeden <b>Ana Ekrana Ekle</b>\'yi seç.','Sağ üstte <b>Ekle</b>\'ye dokun. Çay Ocağı ikonu ana ekranında!'];
  else if(android)steps=['Bu sayfayı <b>Chrome</b> ile aç.','Sağ üstteki <b>⋮</b> menüsüne dokun.','<b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>\'yi seç.','<b>Yükle</b>\'ye dokun. Çay Ocağı ikonu ana ekranında!'];
  else steps=['Telefonunda bu oyunun adresini aç.','iPhone\'da Safari\'de <b>Paylaş → Ana Ekrana Ekle</b>.','Android\'de Chrome\'da <b>⋮ → Ana ekrana ekle</b>.'];
  $('instSteps').innerHTML='<ol class="steps">'+steps.map(s=>`<li>${s}</li>`).join('')+'</ol>';
  let inFrame=false;try{inFrame=window.top!==window}catch(e){inFrame=true}
  $('instNote').textContent=inFrame?'Not: Önizleme penceresinde bu adımlar çalışmaz. Oyunu yayınladığın kendi adresinde (ör. Netlify) aç.':'';
  $('inst').hidden=false};
$('instClose').onclick=()=>{Snd.click();$('inst').hidden=true};

/* ---------- dükkân ---------- */
let shopTab='deco';
function openShop(){$('shop').hidden=false;renderShop()}
function renderShop(){
  $('sCash').textContent=save.money;['deco','eq','ocak'].forEach(k=>$({deco:'tDeco',eq:'tEq',ocak:'tOcak'}[k]).classList.toggle('on',shopTab===k));
  const btn=(attr,id,own,price,label)=>`<button ${attr}="${id}" ${own||save.money<price?'disabled':''}>${own?label:price+' ₺'}</button>`;
  if(shopTab==='deco')$('sList').innerHTML=DECO.map(u=>{const own=!!save.deco[u.id];return`<div class="it"><span class="ic">${decoIcon(u.id)}</span><div class="t"><b>${u.ad}</b><small>${u.ac}</small></div>${btn('data-d',u.id,own,u.f,'Ocakta')}</div>`}).join('');
  else if(shopTab==='eq')$('sList').innerHTML=EQUIP.map(u=>{const l=save.up[u.id],mx=maxOf(u),done=l>=mx,f=u.f(l),nl=needLv(u,l),lock=!done&&save.level<nl;return`<div class="it${lock?' locked':''}"><div class="t"><b>${u.ad}${u.max>1?` · ${l}/${mx}`:''}</b><small>${u.ac}</small></div><button data-u="${u.id}" ${done||lock||save.money<f?'disabled':''}>${done?(u.id==='masa'&&save.size<2?'Dükkân dolu':'Alındı'):lock?`🔒 Sv. ${nl}`:f+' ₺'}</button></div>`}).join('');
  else{const nx=SIZES[save.size+1];
    let h=`<h4 class="sh">Dükkân</h4><div class="it"><div class="t"><b>${SIZES[save.size].ad}</b><small>${nx?nx.ac:'Mahallenin en büyük kahvehanesi senin!'}</small></div>${nx?`<button data-z="1" ${save.money<nx.f?'disabled':''}>${nx.ad} · ${nx.f} ₺</button>`:'<button disabled>En büyük</button>'}</div>`;
    h+=`<h4 class="sh">Duvar boyası</h4><div class="swatches">`+PAINTS.map(x=>{const own=!!save.paints[x.id],on=save.paint===x.id;return`<button class="swt${on?' on':''}" data-p="${x.id}" ${!own&&save.money<x.f?'disabled':''} aria-label="${x.ad}"><i style="background:linear-gradient(${x.c[0]},${x.c[1]})"></i><span>${x.ad}</span><small>${on?'Seçili':own?'Uygula':x.f+' ₺'}</small></button>`}).join('')+`</div>`;
    h+=`<h4 class="sh">Zemin</h4><div class="swatches">`+FLOORS.map(x=>{const own=!!save.floors[x.id],on=save.floor===x.id;return`<button class="swt${on?' on':''}" data-f="${x.id}" ${!own&&save.money<x.f?'disabled':''}><i class="fl-${x.id}"></i><span>${x.ad}</span><small>${on?'Seçili':own?'Uygula':x.f+' ₺'}</small></button>`}).join('')+`</div>`;
    h+=`<h4 class="sh">Semt şubeleri</h4><p class="note">Şubeler kendi kendine çalışır; her seviye sonunda kasana hasılat gönderir.</p>`+BRANCH.map(b=>{const own=!!save.branches[b.id];return`<div class="it"><div class="t"><b>${b.ad}</b><small>Her seviye sonunda +${b.inc} ₺</small></div>${btn('data-b',b.id,own,b.f,'Açık')}</div>`}).join('');
    $('sList').innerHTML=h}
}
function decoIcon(id){const vb={nazar:'20 14 22 24',kanarya:'284 0 28 40',kedi:'48 66 32 28',tv:'272 58 56 40',sardunya:'14 60 92 34',saat:'186 12 38 38',cerceve:'180 48 74 44',cini:'0 96 60 18',lamba:'130 0 40 40',radyo:'344 18 52 42',tavla:'116 42 60 50',hasir:'',semaver:'352 76 44 62'}[id];
  if(id==='hasir')return`<svg viewBox="30 10 60 64"><rect x="36" y="14" width="48" height="56" rx="8" fill="#d6b261"/>${[22,30,38,46,54,62].map(y=>`<path d="M40 ${y}h40" stroke="#b8923f" stroke-width="2"/>`).join('')}</svg>`;
  const keep=save.deco[id];save.deco[id]=true;const svg=wallSvg();if(!keep)delete save.deco[id];return`<svg viewBox="${vb}">${svg}</svg>`}
$('tDeco').onclick=()=>{shopTab='deco';Snd.click();renderShop()};$('tEq').onclick=()=>{shopTab='eq';Snd.click();renderShop()};$('tOcak').onclick=()=>{shopTab='ocak';Snd.click();renderShop()};
$('sList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.d){const u=DECO.find(x=>x.id===b.dataset.d);if(save.money<u.f||save.deco[u.id])return;save.money-=u.f;save.deco[u.id]=true}
  else if(b.dataset.u){const u=EQUIP.find(x=>x.id===b.dataset.u),f=u.f(save.up[u.id]);if(save.money<f||save.up[u.id]>=maxOf(u)||save.level<needLv(u,save.up[u.id]))return;save.money-=f;save.up[u.id]++}
  else if(b.dataset.z){const nx=SIZES[save.size+1];if(!nx||save.money<nx.f)return;save.money-=nx.f;save.size++;banner(nx.ad+'!','Artık daha çok masa koyabilirsin')}
  else if(b.dataset.p){const x=PAINTS.find(q=>q.id===b.dataset.p);if(!save.paints[x.id]){if(save.money<x.f)return;save.money-=x.f;save.paints[x.id]=1}save.paint=x.id}
  else if(b.dataset.f){const x=FLOORS.find(q=>q.id===b.dataset.f);if(!save.floors[x.id]){if(save.money<x.f)return;save.money-=x.f;save.floors[x.id]=1}save.floor=x.id}
  else if(b.dataset.b){const x=BRANCH.find(q=>q.id===b.dataset.b);if(save.branches[x.id]||save.money<x.f)return;save.money-=x.f;save.branches[x.id]=1;banner(x.ad+' açıldı!','Her seviye sonunda hasılat gelecek')}
  persist();Snd.kasa();renderShop();if(screen==='home')renderHome()});
$('sClose').onclick=()=>{Snd.click();$('shop').hidden=true;if(screen==='home')renderHome()};

/* ---------- seviye ---------- */
function startLevel(n){
  L=LV(n);$('end').hidden=true;$('map').hidden=true;const se=SEASONS[L.season],first=(n-1)%3===0||L.season==='ramazan',u=UNL[n];
  $('iKick').textContent=`Seviye ${n} · ${se.ad}`;$('iTitle').textContent=n===1?'Ocak senin!':L.season==='ramazan'?'Hayırlı Ramazanlar!':first?`${se.ad} geldi!`:n%5===0?'Zorlu gün!':'Ocağı aç!';
  $('iNews').textContent=[first&&n>1?menuText(n):'',u?'':'Müşteriler biraz daha sabırsız, biraz daha sık geliyor. Kombo yap, bahşişleri katla!'].filter(Boolean).join(' ');
  L.quest=pickQuest(L);const extra=[L.hard?`🔥 Zorlu gün: müşteriler sabırsız, hedef yüksek. Geçersen +${hardBonus(n)} ₺ ödül!`:'',L.quest?`🎯 Günün görevi: ${L.quest.t} (+${L.quest.r} ₺)`:''].filter(Boolean).join(' ');if(extra)$('iNews').textContent=($('iNews').textContent+' '+extra).trim();
  $('iNew').hidden=!u;if(u){$('iNewIc').innerHTML=unlIcon(n);$('iNewAd').textContent=u.ad;$('iNewLead').textContent=u.lead}
  const SO=[['oto','Kendiliğinden'],['ilkbahar','Bahar'],['yaz','Yaz'],['sonbahar','Güz'],['kis','Kış'],['ramazan','Ramazan']],cs=seaOk(save.sea)?save.sea:'oto';
  $('iSea').innerHTML=SO.map(([k,l])=>{const lock=k==='ramazan'&&save.level<8;return`<button class="seaC${cs===k?' on':''}${lock?' lock':''}" data-s="${k}">${k==='oto'?'':seasonIcon(k)}<span>${l}${lock?' 🔒':''}</span></button>`}).join('');
  $('iSeaNote').textContent=cs==='oto'?`Bu seviyenin mevsimi: ${SEASONS[seasonOf(n)].ad}`:`Mevsimi sen seçtin: ${se.ad}. Henüz açılmamış içecekler menüye gelmez.`;
  $('iGoal').textContent=`Hedef ${L.goal} ₺`;$('iStars').textContent=`Yıldızlar: doğru hazırlık, zamanında ve eksiksiz servis · ${Math.round(L.len)} sn`;
  if(u&&!save.seen[n])openTut(n,'start');else $('intro').hidden=false;
}
$('iSea').addEventListener('click',e=>{const b=e.target.closest('.seaC');if(!b)return;if(b.classList.contains('lock')){toast('Ramazan 8. seviyede açılır');return}Snd.click();save.sea=b.dataset.s;persist();startLevel(L.n)});
$('iNew').onclick=()=>{Snd.click();$('intro').hidden=true;openTut(L.n,'start')};
$('iGo').onclick=()=>{Snd.click();$('intro').hidden=true;beginDay()};
$('iHome').onclick=()=>{Snd.click();goHome()};
const nTables=()=>Math.min(3+save.up.masa,SIZES[save.size].max),nGlass=()=>4+2*save.up.bardak,potMax=()=>save.up.demlik?12:8;
function beginDay(){
  showScreen('game');Snd.music(false);$('wall').innerHTML=wallSvg(L.season,true);$('scene').dataset.floor=save.floor;$('scene').dataset.sea=L.season;
  D={t:0,len:L.len,tables:[],clean:nGlass(),dirty:0,washT:0,washing:false,pot:{serv:potMax(),fresh:1,brew:0},arrT:1,served:0,angry:0,qsum:0,earn:0,spent:0,running:true,pour:null,combo:0,rush:false,rushDone:false,goalHit:[false,false,false],lastSec:99,vips:0,firstHint:L.n===1,arrived:0,left:0,refused:0,spills:0,missing:0,staleN:0,accSum:0,accN:0,nazarUsed:false};chat.t=rnd(5,8);chat.busy=false;
  Object.assign(D,{noGlass:0,potOut:0,full:0,maxCombo:0,cnt:{},falN:0,tipMul:1,questOk:false,ev:{}});
  document.querySelectorAll('#scene .walker,#scene .cat,#scene .seaFx').forEach(e=>e.remove());
  for(let i=0;i<nTables();i++)D.tables.push({i,st:'empty'});
  $('tables').innerHTML=D.tables.map(t=>`<button class="tb empty" id="tb${t.i}" data-i="${t.i}"></button>`).join('');
  D.tables.forEach(renderTable);fitTables();$('hLv').textContent=`${SEASONS[L.season].kisa} ${L.n}`;paused=false;
  setupEvents();catSetup();seaFx(L.season);if(L.quest)setTimeout(()=>{if(D&&D.running)toast('🎯 Günün görevi: '+L.quest.t)},2400);
  Snd.ambient(true);if(L.season==='ramazan')banner('İftar topu atıldı!','Ocak dolup taşacak · bahşiş bereketli');else banner('Ocak açıldı!',`Hedef ${L.goal} ₺`);Snd.fanfare();
}
function pickDrink(){const nw=UNL[L.n]&&UNL[L.n].k,W=MENU[L.season].filter(([d])=>L.drinks.includes(d)).map(([d,w])=>[d,(d===nw?w*2:w)*(D&&D.lastDr===d?.45:1)]);if(DRINK_AT[nw]&&!W.some(x=>x[0]===nw))W.push([nw,.45]);if(!W.length)return'cay';const tot=W.reduce((a,b)=>a+b[1],0);let r=Math.random()*tot;for(const [d,w] of W){if((r-=w)<=0)return d}return'cay'}
function makeOrder(dr){let c;const R=L.season==='ramazan';
  if(dr==='kahve'){const k=pick(KAH);c={dr,ad:'Türk kahvesi',sub:k.sub,sugar:k.s,sw:'#5a3a22',ex:[]};if(Math.random()<.5)c.ex.push('su');if(Math.random()<.4)c.ex.push('lokum')}
  else if(dr==='oralet'){const f=pick(ORA);c={dr,ad:f.ad+' oralet',sub:learning('oralet')?'2 kaşık '+f.ad.toLocaleLowerCase('tr-TR')+' tozu':f.ad.toLocaleLowerCase('tr-TR')+' tozuyla',fl:f,sw:f.c2,ex:[]}}
  else if(dr==='limonata'){const b=1+Math.floor(Math.random()*3),n=Math.random()<.4;c={dr,ad:'Limonata',sub:`${b} buz${n?' · naneli':''}`,buz:b,nane:n,sw:'#f2dc5d',ex:[]}}
  else if(dr==='ayran')c={dr,ad:'Ayran',sub:'köpüklü',sw:'#f7f5ee',ex:[]};
  else if(dr==='gazoz')c={dr,ad:'Gazoz',sub:'buz gibi',sw:'#cfe6b8',ex:[]};
  else if(dr==='sahlep'){const tc=Math.random()<.4?2:1;c={dr,ad:'Sahlep',sub:tc===2?'bol tarçınlı':'az tarçınlı',tarcin:tc,sw:'#efe2c6',ex:[]}}
  else if(dr==='ihlamur')c={dr,ad:'Ihlamur',sub:'taze demlenmiş',sw:'#cdb560',ex:[]};
  else if(dr==='adacayi')c={dr,ad:'Adaçayı',sub:'taze demlenmiş',sw:'#a8b26a',ex:[]};
  else if(dr==='buzcay'){const b=2+Math.floor(Math.random()*2),l=Math.random()<.45;c={dr,ad:'Buzlu çay',sub:`${b} buz${l?' · limonlu':''}`,buz:b,limon:l,sw:'#b8662a',ex:[]}}
  else if(dr==='boza'){const tc=Math.random()<.4?2:1;c={dr,ad:'Boza',sub:tc===2?'bol tarçınlı':'az tarçınlı',tarcin:tc,sw:'#d9b46a',ex:Math.random()<.55?['leblebi']:[]}}
  else{const o=pick(ORD);c={dr:'cay',ad:o.ad,sub:'çay',d:o.d,sw:rgb(teaRGB(o.d/FILL)),ex:[]}}
  if(!R&&['cay','oralet','ayran','sahlep'].includes(c.dr)){if(L.simit&&Math.random()<.3)c.ex.push('simit');if(save.up.pogaca&&Math.random()<.2)c.ex.push('pogaca')}
  if(R&&(c.dr==='cay'||c.dr==='kahve')&&Math.random()<.35)c.ex.push('gullac');
  return c}
function person(seated,solo,tavla){const p=pick(PEOPLE.filter(q=>!seated.has(q[0])))||pick(PEOPLE);seated.add(p[0]);
  const c=makeOrder(tavla?'cay':pickDrink());D.lastDr=c.dr;c.vip=solo&&L.vip&&D.vips<2&&Math.random()<.12;if(c.vip)D.vips++;
  c.name=c.vip?(p[1]==='topuz'?p[0].replace(/ (Teyze|Hanım|Hoca)$/,'')+' Hanım':p[0].replace(/ (Abi|Teyze|Hanım)$/,'')+' Bey'):p[0];
  c.look={hair:p[1],must:p[2],skin:pick(SKIN),shirt:c.vip?'#1d1d24':pick(SHIRT)};if(!c.vip)Object.assign(c.look,dressFor(L.season,p[1]));return c}
const SCARF=['#c8243b','#2f6db5','#3f7a2d','#d06b2f','#7a3f8f','#c9a227'],COAT=['#4a3b30','#2e3a52','#5a2f2a','#3d4a3a','#6b5a48'];
function dressFor(sea,hair){const r=Math.random(),o={scarf:pick(SCARF),coat:pick(COAT)};
  if(sea==='kis')o.acc=r<.55?(hair==='kasket'?'mont':'bere'):r<.85?'mont':'atki';
  else if(sea==='sonbahar')o.acc=r<.45?'atki':r<.7?'mont':'';
  else if(sea==='yaz')o.acc=r<.45?'gozluk':r<.8&&hair!=='topuz'?'hasir':r<.8?'gozluk':'';
  else if(sea==='ilkbahar')o.acc=r<.3?'cicek':'';
  return o}
function spawn(opt){
  const free=D.tables.filter(t=>t.st==='empty');if(!free.length){D.full++;return 1}
  const t=pick(free),seated=new Set();D.tables.forEach(x=>(x.party||[]).forEach(c=>seated.add(c.name)));
  let k=1,tavla=false;const grpNow=D.tables.filter(x=>x.party&&x.party.length>1&&x.st!=='empty').length>=(save.up.garson>=2?2:1),waiting=D.tables.filter(x=>x.st==='wait').length;
  if(L.groups&&!grpNow&&waiting<2&&!D.rush&&D.t-(D.lastGrp||-99)>18&&Math.random()<Math.min(.26,.14+(L.n-12)*.02)){k=L.g3&&Math.random()<.45?3:2;if(L.g3&&save.deco.tavla&&Math.random()<.4){tavla=true;k=2}D.lastGrp=D.t}
  if(opt&&opt.tour){k=Math.random()<.35?3:2;tavla=false}
  t.party=[];for(let i=0;i<k;i++)t.party.push(person(seated,k===1,tavla));
  if(opt&&opt.tour){const ns=['Anna','Hans','Yuki','Marco','Sofia','Liam','Emma'].sort(()=>Math.random()-.5);t.party.forEach((c,i)=>{c.tourist=true;c.vip=false;c.name='Turist '+ns[i];c.look.acc='turist';c.look.shirt=pick(['#f2c419','#2fa7a0','#e86aa0','#ffffff'])})}
  t.c=t.party[0];t.tavla=tavla;t.fal=false;t.vessels=0;t.gars=null;t.waitT=0;
  t.patMax=L.pat*perks().pat*(t.c.vip?.7:1)*(1+.4*(k-1))*rnd(.85,1.15);t.pat=t.patMax;t.mad=false;t.refused=false;t.st='wait';t.given=[];renderTable(t);Snd.door();D.arrived+=k;if(Math.random()<.45)quick(t,pick(HELLO));
  if(D.firstHint){D.firstHint=false;toast('Masaya dokun, çayı sen dök!')}
  if(opt&&opt.tour){banner('Turist kafilesi!','Türk çayına bayılırlar · bahşiş +%50');Snd.fanfare()}
  else if(t.c.vip)toast(`VIP geldi: ${t.c.name}! İki kat öder, çabuk ol.`);
  else if(k>1)toast(tavla?'Tavla grubu geldi: iki çay, bir de zar sesi!':`${k} kişilik masa geldi! Her birine ayrı servis`);
  return k;
}
function renderTable(t){
  const el=$('tb'+t.i);el.className='tb '+t.st;
  if(t.st==='empty'){t.party=null;el.innerHTML=tableSvg(t);el.setAttribute('aria-label','Boş masa');return}
  const c=t.c,ps=t.party||[c],grp=ps.length>1;
  if(t.st==='wait'){let inner;
    if(grp)inner=`<small class="grp">${t.tavla?'Tavla grubu':ps.length+' kişilik masa'}</small>`+ps.map(q=>`<span class="po${q.done?' ok':''}${q===c?' cur':''}"><i class="sw" style="background:${q.sw}"></i>${q.done?(q.refused?'✗ ':'✓ '):''}${q.dr==='cay'?q.ad+' çay':q.ad}${['limonata','kahve','sahlep'].includes(q.dr)?` <em>${q.sub}</em>`:''}${q.ex.map(e=>`<span class="chip">+ ${EXTRA[e].ad}</span>`).join('')}</span>`).join('');
    else inner=`${c.vip?'<span class="vipTag">VIP</span>':''}<b><i class="sw" style="background:${c.sw}"></i>${c.ad}</b><small>${c.sub}</small>${c.ex.length?`<span class="exs">${c.ex.map(e=>`<span class="chip">${exIcon(e)}+ ${EXTRA[e].ad}</span>`).join('')}</span>`:''}`;
    if(t.gars)inner+=`<span class="gars">${t.gars.ad} bakıyor <i style="width:${Math.round(Math.min(1,t.gars.t/t.gars.need)*100)}%"></i></span>`;
    el.innerHTML=`<span class="bub${c.vip?' vip':''}${t.mad?' low':''}${grp?' grpb':''}${t.gars?' gwork':''}" id="bb${t.i}">${inner}<span class="bar"><i id="pb${t.i}"></i></span></span>${tableSvg(t)}`;
    el.setAttribute('aria-label',grp?`${ps.length} kişilik masa, sıradaki ${c.name}: ${c.ad}`:`${c.name}: ${c.ad} ${c.sub}${c.ex.length?' ve '+c.ex.map(e=>EXTRA[e].ad).join(', '):''} istiyor`)}
  if(t.st==='drink'){el.innerHTML=`<span class="bub done"><b>${t.q>=.7?'Keyifle içiyor':t.q>=MEH?'İdare ediyor':'Söylene söylene içiyor'}${grp?'lar':''}</b><small>${grp?(t.tavla?'Tavla oynuyorlar':ps.length+' kişi'):c.name}</small></span>${tableSvg(t)}`;el.setAttribute('aria-label','Müşteriler içiyor')}
  if(t.st==='dirty'){const many=(t.vessels||1)>1;el.innerHTML=`<span class="bub done${t.fal?' fal':''}"><b>${t.fal?'Fincanı kapattı':t.refused?'Kızıp gitti':c.dr==='kahve'?'Boş fincan':many?'Boş bardaklar':'Boş bardak'}</b><small>${t.fal?'Dokun, falına bak! +8 ₺':save.up.cirak?'Çırak topluyor…':'Dokun, topla'}</small>${t.fal?'<span class="falbar"><i></i></span>':''}</span>${tableSvg(t)}`;el.setAttribute('aria-label',t.fal?'Kahve falına bak':'Boş bardakları topla')}
}
let toastT=0;function toast(s){const t=$('toast');t.textContent=s;t.classList.add('on');toastT=2.2}
function banner(b,s){const el=$('banner');$('bnBig').textContent=b;$('bnSmall').textContent=s||'';$('bnSmall').hidden=!s;el.classList.remove('go');void el.offsetWidth;el.classList.add('go')}
function popMoney(t,s,neg){const el=$('tb'+t.i);const m=document.createElement('span');m.className='money'+(neg?' neg':'');m.textContent=s;el.appendChild(m);setTimeout(()=>m.remove(),1300)}

$('tables').addEventListener('click',e=>{
  const b=e.target.closest('.tb');if(!b||!D||D.pour||paused)return;const t=D.tables[+b.dataset.i];
  if(t.st==='wait'){const p=D.pot;if(t.gars)return toast(`${t.gars.ad} bu masaya bakıyor`);
    if(t.c.dr==='cay'){if(p.brew>0)return toast('Çay demleniyor, biraz sabır');if(p.serv<=0){D.potOut++;toast('Demlik boş! Tezgâhtan yeniden demle');$('stPot').classList.add('bad');return}}
    if(D.clean<=0){D.noGlass++;return toast('Temiz bardak kalmadı, bulaşığa bak')}
    const un=unlOfDrink(t.c.dr);if(un&&!save.seen[un]){paused=true;midT=t;openTut(un,'mid');return}
    Snd.click();openPour(t)}
  else if(t.st==='dirty'){if(t.fal)openFal(t);else collect(t)}
});
function collect(t){if(t.fal)fortune(t);D.dirty+=t.vessels||1;t.st='empty';t.c=null;t.party=null;t.gars=null;t.given=[];t.fal=false;t.tavla=false;renderTable(t);Snd.clink(.1);if(save.up.cirak)D.washing=true}
function fortune(t){D.falN=(D.falN||0)+1;setTimeout(questCheck,50);const bonus=8;save.money+=bonus;D.earn+=bonus;persist();popMoney(t,'+'+bonus+' ₺ fal');Snd.coin()}
const FALS=[{ad:'kuş',d:'<path d="M28 54q11-16 22-2q11-14 22 2q-11-7-22 5q-11-12-22-5z" fill="#2e1a0e"/>',t:['Fincanında bir kuş var: üç vakte kadar güzel bir haber alacaksın.','Kuş uçmuş, kanatları açık: beklediğin haber yolda.']},
 {ad:'yol',d:'<path d="M38 82q-12-18 8-30t6-32" stroke="#2e1a0e" stroke-width="7" fill="none" stroke-linecap="round"/>',t:['Önünde açık bir yol var: kısa bir yolculuk görünüyor.','Yolun açık, kapanan kapılar açılıyor.']},
 {ad:'kalp',d:'<path d="M50 74L32 56a11 11 0 0 1 18-15a11 11 0 0 1 18 15z" fill="#2e1a0e"/>',t:['Bir kalp görüyorum: gönlünde biri var, o da seni düşünüyor.','Kalbin ferah, sevdiklerinden güzel bir sürpriz var.']},
 {ad:'balık',d:'<path d="M28 50q22-20 40 0q-18 20-40 0z M68 50l12-9v18z" fill="#2e1a0e"/>',t:['Balık kısmettir: yakında bereketli bir para görünüyor.','Fincanda balık var, kesene bereket geliyor.']},
 {ad:'yüzük',d:'<circle cx="50" cy="54" r="13" fill="none" stroke="#2e1a0e" stroke-width="5"/><path d="M50 30l7 8-7 4-7-4z" fill="#2e1a0e"/>',t:['Yüzük görüyorum: yakında bir düğün haberi var.','Bir söz, bir nişan… etrafında mutlu bir haber dolaşıyor.']},
 {ad:'ağaç',d:'<rect x="46" y="54" width="8" height="24" rx="3" fill="#2e1a0e"/><circle cx="50" cy="44" r="17" fill="#2e1a0e"/>',t:['Kök salmış bir ağaç var: sağlığın yerinde, huzurun kalıcı.','Ağaç dallanmış: ailene bereket, evine huzur geliyor.']}];
let falT=null,falS=null;
function falCup(open){const g=[];for(let i=0;i<26;i++){const a=i*2.39,r=30+((i*37)%12);g.push(`<circle cx="${50+Math.cos(a)*r}" cy="${50+Math.sin(a)*r}" r="${2+((i*13)%4)}" fill="#3b2314" opacity=".8"/>`)}
  return open?`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fbf7f2"/><circle cx="50" cy="50" r="44" fill="#e8dccb"/><circle cx="50" cy="50" r="41" fill="#d8c3a5"/>${g.join('')}<g class="falSym">${falS.d}</g></svg>`
  :`<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="78" rx="44" ry="12" fill="#fbf7f2"/><ellipse cx="50" cy="78" rx="36" ry="8" fill="#c62d1f" opacity=".25"/><path d="M26 76 L32 34 Q50 26 68 34 L74 76 Q50 84 26 76z" fill="#fbf7f2" stroke="#e0d5c6" stroke-width="2"/><path d="M32 50 Q50 56 68 50" stroke="#c62d1f" stroke-width="3" fill="none"/><path d="M70 44q14 2 10 16t-12 10" stroke="#fbf7f2" stroke-width="6" fill="none"/></svg>`}
function openFal(t){if(paused)return;paused=true;falT=t;falS=pick(FALS);$('fKick').textContent=`${t.c.name} fincanı kapattı`;$('fCup').innerHTML=falCup(false);$('fCup').classList.remove('open');
  $('fTx').textContent='Fincan soğudu. Çevir bakalım neler çıkacak?';$('fBtn').textContent='☕ Fincanı çevir';$('fBtn').dataset.st='0';$('falOv').hidden=false;Snd.saucer()}
$('fBtn').onclick=()=>{if($('fBtn').dataset.st==='0'){Snd.saucer();$('fCup').classList.add('flip');setTimeout(()=>{$('fCup').classList.remove('flip');$('fCup').classList.add('open');$('fCup').innerHTML=falCup(true);$('fTx').innerHTML=`<b>Fincanda bir ${falS.ad} var!</b><br>${pick(falS.t)}`;$('fBtn').textContent='Eline sağlık usta! +8 ₺';$('fBtn').dataset.st='1';Snd.ding()},380);return}
  Snd.click();$('falOv').hidden=true;paused=false;const t=falT;falT=null;if(t&&D&&t.st==='dirty')collect(t)};
$('stPot').onclick=()=>{if(!D||D.pour||paused||D.pot.brew>0)return;D.pot.brew=6;D.pot.serv=0;save.money-=4;D.spent+=4;persist();toast('Demlik ocağa kondu · 4 ₺');Snd.spoon()};
$('stWash').onclick=()=>{if(!D||D.pour||paused)return;if(!D.dirty)return toast('Yıkanacak bardak yok');D.washing=true;Snd.wash()};

/* ---------- servis ekranı ---------- */
const pc=$('pc'),ctx=pc.getContext('2d'),pourEl=$('pour');
function openPour(t){
  const c=t.c;D.clean--;if(c.dr==='cay')D.pot.serv--;
  PR=PROF[VES[c.dr]==='kahve'?'lale':VES[c.dr]];
  const start={cay:'p1',ayran:'p2',gazoz:'p2',sahlep:'p2',boza:'p2'}[c.dr]||'prep';
  D.pour={t,kind:c.dr,phase:start,started:false,toz:{},vol:0,dem:0,flow:0,hold:false,held:false,holdT:0,s1:0,timer:0,next:'',pv:0,rate:L.rate,stale:c.dr==='cay'&&D.pot.fresh<.3?1:0,spillT:-1,stir:0,stirT:0,kick:0,ang:0,sugar:0,kahve:0,heat:0,fl:.55,given:[],buz:0,ice:0,nane:false,limon:false,ihl:0,tarcin:0,foam:0,steep:0};
  const ps=t.party||[c],left=ps.filter(x=>!x.done).length;
  $('pAv').innerHTML=avatar(c.look);$('pName').textContent=c.name+' istiyor'+(ps.length>1?` · masada ${left} kişi bekliyor`:'');
  $('pOrd').textContent=c.dr==='cay'?c.ad+' çay':c.ad;
  $('pEx').textContent=[c.dr==='cay'?'':c.sub+(c.dr==='kahve'&&learning('kahve')?` · ${KAHVE_KASIK} kaşık kahve, ${c.sugar} şeker`:''),c.ex.length?'+ '+c.ex.map(e=>EXTRA[e].ad).join(', '):''].filter(Boolean).join(' · ');
  pmsg('');$('pMsg').classList.remove('warn');
  buildTray();prepHint();$('pour').hidden=false;size();
}
function prepHint(){const p=D.pour;if(!p||p.started)return;const c=p.t.c,m=c.ex.filter(e=>!p.given.includes(e));
  const pre=m.length?`Önce ${m.map(e=>EXTRA[e].ad).join(' ve ')} koy · `:'';
  const H={cay:'Basılı tut, demliği kesik çizgiye dök',oralet:c.fl?`Tepsiden ${TOZ_KASIK} kaşık ${c.fl.ad.toLocaleLowerCase('tr-TR')} tozu koy, sonra basılı tutup suyu dök`:'',kahve:`Tepsiden ${KAHVE_KASIK} kaşık kahve ve ${c.sugar?c.sugar+' şeker':'şekersiz'} koy, sonra basılı tutup pişir`,
    limonata:`Tepsiden ${c.buz} buz${c.nane?' ve nane':''} koy, sonra basılı tutup limonatayı dök. Buz yer kaplar!`,ayran:'Basılı tut, ayranı dolum çizgisine dök, sonra köpürt',gazoz:'Yavaş dök! Hızlı dökersen köpük taşar',sahlep:'Basılı tut, sahlebi dök; sonra üstüne tarçın serp',ihlamur:'Tepsiden ıhlamur koy, sıcak suyu dök, demlenmesini bekle',adacayi:'Tepsiden adaçayı at, sıcak suyu dök, çabuk demlenir',buzcay:`Tepsiden ${c.buz} buz${c.limon?' ve limon':''} koy, sonra demlikten dök`,boza:'Basılı tut, bozayı dök; sonra tarçın serp'};
  hint(pre+H[c.dr])}
function closePour(){$('pour').hidden=true;if(Snd.pour)Snd.pour(0)}
function hint(s){if(s&&D&&D.pour&&!D.demo&&!learning(D.pour.kind))s='';$('pHint').textContent=s||''}
function buildTray(){const p=D.pour,c=p.t.c,items=[],k=p.kind,R=L.season==='ramazan';
  if(k==='kahve'){items.push(['kahve','Kahve',1],['seker','Şeker',1],['|'],['su','Su',0],['lokum','Lokum',0]);if(R)items.push(['gullac','Güllaç',0])}
  else if(k==='limonata')items.push(['buz','Buz',1],['nane','Nane',1]);
  else if(k==='ihlamur')items.push(['ihlamur','Ihlamur',1],['servis','Servis et',2]);
  else if(k==='adacayi')items.push(['adacayi','Adaçayı',1],['servis','Servis et',2]);
  else if(k==='buzcay')items.push(['buz','Buz',1],['limon','Limon',1]);
  else if(k==='boza')items.push(['servis','Servis et',2],['|'],['leblebi','Leblebi',0]);
  else if(k==='gazoz')items.push(['servis','Servis et',2]);
  else{if(k==='oralet')ORA.forEach(f=>items.push(['toz_'+f.k,f.ad,1]));if(k==='sahlep')items.push(['servis','Servis et',2]);
    const ex=[];if(!R&&L.simit&&k!=='gazoz')ex.push(['simit','Simit',0]);if(!R&&save.up.pogaca)ex.push(['pogaca','Poğaça',0]);if(R&&k==='cay')ex.push(['gullac','Güllaç',0]);
    if(ex.length&&items.length)items.push(['|']);items.push(...ex)}
  const want=k2=>c.ex.includes(k2)||learning(c.dr)&&((k2==='buz'&&c.buz)||(k2==='nane'&&c.nane)||(k2==='limon'&&c.limon)||k2==='adacayi'||k2==='ihlamur'||k2==='kahve'||(k2==='toz_'+(c.fl&&c.fl.k)));
  $('tray').innerHTML=items.map(([k2,l,ing])=>k2==='|'?'<span class="trSep"></span>':`<button class="ti${ing===1?' ing':''}${ing===2?' serve':''}${want(k2)&&ing!==2?' want':''}" data-k="${k2}" ${k2==='tarcin'||k2==='servis'?'disabled':''}>${k2==='servis'?'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 21l8 8 15-17" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>':exIcon(k2)}<span>${l}</span><i id="bd_${k2}"></i></button>`).join('');
}
$('tray').addEventListener('click',e=>{if(D&&D.demo&&!DM.synth)return;const b=e.target.closest('.ti');const p=D&&D.pour;if(!b||!p||b.disabled||p.next==='serve'||p.next==='spill')return;const k=b.dataset.k;
  if(k==='servis'){if(p.phase==='top')serveTop();else if(p.phase==='steep')serveSteep();else if(p.kind==='gazoz'&&p.phase==='p2'&&p.held){p.hold=false;p.flow=0;Snd.pour(0);pourEval()}return}
  if(k==='tarcin'){if(p.phase!=='top')return;p.tarcin=(p.tarcin+1)%4;$('bd_tarcin').textContent=p.tarcin||'';Snd.sugar();return}
  if(k==='buz'||k==='nane'||k==='limon'||k==='ihlamur'||k==='adacayi'){if(p.phase!=='prep')return;clearWarn();
    if(k==='buz'){p.buz=(p.buz+1)%5;p.ice=p.buz*.055;$('bd_buz').textContent=p.buz||'';Snd.ice()}
    else if(k==='nane'||k==='limon'){p[k]=!p[k];b.classList.toggle('on',p[k]);Snd.click()}
    else{p.ihl=(p.ihl+1)%4;$('bd_'+k).textContent=p.ihl||'';Snd.spoon();p.spr=p.spr||[];if(!p.ihl)p.spr=[];else p.spr.push({born:performance.now(),dx:(Math.random()-.5)*.5,rot:(Math.random()-.5)*1.2,ph:Math.random()*6})}return}
  if(k.startsWith('toz_')){if(p.phase!=='prep')return;const f=k.slice(4);
    if(tozTot(p)>=4){p.toz={};document.querySelectorAll('[id^="bd_toz_"]').forEach(x=>x.textContent='');warn('Bardağı boşalttın, tozu yeniden koy');Snd.spoon();return}
    p.toz[f]=(p.toz[f]||0)+1;$('bd_'+k).textContent=p.toz[f];Snd.spoon();clearWarn();return}
  if(k==='kahve'||k==='seker'){if(p.phase!=='prep')return;clearWarn();
    if(k==='kahve'){p.kahve=(p.kahve+1)%5;$('bd_kahve').textContent=p.kahve||'';Snd.spoon()}else{p.sugar=(p.sugar+1)%4;$('bd_seker').textContent=p.sugar||'';Snd.sugar()}return}
  const i=p.given.indexOf(k);if(i<0)p.given.push(k);else p.given.splice(i,1);b.classList.toggle('on',i<0);Snd.saucer();clearWarn();prepHint()});
const tozTot=p=>Object.values(p.toz).reduce((a,b)=>a+b,0);
function ocol(p){const ks=Object.keys(p.toz).filter(k=>p.toz[k]);if(!ks.length)return{c1:hx(p.t.c.fl.c1),c2:hx(p.t.c.fl.c2)};let n=0,c1=[0,0,0],c2=[0,0,0];ks.forEach(k=>{const f=ORA.find(x=>x.k===k),w=p.toz[k];n+=w;hx(f.c1).forEach((v,i)=>c1[i]+=v*w);hx(f.c2).forEach((v,i)=>c2[i]+=v*w)});return{c1:c1.map(v=>Math.round(v/n)),c2:c2.map(v=>Math.round(v/n))}}
function warn(msg,k){pmsg(msg,'Siparişi tamamla, sonra hazırla');$('pMsg').classList.add('warn');Snd.warn();buzz(40);if(k){const b=document.querySelector(`#tray .ti[data-k="${k}"]`);if(b){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}}}
function clearWarn(){if($('pMsg').classList.contains('warn')){pmsg('');$('pMsg').classList.remove('warn')}}
function needFirst(p){const m=p.t.c.ex.filter(e=>!p.given.includes(e));if(m.length){warn(`Önce ${ACC[m[0]]} eklemelisin!`,m[0]);return true}return false}
const pts=e=>Math.round(50*Math.max(0,1-Math.abs(e)/.075));
function verdict(e,kind){const a=Math.abs(e);if(a<.012)return'Tam ayar!';if(a<.03)return'Güzel';if(a<.055)return'İdare eder';return kind==='dem'?(e<0?'Çok açık':'Zehir gibi'):(e<0?'Yarım bardak':'Ağzına kadar')}
function pmsg(b,s){$('pBig').textContent=b;$('pSmall').textContent=s||''}
const fillPts=(e,max)=>Math.round(max*Math.max(0,1-Math.abs(e)/.075));
function pourEval(){
  const p=D.pour,c=p.t.c,lvl=levelOf(p.vol+(p.ice||0)),e=lvl-fT();
  if(p.kind==='cay'&&p.phase==='p1'){const e1=lvl-levelOf(c.d);p.s1=pts(e1);pmsg(verdict(e1,'dem'));p.phase='gap';p.timer=.5;p.next='p2'}
  else if(p.kind==='cay'){const q=(p.s1+pts(e))/100;p.q=q;pmsg(q>=.94?'Tavşan kanı!':q>=.7?'Eline sağlık':q>=.4?'İçilir':'Bunu mu içeceğim?',p.stale?'Demlik bayat, bahşiş yarıya düşer':'');finishPrep(.9)}
  else if(p.kind==='oralet'){p.s1=pts(e);pmsg(verdict(e,'fill'),'Şimdi karıştır!');p.phase='stir';p.stirT=4.5;if(!D.demo)$('pHint').textContent='Hızlı hızlı dokun · karıştır! 0/8'}
  else if(p.kind==='ayran'){p.s1=pts(e);pmsg(verdict(e,'fill'),'Şimdi köpürt!');p.phase='stir';p.stirT=4.5;if(!D.demo)$('pHint').textContent='Hızlı hızlı dokun · köpürt! 0/8'}
  else if(ICE(p.kind)){const g=p.kind==='buzcay'?'limon':'nane',f=fillPts(e,70),bp=p.buz===c.buz?20:Math.abs(p.buz-c.buz)===1?10:0,np=(!!p[g]===!!c[g])?10:0;p.q=(f+bp+np)/100;
    const n=[];if(p.buz!==c.buz)n.push(`${c.buz} buz istemişti`);if(!!p[g]!==!!c[g])n.push(c[g]?(g==='nane'?'naneyi unuttun':'limonu unuttun'):(g==='nane'?'nane istememişti':'limon istememişti'));pmsg(p.q>=.9?'Buz gibi, mis gibi!':verdict(e,'fill'),n.join(' · '));finishPrep(1)}
  else if(p.kind==='gazoz'){p.q=fillPts(e,100)/100;pmsg(p.q>=.9?'Köpüğü tam kıvamında!':verdict(e,'fill'));finishPrep(.9)}
  else if(TOPK(p.kind)){p.s1=fillPts(e,70);pmsg('');p.phase='top';p.cin=[];p.cinA=0;p.sh=false;p.relT=0;p.shakeX=cx;hint(`Fincanın üstünde basılı tut, tarçın serp. Gösterge yeşile gelince bırak`);document.querySelectorAll('#tray [data-k="servis"]').forEach(b=>b.disabled=false)}
  else if(STEEPK(p.kind)){p.s1=fillPts(e,50);pmsg('');p.phase='steep';p.steep=0;hint('Gösterge yeşile gelince ekrana dokun ya da Servis et');const b=document.querySelector('#tray [data-k="servis"]');if(b)b.disabled=false}
  else{const e2=p.fl-KOP,a=Math.abs(e2),f=Math.round(60*Math.max(0,1-a/.08)),okS=p.sugar===c.sugar,kp=p.kahve===KAHVE_KASIK?20:Math.abs(p.kahve-KAHVE_KASIK)===1?8:0;p.q=(f+(okS?20:0)+kp)/100;
    const notes=[];if(!okS)notes.push(`şeker tutmadı, ${c.sub} istemişti`);if(p.kahve===0)notes.push('kahve koymadın, sıcak su oldu');else if(p.kahve<KAHVE_KASIK)notes.push('kahve az, su gibi');else if(p.kahve>KAHVE_KASIK)notes.push('kahve fazla, çamur gibi');
    pmsg(a<.015?'Köpük tam kıvamında!':a<.04?'Köpüklü, güzel':e2<0?'Köpüğü az kaldı':'Az kalsın taşıyordu',notes.length?notes.join(' · '):'Şekeri de kahveyi de tutturdun');finishPrep(1.3)}
}
const CIN_T=c=>c.tarcin===2?.68:.34,CIN_W=.09;
function serveTop(){const p=D.pour,c=p.t.c;if(p.phase!=='top')return;p.sh=false;const T=CIN_T(c),d=Math.abs(p.cinA-T),tp=d<=CIN_W?30:Math.round(30*Math.max(0,1-(d-CIN_W)/.2));p.q=(p.s1+tp)/100;
  pmsg(!p.cinA?`Tarçınsız ${DNAME[p.kind]} olur mu?`:d<=CIN_W?'Tarçını tam kıvamında serptin!':p.cinA<T?'Tarçın az kaldı':'Tarçın fazla kaçtı',`${c.tarcin===2?'Bol':'Az'} tarçın istemişti`);finishPrep(.9)}
function sprinkle(x,n){const p=D.pour;const lvl=levelOf(p.vol),r=gx(lvl)*.8;x=Math.max(cx-r,Math.min(cx+r,x==null?cx:x));p.shakeX=x;
  const now=performance.now(),y=yOf(lvl);for(let i=0;i<n;i++){const tx=Math.max(cx-r,Math.min(cx+r,x+(Math.random()-.5)*r*.7));p.cin.push({x0:x+(Math.random()-.5)*8,tx,ty:y+(Math.random()-.5)*5,born:now+i*10,d:200+Math.random()*120,s:1+Math.random()*1.1})}if(p.cin.length>500)p.cin.splice(0,p.cin.length-500)}
function serveSteep(){const p=D.pour;if(p.phase!=='steep')return;const s=p.steep,sp=Math.round(50*Math.max(0,1-Math.abs(s-.68)/.3)),fac=p.ihl<=2?1:.85;p.q=(p.s1+sp)/100*fac;pmsg(sp>=40?'Tam demini almış!':s<.68?'Açık kaldı, demlenmemiş':'Fazla bekledi, acılaştı',p.ihl>2?'Ihlamur fazla, çok koyu':'');finishPrep(.9)}
function finishPrep(t){const p=D.pour;p.phase='gap';p.timer=t;p.next='serve';hint('');document.querySelectorAll('#tray .ti').forEach(b=>b.disabled=true)}
function stirDone(){const p=D.pour,s=Math.min(50,Math.round(p.stir/8*50));
  if(p.kind==='ayran'){p.q=(p.s1+s)/100;pmsg(p.stir>=8?'Köpük köpük!':p.stir>=5?'Biraz köpürdü':'Köpüksüz ayran');finishPrep(1);return}
  const f=p.t.c.fl,right=p.toz[f.k]||0,wrong=tozTot(p)-right;
  let fac=1,note='';if(wrong>0){fac=.3;note=`Ben ${f.sub} istemiştim!`}else if(right<TOZ_KASIK){fac=.8;note='Toz az, biraz su gibi'}else if(right>TOZ_KASIK){fac=.8;note='Toz fazla, çok koyu'}
  p.q=(p.s1+s)/100*fac;pmsg(p.stir>=8?'Tıkır tıkır karıştı!':p.stir>=5?'Biraz topak kaldı':'Dibi toz dolu',note);finishPrep(1.1)}
function liqCol(p){switch(p.kind){case'buzcay':return[184,96,38];case'boza':return[214,178,108];case'adacayi':return mix([226,232,200],[150,150,70],Math.min(1,p.steep||0));case'limonata':return[242,220,95];case'ayran':return[248,246,240];case'gazoz':return[226,236,206];case'sahlep':return[238,224,196];case'ihlamur':return mix([232,234,206],[184,140,52],Math.min(1,p.steep||0))}return[200,200,200]}
function colorOf(p){return p.kind==='cay'?teaRGB(p.dem/p.vol,p.stale):p.kind==='oralet'?(p.oc||ocol(p)).c2:p.kind==='kahve'?hx('#4a2c18'):liqCol(p)}
function nextPerson(t){const nx=(t.party||[]).find(x=>!x.done);if(nx){t.c=nx;renderTable(t);return true}return false}
function finishTable(t){const ps=t.party,ok=ps.filter(x=>!x.refused);t.vessels=ps.filter(x=>x.done).length;
  if(!ok.length){t.refused=true;t.st='dirty';t.dirtyT=0;renderTable(t);return}
  t.st='drink';t.drinkT=t.tavla?11:8;t.q=ok.reduce((a,x)=>a+x.q,0)/ok.length;t.given=ok.length===1?ok[0].given:[];renderTable(t)}
function pourAdvance(){
  const p=D.pour;
  if(p.next==='p2'){Object.assign(p,{phase:'p2',held:false,hold:false,flow:0});pmsg('');hint('Şimdi su · basılı tut, dolum çizgisine dök');if(p.down){p.hold=true;p.held=true;p.holdT=0;hint('')}return}
  if(D.demo){closePour();D.pour=null;demoDone(p);return}
  const t=p.t,c=t.c;closePour();D.pour=null;
  if(p.next==='spill'){D.dirty++;D.spills++;const cost=waste(p);toast((p.kind==='kahve'?`${c.name}: "Ocağı da yaktın usta!"`:`${c.name}: "Hadi be usta, bir daha!"`)+(cost?` · −${cost} ₺`:''));return}
  if(p.q<REFUSE){const cost=waste(p);D.angry++;D.refused++;D.accSum+=p.q;D.accN++;D.combo=0;Snd.angry();buzz(150);quick(t,'Bu ne usta?! Parasını da vermem!',true);c.done=true;c.refused=true;if(cost)popMoney(t,'−'+cost+' ₺',true);
    if(!nextPerson(t))finishTable(t);return}
  if(p.q>=.6){const k=p.kind;save.made[k]=(save.made[k]||0)+1;persist();if(save.made[k]===LEARN_N)setTimeout(()=>toast(`${DNAME[k][0].toLocaleUpperCase('tr-TR')+DNAME[k].slice(1)} yapmayı öğrendin usta! Artık ipucu yok`),900)}
  c.done=true;c.q=p.q;c.stale=p.stale;c.given=p.given.slice();c.col=colorOf(p);c.patLeft=Math.max(0,t.pat/t.patMax);
  Snd.saucer();if(p.q>=.7&&Math.random()<.5)setTimeout(()=>quick(t,pick(THANKS)),600);
  if(nextPerson(t)){t.pat=Math.min(t.patMax,t.pat+t.patMax*.2);return}
  finishTable(t);
}
function waste(p){const cost=COST[p.kind]+p.given.reduce((a,k)=>a+XCOST[k],0);if(save.deco.nazar&&!D.nazarUsed){D.nazarUsed=true;setTimeout(()=>toast('Nazar boncuğu korudu, zarar yok!'),900);return 0}save.money-=cost;D.spent+=cost;persist();return cost}
function spillNow(msg){const p=D.pour;p.flow=0;p.hold=false;p.heat=0;p.spillT=0;pmsg(msg[0],msg[1]);p.phase='gap';p.timer=1.2;p.next='spill';hint('');Snd.pour(0);Snd.spill();buzz(120);D.combo=0}
function pourTick(dt){
  const p=D.pour;
  if(p.phase==='p1'||p.phase==='p2'){
    const slow={sahlep:.7,boza:.55}[p.kind]||1,mx=(p.phase==='p1'?.26:.34)*p.rate*(save.up.bakir?.8:1)*slow;
    if(p.hold){p.holdT+=dt;p.flow=mx*Math.min(1,p.holdT/.35)}else p.flow*=Math.exp(-dt/.08);
    const add=p.flow*dt;p.vol+=add;if(p.phase==='p1')p.dem+=add;
    if(p.kind==='gazoz'){p.foam+=p.flow*1.2*dt;p.foam*=Math.exp(-dt/.55)}
    Snd.pour(p.flow/mx,p.phase==='p2',levelOf(p.vol+(p.ice||0)));
    if(p.vol+(p.ice||0)+p.foam*.6>1)spillNow([p.kind==='gazoz'?'Köpük taştı!':'Taştı!','Bardak bulaşığa gitti']);
    if(p.kind==='gazoz'){if(p.hold)p.idle=0;else if(p.held)p.idle=(p.idle||0)+dt}
    if(D.pour&&p.phase!=='gap'&&p.held&&!p.hold&&p.flow<mx*.01&&(p.kind!=='gazoz'||(p.foam<.02&&p.idle>1.8))){p.flow=0;Snd.pour(0);pourEval()}
  }else if(p.phase==='stir'){p.stirT-=dt;if(p.stir>=8||p.stirT<=0)stirDone()}
  else if(p.phase==='top'){if(p.sh){p.cinA=Math.min(1,p.cinA+dt*.4);p.kick=Math.max(p.kick,.8);p.spT=(p.spT||0)-dt;if(p.spT<=0){p.spT=.05;sprinkle(p.px,3)}if(Math.random()<dt*7)Snd.sugar();if(p.cinA>=1){p.sh=false;p.relT=performance.now()}}
    else if(p.relT&&performance.now()-p.relT>650)serveTop()}
  else if(p.phase==='steep'){p.steep+=dt/STEEP_S[p.kind]*Math.min(1.15,p.rate);
    if(!p.zIn&&p.steep>=.38){p.zIn=1;Snd.ding();buzz(30);const b=document.querySelector('#tray [data-k="servis"]');if(b)b.classList.add('want')}
    if(p.zIn===1&&p.steep>.98){p.zIn=2;const b=document.querySelector('#tray [data-k="servis"]');if(b)b.classList.remove('want')}
    if(p.steep>1.25)serveSteep()}
  else if(p.phase==='cook'){
    const mx=.5*p.rate*(save.up.bakir?.85:1)*(save.up.cezve?.8:1);
    if(p.hold)p.heat=Math.min(1,p.heat+dt*1.4);else p.heat*=Math.exp(-dt/.3);
    p.fl+=p.heat*p.heat*mx*dt;
    if(Math.random()<p.heat*dt*16)Snd.bubble();
    if(p.fl>1){p.fl=1;spillNow(['Köpük taştı!','Fincan bulaşığa gitti'])}
    else if(p.held&&!p.hold&&p.heat<.04){p.heat=0;pourEval()}
  }else if(p.phase==='gap'){p.flow*=Math.exp(-dt/.08);p.heat*=Math.exp(-dt/.2);p.foam*=Math.exp(-dt/.5);Snd.pour(0);p.timer-=dt;if(p.spillT>=0)p.spillT+=dt;if(p.timer<=0)pourAdvance()}
  if(D.pour){p.kick*=Math.exp(-dt/.25);p.ang+=dt*(1.5+p.kick*14);p.pv+=(((p.hold||p.flow>.002)?1:0)-p.pv)*Math.min(1,dt*8);drawPour(performance.now())}
}
function pressPour(){const p=D&&D.pour;if(!p||(paused&&!D.demo))return;
  if(p.phase==='stir'){p.stir++;p.kick=1;Snd.stir();if(!D.demo)$('pHint').textContent=(p.kind==='ayran'?'Köpürt! ':'Karıştır! ')+Math.min(p.stir,8)+'/8';return}
  if(p.phase==='steep'){serveSteep();return}
  if(p.phase==='top'){if(p.relT)return;p.sh=true;p.kick=1;return}
  if(p.phase==='gap')return;
  if(!p.started){
    if(needFirst(p))return;
    if(p.phase==='prep'){
      if(p.kind==='kahve'){if(!p.kahve){warn('Önce kahveyi koymalısın!','kahve');return}p.phase='cook'}
      else if(p.kind==='oralet'){if(!tozTot(p)){warn('Önce oralet tozunu koymalısın!','toz_'+p.t.c.fl.k);return}p.oc=ocol(p);p.phase='p2'}
      else if(ICE(p.kind)){if(!p.buz){warn('Önce buzu koymalısın!','buz');return}p.phase='p2'}
      else if(STEEPK(p.kind)){if(!p.ihl){warn(p.kind==='adacayi'?'Önce adaçayını koymalısın!':'Önce ıhlamuru koymalısın!',p.kind);return}p.phase='p2'}
      document.querySelectorAll('#tray .ti.ing').forEach(b=>{if(b.dataset.k!=='tarcin')b.disabled=true})}
    p.started=true;clearWarn();if(p.kind==='gazoz'){Snd.pop();setTimeout(()=>Snd.fizz(),350)}}
  if(p.kind==='gazoz'&&p.phase==='p2'&&p.held){p.hold=true;p.holdT=0;p.idle=0;return}
  if((p.phase==='p1'||p.phase==='p2'||p.phase==='cook')&&!p.held){if(p.kind==='gazoz'){const b=document.querySelector('#tray [data-k="servis"]');if(b)b.disabled=false}p.hold=true;p.held=true;p.holdT=0;hint(p.phase==='cook'?'Köpük çizgiye gelince bırak!':p.kind==='gazoz'?'Yavaş yavaş, köpüğe dikkat!':'')}}
pourEl.addEventListener('pointerdown',e=>{if(e.target.closest('button')||(D&&D.demo))return;e.preventDefault();if(D&&D.pour){D.pour.down=true;D.pour.px=e.clientX}pressPour()});
const rel=()=>{if(D&&D.pour&&!D.demo){if(D.pour.phase==='top'&&D.pour.sh){D.pour.sh=false;D.pour.relT=performance.now()}D.pour.hold=false;D.pour.down=false}};
addEventListener('pointerup',rel);addEventListener('pointercancel',rel);
pourEl.addEventListener('contextmenu',e=>e.preventDefault());
pourEl.addEventListener('pointermove',e=>{if(D&&D.pour&&!D.demo)D.pour.px=e.clientX});
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&D&&D.pour&&!D.demo){e.preventDefault();pressPour()}if(e.code==='Escape'&&D&&D.running)paused?resume():pauseGame()});
addEventListener('keyup',e=>{if(e.code==='Space')rel()});

let W=0,H=0,gh=0,gw=0,cx=0,by=0;
function size(){if(pourEl.hidden)return;const d=window.devicePixelRatio||1;W=pourEl.clientWidth;H=pourEl.clientHeight;pc.width=W*d;pc.height=H*d;ctx.setTransform(d,0,0,d,0,0);gh=Math.min(H*.4,W*.68,320);gw=gh*.45;cx=W*.56;by=H*.66}
const ro=new ResizeObserver(size);ro.observe(pourEl);
const yOf=t=>by-t*gh,gx=t=>rad(t)*gw;
function glassPath(inset){ctx.beginPath();for(let i=0;i<=40;i++){const t=i/40;ctx.lineTo(cx-gx(t)+inset,yOf(t))}for(let i=40;i>=0;i--){const t=i/40;ctx.lineTo(cx+gx(t)-inset,yOf(t))}ctx.closePath()}
function drawPot(px,py,R,ang,kind){
  ctx.save();ctx.translate(px,py);ctx.rotate(ang);
  const g=ctx.createLinearGradient(-R,0,R,0);
  const C={demlik:['#8e1a10','#e0452c','#7a160d','#3b0c06'],celik:['#8a949c','#eef2f5','#6f7880','#5d666d'],bakir:['#8a4a1c','#f2a86b','#7a3a12','#4a230c']}[kind];
  g.addColorStop(0,C[0]);g.addColorStop(.45,C[1]);g.addColorStop(1,C[2]);
  ctx.lineCap='round';ctx.strokeStyle=C[3];ctx.lineWidth=R*.16;
  ctx.beginPath();ctx.arc(-R*1.02,-R*.05,R*.5,Math.PI*.55,Math.PI*1.45);ctx.stroke();
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(R*.7,-R*.05);ctx.quadraticCurveTo(R*1.25,-R*.2,R*1.62,-R*.62);ctx.lineTo(R*1.66,-R*.48);ctx.quadraticCurveTo(R*1.25,R*.1,R*.75,R*.35);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.ellipse(0,0,R*1.05,R*.9,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,R*.82,R*.8,R*.12,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-R*.82,R*.58,R*.16,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=C[3];ctx.beginPath();ctx.arc(0,-R*1.02,R*.14,0,Math.PI*2);ctx.fill();
  if(kind==='demlik'){ctx.fillStyle='rgba(255,250,240,.9)';[[-.4,-.15],[.35,.1],[-.05,.38],[.1,-.4]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x*R,y*R,R*.07,0,Math.PI*2);ctx.fill()})}
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(-R*.45,-R*.3,R*.12,R*.3,.4,0,Math.PI*2);ctx.fill();
  ctx.restore();const lx=R*1.64,ly=-R*.56;return[px+Math.cos(ang)*lx-Math.sin(ang)*ly,py+Math.sin(ang)*lx+Math.cos(ang)*ly];
}
function drawJug(px,py,R,pv,kind){
  const S={surahi:{bw:1.5,bh:1.15,nl:.55,nw:.42,glass:'rgba(220,240,255,.28)',liq:'rgba(242,220,95,.9)',edge:'rgba(255,255,255,.8)',cap:null},
    ayran:{bw:1.5,bh:.95,nl:.6,nw:.36,glass:'#f4f3ee',liq:null,edge:'#d9d6cc',cap:'#2f6db5',band:'#2f6db5'},
    gazoz:{bw:1.45,bh:.9,nl:.75,nw:.32,glass:'rgba(70,150,80,.85)',liq:null,edge:'rgba(200,255,200,.6)',cap:'#d2351d',band:'#ffd24a'}}[kind];
  const ang=-1.05+pv*1.05;ctx.save();ctx.translate(px,py);ctx.rotate(ang);
  const L0=-R*S.bw*.7,R0=R*S.bw*.35,H=R*S.bh,nw=R*S.nw,nl=R*S.nl*1.6;
  ctx.beginPath();ctx.moveTo(L0,-H/2);ctx.lineTo(R0,-H/2);ctx.quadraticCurveTo(R0+nl*.35,-nw*.6,R0+nl*.5,-nw/2);ctx.lineTo(R0+nl,-nw/2);ctx.lineTo(R0+nl,nw/2);ctx.lineTo(R0+nl*.5,nw/2);ctx.quadraticCurveTo(R0+nl*.35,nw*.6,R0,H/2);ctx.lineTo(L0,H/2);ctx.quadraticCurveTo(L0-R*.2,0,L0,-H/2);ctx.closePath();
  ctx.fillStyle=S.glass;ctx.fill();if(S.liq){ctx.save();ctx.clip();ctx.fillStyle=S.liq;ctx.fillRect(L0-R,-H,R*6,H*2);ctx.restore()}
  ctx.strokeStyle=S.edge;ctx.lineWidth=2;ctx.stroke();
  if(S.band){ctx.fillStyle=S.band;ctx.fillRect(L0+R*.15,-H/2+2,R*.55,H-4)}
  if(S.cap){ctx.fillStyle=S.cap;ctx.fillRect(R0+nl-3,-nw/2-1,5,nw+2)}
  if(kind==='surahi'){ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=R*.12;ctx.beginPath();ctx.arc(L0-R*.05,0,H*.32,Math.PI*.5,Math.PI*1.5);ctx.stroke()}
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(L0+R*.8,-H/2+4,R*.12,H-8);
  ctx.restore();const lx=R0+nl,ly=0;return[px+Math.cos(ang)*lx-Math.sin(ang)*ly,py+Math.sin(ang)*lx+Math.cos(ang)*ly]}
function drawLinden(x,y,R,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);
  ctx.fillStyle='#dfe4a2';ctx.beginPath();ctx.ellipse(R*.2,-R*.9,R*.28,R*.95,.25,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#8fbf55';ctx.beginPath();ctx.moveTo(0,R*.75);ctx.bezierCurveTo(-R*1.25,R*.05,-R*.9,-R*.85,-R*.05,-R*.45);ctx.bezierCurveTo(R*.9,-R*.85,R*1.25,R*.05,0,R*.75);ctx.fill();
  ctx.strokeStyle='#6c9a3a';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,R*.7);ctx.lineTo(0,-R*.35);ctx.moveTo(0,R*.15);ctx.lineTo(-R*.35,-R*.15);ctx.moveTo(0,R*.15);ctx.lineTo(R*.35,-R*.15);ctx.stroke();
  [[R*.35,-R*1.55],[R*.05,-R*1.7],[R*.55,-R*1.35]].forEach(([a,b])=>{ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(a,b,R*.2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f0c43a';ctx.beginPath();ctx.arc(a,b,R*.08,0,Math.PI*2);ctx.fill()});
  ctx.restore()}
function drawSage(x,y,R,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.strokeStyle='#6b7a4a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,R*.9);ctx.lineTo(0,-R*.6);ctx.stroke();
  [[-.55,-.3,'#9aab78'],[.55,-.3,'#8a9c66'],[0,-.9,'#a8b886']].forEach(([a,b2,c])=>{ctx.save();ctx.translate(R*a*.6,R*b2);ctx.rotate(a*.9);ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,0,R*.28,R*.75,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,R*.6);ctx.lineTo(0,-R*.6);ctx.stroke();ctx.restore()});ctx.restore()}
function label(t,txt,col,dash){const y=yOf(t),x0=cx-gx(t)-6,x1=cx+gx(t)+6;ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.setLineDash(dash?[7,5]:[2,4]);ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();ctx.restore();ctx.fillStyle=col;ctx.font='700 13px "Baloo 2",system-ui';ctx.textBaseline='middle';ctx.fillText(txt,x1+6,y)}
const exImg={};function drawEx(k,x,y,s){if(!exImg[k]){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${EXI[k]}</svg>`);exImg[k]=im}const im=exImg[k];if(im.complete&&im.naturalWidth)ctx.drawImage(im,x-s/2,y-s/2,s,s)}
function counter(){const sy=by+gh*.05+gw*.12;const tg=ctx.createLinearGradient(0,sy-gw*.2,0,H);tg.addColorStop(0,'#6b3d22');tg.addColorStop(1,'#2a0b06');ctx.fillStyle=tg;ctx.fillRect(0,sy-gw*.18,W,H);ctx.fillStyle='rgba(255,220,180,.18)';ctx.fillRect(0,sy-gw*.18,W,2);return sy}
function drawPour(time){
  const p=D.pour;ctx.clearRect(0,0,W,H);if(!W)return;
  if(p.kind==='kahve')return drawKahve(time,p);
  const baseH=gh*.05,sy=counter(),kupa=PR===PROF.kupa,uzun=PR===PROF.uzun;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx,sy+6,gw*1.3,gw*.3,0,0,Math.PI*2);ctx.fill();
  if(uzun){ctx.fillStyle='#8a5a32';ctx.beginPath();ctx.ellipse(cx,sy,gw*.85,gw*.18,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a8723f';ctx.beginPath();ctx.ellipse(cx,sy-2,gw*.8,gw*.15,0,0,Math.PI*2);ctx.fill()}
  else{ctx.fillStyle='#fbf7f2';ctx.beginPath();ctx.ellipse(cx,sy,gw*1.25,gw*.28,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#c62d1f';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,sy,gw*1.12,gw*.23,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#ece4da';ctx.beginPath();ctx.ellipse(cx,sy,gw*.62,gw*.12,0,0,Math.PI*2);ctx.fill()}
  p.given.forEach(k=>drawEx(k,k==='simit'||k==='gullac'?cx-gw*.95:cx+gw*.95,sy+gw*.42,gw*.75));
  const ice=p.ice||0,tot=p.vol+ice,lvl=levelOf(tot),sf=Math.min(1,p.stir/8);
  const ratio=p.vol>0?p.dem/p.vol:1,oc=p.kind==='oralet'?(p.oc||ocol(p)):null,col=p.kind==='oralet'?mix(oc.c1,oc.c2,.25+.75*sf):p.kind==='cay'?teaRGB(ratio,p.stale):liqCol(p);
  if(p.spillT>=0){const k=Math.min(1,p.spillT*1.6);ctx.fillStyle=rgb(col,.85);ctx.beginPath();ctx.ellipse(cx,sy,gw*(.6+.5*k),gw*(.11+.1*k),0,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='rgba(255,255,255,.2)';ctx.beginPath();ctx.roundRect(cx-gx(0)*1.06,by,gx(0)*2.12,baseH,[0,0,8,8]);ctx.fill();
  if(p.vol>0){ctx.save();glassPath(3);ctx.clip();const y=yOf(lvl)+Math.sin(time/180)*(p.flow>0?1.5:.4);
    const lg=ctx.createLinearGradient(cx-gw,0,cx+gw,0);lg.addColorStop(0,rgb(col.map(c=>c*.75)));lg.addColorStop(.4,rgb(col));lg.addColorStop(1,rgb(col.map(c=>c*.7)));
    ctx.fillStyle=lg;ctx.fillRect(cx-gw,y,gw*2,by-y+2);ctx.fillStyle=rgb(col.map(c=>Math.min(255,c+50)),.7);ctx.beginPath();ctx.ellipse(cx,y,gx(lvl),3,0,0,Math.PI*2);ctx.fill();
    if(p.kind==='gazoz'||ICE(p.kind)){ctx.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<14;i++){const bx=cx-gw*.4+((i*37)%100)/100*gw*.8,yy=by-((time/9+i*53)%(by-y));ctx.beginPath();ctx.arc(bx,yy,1.4,0,Math.PI*2);ctx.fill()}}
    if(p.kind==='ayran'&&sf>0){ctx.fillStyle='rgba(255,255,255,.95)';ctx.fillRect(cx-gw,y-gh*.045*sf,gw*2,gh*.045*sf+3)}
    if(TOPK(p.kind)&&p.cin){const now=performance.now();ctx.fillStyle='#8a4b22';p.cin.forEach(q=>{if(now-q.born>=q.d){ctx.beginPath();ctx.arc(q.tx,q.ty,q.s,0,Math.PI*2);ctx.fill()}})}
    ctx.restore()}
  if(p.kind==='gazoz'&&p.phase==='p2'&&p.held&&!p.hold){const k=Math.min(1,(p.idle||0)/1.8);ctx.textAlign='center';ctx.textBaseline='bottom';ctx.font='800 17px "Baloo 2",system-ui';ctx.fillStyle='#fff';ctx.fillText(k<.25?'Köpük iniyor… devam etmek için yine bas':'Bitti mi? Birazdan servis edilir',cx,yOf(1)-gh*.2);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(cx-60,yOf(1)-gh*.2+4,120,4);ctx.fillStyle='#8fcf6a';ctx.fillRect(cx-60,yOf(1)-gh*.2+4,120*k,4);ctx.textAlign='left'}
  if(p.kind==='gazoz'&&p.foam>.003){ctx.save();glassPath(3);ctx.clip();const fy=yOf(levelOf(tot+p.foam));ctx.fillStyle='rgba(255,255,255,.92)';ctx.fillRect(cx-gw,fy,gw*2,yOf(lvl)-fy+1);ctx.restore()}
  if(ICE(p.kind)&&p.buz){ctx.save();glassPath(3);ctx.clip();for(let i=0;i<p.buz;i++){const bx=cx-gw*.28+(i%2)*gw*.3,yy=p.vol>0?yOf(lvl)+4+Math.floor(i/2)*16:by-16-i*15;ctx.fillStyle='rgba(225,245,255,.6)';ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(bx,yy,gw*.24,gw*.22,4);ctx.fill();ctx.stroke()}ctx.restore()}
  if(p.kind==='buzcay'&&p.limon){const ly=yOf(Math.max(lvl,.3))-2;ctx.save();ctx.translate(cx+gw*.32,ly);ctx.rotate(-.5);ctx.fillStyle='#f2c419';ctx.beginPath();ctx.arc(0,0,11,Math.PI,0);ctx.fill();ctx.fillStyle='#fff3a8';ctx.beginPath();ctx.arc(0,0,8.5,Math.PI,0);ctx.fill();ctx.restore()}
  if(p.kind==='limonata'&&p.nane){const ny=yOf(Math.max(lvl,.25))-4;ctx.fillStyle='#5daa3f';[[-8,-.5],[6,.5],[0,-.1]].forEach(([dx,r])=>{ctx.beginPath();ctx.ellipse(cx+dx,ny,7,3.5,r,0,Math.PI*2);ctx.fill()})}
  if(STEEPK(p.kind)&&p.spr&&p.spr.length){ctx.save();glassPath(3);ctx.clip();const now=performance.now();p.spr.forEach((q,i)=>{const k=Math.min(1,(now-q.born)/550),e=1-Math.pow(1-k,3),x=cx+q.dx*gw*1.2;
    const yb=p.vol>0?yOf(lvl)+gh*.06+Math.sin(time/700+q.ph)*4:by-gh*.08-i*gh*.05,y=yOf(1)-gh*.1+(yb-(yOf(1)-gh*.1))*e;(p.kind==='adacayi'?drawSage:drawLinden)(x,y,gh*.09,q.rot+(p.vol>0?Math.sin(time/900+q.ph)*.25:0)+(1-e)*2)});ctx.restore()}
  if(p.kind==='oralet'&&sf<1&&tozTot(p)){ctx.save();glassPath(3);ctx.clip();const ph=(.02+.018*Math.min(4,tozTot(p)))*(1-sf);ctx.fillStyle=rgb(oc.c2);ctx.fillRect(cx-gw,yOf(ph),gw*2,by-yOf(ph)+2);ctx.restore()}
  glassPath(0);ctx.fillStyle='rgba(255,255,255,.06)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.62)';ctx.lineWidth=2.2;ctx.stroke();
  if(kupa){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=gw*.1;ctx.beginPath();ctx.arc(cx+gx(.5)+gw*.12,yOf(.5),gh*.17,-Math.PI*.45,Math.PI*.45);ctx.stroke()}
  ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();for(let i=10;i<=48;i++){const t=i/100;ctx.lineTo(cx-gx(t)+9,yOf(t))}ctx.stroke();
  if(p.kind==='cay')label(levelOf(p.t.c.d),'demlik','#f5a836',true);label(fT(),'dolum','rgba(255,255,255,.85)',false);
  if((STEEPK(p.kind)||TOPK(p.kind))&&p.vol>.2&&p.phase!=='top'){const sh=p.phase==='steep'||p.steep>0?.13:.28;ctx.save();ctx.lineCap='round';for(let i=0;i<3;i++){const ph=time/900+i*2.1,a=.18+.12*Math.sin(ph*1.3);ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=5-i;ctx.beginPath();const x0=cx+(i-1)*gw*.35,y0=yOf(1)-6;for(let k=0;k<=12;k++){const t=k/12;ctx.lineTo(x0+Math.sin(ph*2+t*5)*8*t,y0-t*gh*sh)}ctx.stroke()}ctx.restore()}
  if(STEEPK(p.kind)&&(p.phase==='steep'||p.steep>0)){const bx=cx-gw*1.15,bw=gw*2.3,bh=20,yb=yOf(1)-gh*.2,full=1.25,s=Math.min(full,p.steep)/full,z0=.38/full,z1=.98/full,inZ=s>=z0&&s<=z1,rt=Math.min(1.15,p.rate),SS=STEEP_S[p.kind],sec=p.steep*SS/rt;
    const g=ctx.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,'#eef1c9');g.addColorStop(.45,'#e5c75a');g.addColorStop(.8,'#c58a2c');g.addColorStop(1,'#8a4b1e');
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.roundRect(bx-3,yb-3,bw+6,bh+6,12);ctx.fill();ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(bx,yb,bw,bh,10);ctx.fill();
    ctx.fillStyle=inZ?`rgba(120,220,90,${.45+.25*Math.sin(time/120)})`:'rgba(120,220,90,.35)';ctx.beginPath();ctx.roundRect(bx+bw*z0,yb-4,bw*(z1-z0),bh+8,8);ctx.fill();
    ctx.strokeStyle='#8fcf6a';ctx.lineWidth=2.5;ctx.stroke();
    ctx.textAlign='center';ctx.textBaseline='top';ctx.font='800 12px "Baloo 2",system-ui';ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.fillText('açık',bx+bw*z0/2,yb+bh+6);ctx.fillStyle='#bff59a';ctx.fillText('TAM KIVAM',bx+bw*(z0+z1)/2,yb+bh+6);ctx.fillStyle='#ffb08a';ctx.fillText('acı',bx+bw*(1+z1)/2,yb+bh+6);
    const mx=bx+bw*s,my=yb+bh/2,R=inZ?16+Math.sin(time/120)*1.5:13;
    if(inZ){for(let i=0;i<5;i++){const a=time/400+i*1.26,r=R+9+Math.sin(time/200+i)*3;ctx.fillStyle='#fff6b8';ctx.beginPath();ctx.arc(mx+Math.cos(a)*r,my+Math.sin(a)*r,2,0,Math.PI*2);ctx.fill()}}
    for(let i=0;i<5;i++){const a=i*1.2566-Math.PI/2;ctx.fillStyle='#fff8d6';ctx.beginPath();ctx.ellipse(mx+Math.cos(a)*R*.55,my+Math.sin(a)*R*.55,R*.42,R*.3,a,0,Math.PI*2);ctx.fill()}
    ctx.fillStyle='#f2c230';ctx.beginPath();ctx.arc(mx,my,R*.38,0,Math.PI*2);ctx.fill();ctx.fillStyle='#5a3a10';ctx.beginPath();ctx.arc(mx-R*.13,my-R*.06,1.6,0,Math.PI*2);ctx.arc(mx+R*.13,my-R*.06,1.6,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#5a3a10';ctx.lineWidth=1.4;ctx.beginPath();if(s>z1)ctx.arc(mx,my+R*.2,R*.13,Math.PI*1.15,Math.PI*1.85);else ctx.arc(mx,my+R*.04,R*.15,Math.PI*.15,Math.PI*.85);ctx.stroke();
    ctx.textBaseline='bottom';const left=Math.max(0,(.38-p.steep)*SS/rt);
    if(inZ){ctx.font=`800 ${21+Math.sin(time/110)*1.5}px "Baloo 2",system-ui`;ctx.fillStyle='#bff59a';ctx.fillText('ŞİMDİ SERVİS ET!',cx,yb-12)}
    else if(s>z1){ctx.font='800 20px "Baloo 2",system-ui';ctx.fillStyle='#ffb08a';ctx.fillText('Acılaşıyor! Hemen servis et',cx,yb-12)}
    else{ctx.font='800 19px "Baloo 2",system-ui';ctx.fillStyle='#fff';ctx.fillText(`Demleniyor… ${Math.ceil(left)} sn`,cx,yb-12)}
    ctx.textAlign='left'}
  if(TOPK(p.kind)&&p.phase==='top'){const c=p.t.c,T=CIN_T(c),now=performance.now(),bx=cx-gw*1.15,bw=gw*2.3,bh=20,yb=yOf(1)-gh*.34,a=p.cinA,inZ=Math.abs(a-T)<=CIN_W;
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.roundRect(bx-3,yb-3,bw+6,bh+6,12);ctx.fill();ctx.fillStyle='#f3e6c9';ctx.beginPath();ctx.roundRect(bx,yb,bw,bh,10);ctx.fill();
    ctx.fillStyle='rgba(120,220,90,.4)';ctx.beginPath();ctx.roundRect(bx+bw*(T-CIN_W),yb-4,bw*CIN_W*2,bh+8,8);ctx.fill();ctx.strokeStyle='#8fcf6a';ctx.lineWidth=2.5;ctx.stroke();
    ctx.fillStyle='#9a5226';ctx.beginPath();ctx.roundRect(bx,yb,Math.max(0,bw*a),bh,10);ctx.fill();
    ctx.textAlign='center';ctx.textBaseline='top';ctx.font='800 12px "Baloo 2",system-ui';ctx.fillStyle='#bff59a';ctx.fillText(c.tarcin===2?'BOL':'AZ',bx+bw*T,yb+bh+6);
    ctx.textBaseline='bottom';ctx.font='800 19px "Baloo 2",system-ui';
    if(p.relT){ctx.fillStyle='#fff';ctx.fillText('Tarçınlık yerine kondu',cx,yb-12)}
    else if(p.sh){ctx.fillStyle=inZ?'#bff59a':a>T+CIN_W?'#ffb08a':'#fff';ctx.fillText(inZ?'ŞİMDİ BIRAK!':a>T+CIN_W?'Fazla oldu, bırak!':'Serpiliyor…',cx,yb-12)}
    else{ctx.fillStyle='#fff';ctx.fillText(`${c.tarcin===2?'Bol':'Az'} tarçın: basılı tut, yeşilde bırak`,cx,yb-12)}
    ctx.fillStyle='#8a4b22';p.cin.forEach(q=>{const k=(now-q.born)/q.d;if(k>=1){ctx.beginPath();ctx.arc(q.tx,q.ty,q.s,0,Math.PI*2);ctx.fill()}else if(k>=0){ctx.beginPath();ctx.arc(q.x0+(q.tx-q.x0)*k,yOf(1)-20+(q.ty-yOf(1)+20)*k*k,q.s,0,Math.PI*2);ctx.fill()}});
    if(!p.relT){const sx=p.shakeX,sy=yOf(1)-14-(p.sh?Math.abs(Math.sin(time/45))*8:0),an=p.sh?Math.sin(time/45)*.25:0;ctx.save();ctx.translate(sx,sy);ctx.rotate(an);
      ctx.fillStyle='#e9e3d6';ctx.beginPath();ctx.roundRect(-13,-44,26,34,7);ctx.fill();ctx.fillStyle='#8a4b22';ctx.fillRect(-13,-33,26,12);ctx.fillStyle='#b9bec4';ctx.beginPath();ctx.roundRect(-14,-12,28,11,3);ctx.fill();
      ctx.fillStyle='#555';[-7,0,7].forEach(d=>{ctx.beginPath();ctx.arc(d,-4,1.6,0,Math.PI*2);ctx.fill()});ctx.restore()}
    ctx.textAlign='left'}
  const water=p.kind==='cay'?(p.phase==='p2'||(p.phase==='gap'&&p.next!=='p2')):true;
  const R=Math.max(22,gh*(water?.16:.13)),px=Math.max(R*1.6,cx-gw*1.45),py=yOf(1)-R*.7;
  const jug={limonata:'surahi',ayran:'ayran',gazoz:'gazoz'}[p.kind];
  const hidePot=p.phase==='steep'||p.phase==='top'||(p.phase==='gap'&&p.next==='serve'&&!jug&&p.kind!=='cay');
  const tip=hidePot?[0,0]:jug?drawJug(px,py,R,p.pv,jug):drawPot(px,py,R,p.pv*.6,p.kind==='cay'&&!water?'demlik':TOPK(p.kind)?'bakir':p.kind==='buzcay'?'demlik':(save.up.bakir?'bakir':'celik'));
  if(!hidePot&&p.flow>.0005){const mx=(p.phase==='p2'?.34:.26)*p.rate,w=1.5+7*Math.min(1,p.flow/mx);const ex=cx-gx(lvl)*.15,ey=yOf(lvl);
    ctx.strokeStyle={buzcay:'rgba(190,100,40,.88)',boza:'rgba(214,178,108,.95)',limonata:'rgba(245,225,110,.9)',ayran:'rgba(250,250,245,.95)',gazoz:'rgba(230,240,215,.85)',sahlep:'rgba(240,226,196,.95)'}[p.kind]||(water?'rgba(225,238,255,.75)':rgb(teaRGB(1,p.stale)));
    ctx.lineWidth=TOPK(p.kind)?w*1.35:w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(tip[0],tip[1]);ctx.quadraticCurveTo(ex,tip[1],ex,ey);ctx.stroke()}
  if((p.kind==='oralet'||p.kind==='ayran')&&(p.phase==='stir'||p.stir>0)){const sx=cx+Math.sin(p.ang)*gx(.35)*.55,ey=yOf(.22);ctx.strokeStyle='#d6dde2';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx+gw*.55,yOf(1)-gh*.2);ctx.lineTo(sx,ey);ctx.stroke();ctx.fillStyle='#d6dde2';ctx.beginPath();ctx.ellipse(sx,ey,6,3,0,0,Math.PI*2);ctx.fill()}
}
function drawKahve(time,p){
  const kx=W*.46,hc=gh*.62,wb=gw*1.15,wt=gw*.8,wl=gw*.95,yb=by;
  const half=t=>t<=.85?wb/2+(wt/2-wb/2)*(t/.85):wt/2+(wl/2-wt/2)*((t-.85)/.15),yc=t=>yb-t*hc;
  const tg=ctx.createLinearGradient(0,yb,0,H);tg.addColorStop(0,'#6b3d22');tg.addColorStop(1,'#2a0b06');ctx.fillStyle=tg;ctx.fillRect(0,yb+gh*.1,W,H);
  ctx.fillStyle='#1d1a18';ctx.beginPath();ctx.roundRect(kx-gw*1.3,yb+4,gw*2.6,gh*.1,8);ctx.fill();
  ctx.fillStyle='#3a3532';ctx.beginPath();ctx.ellipse(kx,yb+7,wb*.55,gh*.025,0,0,Math.PI*2);ctx.fill();
  if(p.heat>.03){for(let i=-3;i<=3;i++){const fx=kx+i*wb*.13,fh=gh*.08*p.heat*(.7+.3*Math.sin(time/60+i*1.7));ctx.fillStyle=`rgba(90,160,255,${.45+.45*p.heat})`;ctx.beginPath();ctx.moveTo(fx-6,yb+6);ctx.quadraticCurveTo(fx,yb+6-fh*1.5,fx+6,yb+6);ctx.fill()}}
  const path=()=>{ctx.beginPath();for(let i=0;i<=30;i++){const t=i/30;ctx.lineTo(kx-half(t),yc(t))}for(let i=30;i>=0;i--){const t=i/30;ctx.lineTo(kx+half(t),yc(t))}ctx.closePath()};
  ctx.strokeStyle='#5a3218';ctx.lineWidth=Math.max(8,gh*.035);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(kx+half(.62),yc(.62));ctx.lineTo(Math.min(W-12,kx+half(.62)+gw*1.1),yc(.98));ctx.stroke();
  ctx.save();path();ctx.clip();
  const cooked=p.phase!=='prep',base=p.kahve>0?'#2e1a0e':'#6d93b5';
  ctx.fillStyle=cooked&&p.kahve>0?'#2e1a0e':base;ctx.fillRect(kx-wb,yc(.55),wb*2,yb-yc(.55)+2);
  if(!cooked&&p.kahve>0){ctx.fillStyle='#1a0d05';ctx.fillRect(kx-wb,yc(.55)-2,wb*2,4+p.kahve*2)}
  for(let i=0;i<p.sugar&&!cooked;i++){ctx.fillStyle='#fffaf2';ctx.fillRect(kx-wb*.25+i*wb*.18,yb-14-(i%2)*6,10,10)}
  if(p.fl>.56){const fy=yc(p.fl)+Math.sin(time/120)*p.heat*1.5;ctx.fillStyle=p.kahve>0?'#c48f5a':'#dfe9f2';ctx.fillRect(kx-wb,fy,wb*2,yc(.55)-fy+1);
    ctx.fillStyle='rgba(255,235,205,.55)';for(let i=0;i<16;i++){const bx=kx-wb/2+((i*37)%100)/100*wb,b2=fy+((i*53)%100)/100*(yc(.55)-fy);ctx.beginPath();ctx.arc(bx,b2,1.5+(i%3),0,Math.PI*2);ctx.fill()}}
  ctx.restore();
  path();const g=ctx.createLinearGradient(kx-wb/2,0,kx+wb/2,0);g.addColorStop(0,'rgba(138,74,28,.6)');g.addColorStop(.4,'rgba(242,168,107,.2)');g.addColorStop(1,'rgba(122,58,18,.65)');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#e08a4a';ctx.lineWidth=3;ctx.stroke();
  ctx.strokeStyle='#f2b07a';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(kx-half(1)-3,yc(1));ctx.lineTo(kx+half(1)+3,yc(1));ctx.stroke();
  if(p.spillT>=0){const k=Math.min(1,p.spillT*1.5);ctx.fillStyle='#c48f5a';[-1,1].forEach(s=>{ctx.beginPath();ctx.roundRect(kx+s*half(1)-(s<0?6:0),yc(1),6,hc*k,3);ctx.fill()});ctx.beginPath();ctx.ellipse(kx,yb+8,wb*.6*k,gh*.03*k+1,0,0,Math.PI*2);ctx.fill()}
  const ty=yc(KOP);ctx.save();ctx.setLineDash([7,5]);ctx.strokeStyle='#f5a836';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(kx-half(KOP)-8,ty);ctx.lineTo(kx+half(KOP)+8,ty);ctx.stroke();ctx.restore();
  ctx.fillStyle='#f5a836';ctx.font='700 13px "Baloo 2",system-ui';ctx.textBaseline='middle';ctx.textAlign='right';ctx.fillText('köpük',kx-half(KOP)-12,ty);ctx.textAlign='left';
  p.given.forEach((k,i)=>drawEx(k,kx-gw*.75+i*gw*.75,yb+gh*.25,gw*.62));
}

/* ---------- mahalle sohbeti ---------- */
const HELLO=['Selamünaleyküm usta!','Hayırlı işler usta!','Kolay gelsin usta!','Günaydın usta, ocak yanıyor mu?','Usta, bir tane de bize!','Merhaba usta, çaylar taze mi?'];
const THANKS=['Eline sağlık usta!','Oh be, ilaç gibi!','Tam kıvamında olmuş!','Usta, sen bu işi biliyorsun!','Mis gibi olmuş!'];
const LEAVE=['Bekle bekle, nereye kadar! Ben gidiyorum.','Usta, unuttun bizi! Hadi eyvallah.','Bu ne bekleyiş böyle? Başka yere gidiyorum.'];
/* A ve B masadaki iki müşteri, U usta. {h}: ustanın A'ya hitabı */
const CHAT2=[
 [['A','Hayırlı sabahlar komşu, nasılsın?'],['B','Şükür, idare ediyoruz. Sen nasılsın?'],['A','Dizler biraz sızlıyor ama çok şükür.']],
 [['A','Dün akşamki maçı izledin mi?'],['B','İzledim de keşke izlemeseydim.'],['A','Hakem yine kendi bildiğini okudu.']],
 [['A','Hava da birden soğudu.'],['B','Kışlıkları çıkarma vakti geldi.'],['U','Soğukta çay daha bir güzel olur {h}.']],
 [['A','Tavla atalım mı bir el?'],['B','Hadi bakalım, aç pulları!'],['A','Şeş beş! Gördün mü?'],['B','Şans bu, şans!']],
 [['A','Torun üniversiteyi kazandı.'],['B','Maşallah, Allah utandırmasın!'],['U','Hayırlı olsun {h}, bu çay benden.']],
 [['A','Balıklar bu sabah tuttu mu?'],['B','Üç tane istavrit, o kadar.'],['A','Yine de akşam yemeği çıkar.']],
 [['A','Yolun çukurları ne olacak böyle?'],['B','Belediyeye yazdık, bu hafta gelecekler.'],['A','Geçen hafta da öyle demiştin!']],
 [['A','Kızın düğünü ne zaman?'],['B','İnşallah baharda.'],['A','Davetiyemizi unutma ha!']],
 [['A','Sabah trafik felaketti.'],['B','Ben vapurla geldim, keyif yaptım.'],['A','Vapur gibisi yok valla.']],
 [['A','Doktora gittin mi?'],['B','Gittim, tansiyon biraz yüksek dedi.'],['A','Tuzu azalt, bir de yürü biraz.']],
 [['A','Bizim bakkal yine fiyatları değiştirmiş.'],['B','Ne yapsın, toptancı artırmış.'],['U','Her şey pahalandı {h}, bir çay hâlâ ucuz.']],
 [['A','Oğlan askerden ne zaman dönüyor?'],['B','Bir ay kaldı, gün sayıyoruz.'],['A','Allah kavuştursun.']],
 [['A','Bu sene zeytinler nasıl?'],['B','Bereketli, hasat güzel olacak.'],['A','Bana da bir teneke ayır.']],
 [['A','Akşam muhtarlıkta toplantı var duydun mu?'],['B','Duydum, parkı konuşacaklarmış.'],['A','Çocuklara salıncak lazım.']]];
const CHAT1=[
 [['A','Usta, bugün ocak kalabalık.'],['U','Maşallah {h}, nazar değmesin.']],
 [['A','Usta, sen bu işe kaç yaşında başladın?'],['U','On iki yaşında çıraktım {h}, babamın yanında.']],
 [['A','Usta, borcum ne kadar?'],['U','Sonra hallederiz {h}, sen iç çayını.']],
 [['A','Usta, simitler sıcak mı?'],['U','Fırından yeni geldi {h}.']],
 [['A','Usta, şu radyoyu biraz aç.'],['U','Açayım {h}, eski şarkılar çalıyor.']],
 [['A','Usta, senin çayın bir başka.'],['U','Sırrı demlikte {h}, sabırla demleyeceksin.']],
 [['A','Usta, akşama kadar açık mısın?'],['U','Son müşteri gidene kadar {h}.']]];
const SCHAT={yaz:[[['A','Bu sıcakta çay mı içilir?'],['B','Çay sıcakta da serinletir, bilmez misin?']],[['A','Usta, limonatan buz gibi mi?'],['U','Buzu bol {h}, içiniz serinler.']],[['A','Denize girdin mi bu sene?'],['B','Her sabah, erkenden.']]],
 kis:[[['A','Kar yağacak diyorlar.'],['B','Sahlep içmenin tam zamanı.']],[['A','Usta, sobayı biraz harlasana.'],['U','Hemen {h}, üşümeyin.']],[['A','Yollar buz tutmuş, dikkat et.'],['B','Sağ ol, ağır ağır yürüyorum.']]],
 sonbahar:[[['A','Yapraklar dökülmeye başladı.'],['B','Ihlamur mevsimi geldi demek.']],[['A','Okullar açıldı, sokak şenlendi.'],['B','Torunlar da başladı, maşallah.']]],
 ilkbahar:[[['A','Erikler çiçek açmış.'],['B','Bahar geldi, içim açıldı.']],[['A','Usta, bahçeye masa çıkarsana.'],['U','Havalar ısınsın {h}, ilk iş.']]],
 ramazan:[[['A','İftarda ne vardı?'],['B','Mercimek çorbası, pide, bir de güllaç.'],['A','Afiyet olsun, oruç kabul olsun.']],[['A','Usta, bu akşam ocak dolu.'],['U','Hayırlı Ramazanlar {h}, buyurun oturun.']],[['A','Sahura kalkabiliyor musun?'],['B','Davulcu geçince uyanıyorum.']]]};
const chat={t:6,busy:false};
const USTA={female:false,pitch:.82,rate:1.02,vol:.9};
function voiceOf(c){if(!c.vo){const f=c.look.hair==='topuz';c.vo={female:f,pitch:f?rnd(1.05,1.35):rnd(.72,1.05),rate:rnd(.95,1.12),vol:.85}}return c.vo}
function hitap(c){return /Hoca/.test(c.name)?'hocam':c.look.hair==='topuz'?'abla':'abi'}
function showChat(t,text,ms){const el=$('tb'+t.i);if(!el)return;el.querySelectorAll('.chat').forEach(x=>x.remove());const b=document.createElement('span');b.className='chat';b.textContent=text;el.appendChild(b);setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),320)},ms)}
let ustaT=0;function showUsta(text,ms){const el=$('ustaSay');el.textContent='Usta: '+text;el.classList.add('on');clearTimeout(ustaT);ustaT=setTimeout(()=>el.classList.remove('on'),ms)}
function sayLine(who,text,cb){const ms=1100+text.length*55;if(who==='usta'){showUsta(text,ms);Voice.say(text,USTA,cb)}else{showChat(who,text,ms);Voice.say(text,voiceOf(who.c),cb)}}
function quick(t,text,force){if(!D||!t.c)return;if(chat.busy||Voice.busy){if(force)showChat(t,text,1500+text.length*50);return}chat.busy=true;sayLine(t,text,()=>{chat.busy=false})}
function runDialog(lines,act){chat.busy=true;let i=0;const h=hitap(act.A.c);
  const next=()=>{if(!D||!D.running||paused||i>=lines.length){chat.busy=false;return}const [r,tx]=lines[i++],who=r==='U'?'usta':act[r];
    if(who!=='usta'&&(!who.c||(who.st!=='wait'&&who.st!=='drink'))){chat.busy=false;return}
    sayLine(who,tx.replace(/\{h\}/g,h),()=>setTimeout(next,300))};next()}
function chatTick(dt){if(chat.busy||Voice.busy||D.pour)return;chat.t-=dt;if(chat.t>0)return;chat.t=rnd(8,15);
  const seated=D.tables.filter(t=>t.c&&(t.st==='wait'||t.st==='drink'));if(!seated.length)return;
  const sc=SCHAT[L.season];if(sc&&Math.random()<.4){const ls=pick(sc),two=ls.some(x=>x[0]==='B');if(!two||seated.length>=2){const a=pick(seated);runDialog(ls,{A:a,B:two?pick(seated.filter(x=>x!==a)):a});return}}
  if(seated.length>=2&&Math.random()<.65){const a=pick(seated),b=pick(seated.filter(x=>x!==a));runDialog(pick(CHAT2),{A:a,B:b})}
  else{let ls=pick(CHAT1);if(/radyo/.test(ls[0][1])&&!save.deco.radyo)ls=CHAT1[0];runDialog(ls,{A:pick(seated)})}}

/* ---------- olaylar: davulcu, turist kafilesi, kar, sıcak hava ---------- */
const HOTD=['cay','sahlep','boza','ihlamur','adacayi','oralet','kahve'],COLDD=['limonata','ayran','gazoz','buzcay'];
function evMul(c){const E=(D&&D.ev)||{};return(c.tourist?1.5:1)*(E.hot&&HOTD.includes(c.dr)?1.2:1)*(E.cold&&COLDD.includes(c.dr)?1.2:1)}
function setupEvents(){const E=D.ev;
  if(L.season==='kis'&&L.n>=4&&Math.random()<.6){E.hot=true;setTimeout(()=>{if(D&&D.running)banner('Kar yağıyor!','Sıcak içeceklere bahşiş +%20')},3200)}
  if(L.season==='yaz'&&L.n>=4&&Math.random()<.6){E.cold=true;setTimeout(()=>{if(D&&D.running)banner('Sıcak hava dalgası!','Soğuk içeceklere bahşiş +%20')},3200)}
  if(L.season!=='kis'&&L.season!=='ramazan'&&L.n>=7&&Math.random()<.5)E.tourAt=D.len*rnd(.2,.65);
  if(L.season==='ramazan')E.davulAt=D.len*rnd(.45,.6)}
function evTick(dt){const E=D.ev;
  if(E.tourAt&&!E.tour&&D.t>=E.tourAt&&!D.pour){if(D.tables.some(t=>t.st==='empty')){E.tour=true;spawn({tour:true})}else E.tourAt=D.t+3}
  if(E.davulAt&&!E.davul&&D.t>=E.davulAt){E.davul=true;davulcu()}}
function walkerSvg(kind){if(kind==='davul')return`<svg viewBox="0 0 64 80" aria-hidden="true"><g class="bob"><rect x="23" y="56" width="7" height="20" rx="3" fill="#2e3a52"/><rect x="34" y="56" width="7" height="20" rx="3" fill="#2e3a52"/>`
  +`<path d="M18 60q0-24 14-24t14 24z" fill="#7a2a22"/><path d="M27 36l5 10 5-10" fill="#e8dcc8"/><rect x="26" y="30" width="12" height="8" fill="#e0b48a"/><circle cx="32" cy="22" r="10" fill="#e0b48a"/>`
  +`<path d="M22 20q0-12 10-12t10 12q-4-4-10-4t-10 4z" fill="#7a2a22"/><rect x="21" y="12" width="22" height="4" rx="2" fill="#c9a227"/><circle cx="28.5" cy="22" r="1.3" fill="#2a1a12"/><circle cx="35.5" cy="22" r="1.3" fill="#2a1a12"/>`
  +`<path d="M27 27c2 2 8 2 10 0c-1 3-9 3-10 0z" fill="#3a2418"/><path d="M29 26q3 2 6 0" stroke="#7a3b2a" stroke-width="1.2" fill="none"/>`
  +`<path d="M20 40l24 18" stroke="#c9a227" stroke-width="2"/><ellipse cx="32" cy="56" rx="16" ry="11" fill="#d2351d"/><ellipse cx="32" cy="56" rx="16" ry="11" fill="none" stroke="#f2e6cf" stroke-width="2.2"/>`
  +`<path d="M18 52l28 8M18 60l28-8" stroke="#f2e6cf" stroke-width="1.2"/><ellipse cx="27" cy="55" rx="4" ry="9" fill="#f6ecd8" opacity=".9"/></g>`
  +`<g class="hit"><path d="M48 34l10-12" stroke="#5a3420" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="22" r="3.4" fill="#5a3420"/></g></svg>`;
  return''}
function davulcu(){const sc=$('scene');const w=document.createElement('button');w.className='walker davul';w.setAttribute('aria-label','Davulcu: dokun, bahşiş ver');w.innerHTML=walkerSvg('davul')+'<span class="wtag">Bahşiş ver · 10 ₺</span>';sc.appendChild(w);
  banner('Davulcu geldi!','Dokun, bahşişini ver: bereket gelsin');Snd.drum(4);const again=setTimeout(()=>{if(D&&D.running&&w.isConnected)Snd.drum(4)},3600);
  w.addEventListener('click',e=>{e.stopPropagation();if(w.dataset.paid||!D||!D.running)return;w.dataset.paid='1';w.querySelector('.wtag').textContent='Allah razı olsun!';
    save.money-=10;D.spent+=10;D.tipMul=1.15;persist();D.tables.forEach(t=>{if(t.st==='wait'){t.pat=t.patMax;t.mad=false;renderTable(t)}});
    toast('Davulcu dua etti: herkesin sabrı tazelendi, bahşişler +%15');Snd.coin();Snd.drum(2)});
  setTimeout(()=>{clearTimeout(again);w.remove()},9000)}

function seaFx(sea){const ch={kis:'❄',sonbahar:'🍂',ilkbahar:'🌸',yaz:'✦',ramazan:'✦'}[sea];if(!ch)return;const fx=document.createElement('div');fx.className='seaFx '+sea;
  for(let i=0;i<26;i++){const s=document.createElement('span');s.textContent=ch;s.style.left=rnd(0,100)+'%';s.style.animationDelay=rnd(0,2.2)+'s';s.style.animationDuration=rnd(2.6,4.2)+'s';s.style.fontSize=rnd(12,24)+'px';fx.appendChild(s)}
  $('scene').appendChild(fx);setTimeout(()=>fx.remove(),7000)}
/* ---------- gezen kedi ---------- */
const CAT_SVG=`<svg viewBox="0 0 60 40" aria-hidden="true"><path class="tail" d="M8 22q-8-4-4-14" stroke="#8a8178" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
  +`<g class="legs"><rect class="l1" x="15" y="26" width="4" height="11" rx="2" fill="#7e756c"/><rect class="l2" x="22" y="26" width="4" height="11" rx="2" fill="#9a9086"/><rect class="l3" x="34" y="26" width="4" height="11" rx="2" fill="#7e756c"/><rect class="l4" x="41" y="26" width="4" height="11" rx="2" fill="#9a9086"/></g>`
  +`<ellipse cx="29" cy="23" rx="19" ry="9" fill="#9a9086"/><path d="M18 20q4-4 8 0M28 18q4-4 8 0" stroke="#7e756c" stroke-width="2" fill="none"/>`
  +`<circle cx="48" cy="15" r="8.5" fill="#9a9086"/><path d="M42 9l1-7 5 5zM54 9l-1-7-5 5z" fill="#9a9086"/><path d="M43.5 7.5l.6-3.4 2.4 2.4zM52.5 7.5l-.6-3.4-2.4 2.4z" fill="#f2a6ae"/>`
  +`<g class="eyes"><ellipse cx="45" cy="14" rx="1.3" ry="1.8" fill="#2a1a12"/><ellipse cx="51.5" cy="14" rx="1.3" ry="1.8" fill="#2a1a12"/></g><path d="M47 18l1.3 1 1.3-1" stroke="#2a1a12" stroke-width=".8" fill="#f2a6ae"/>`
  +`<path d="M41 18h-5M41 19.5l-5 1.5M55 18h5M55 19.5l5 1.5" stroke="#eee" stroke-width=".6"/></svg>`;
function catSetup(){if(!save.deco.kedi)return;const el=document.createElement('button');el.className='cat';el.setAttribute('aria-label','Mahalle kedisi');el.innerHTML=CAT_SVG+'<span class="mw">Miyav!</span>';
  const x=rnd(10,80);el.style.left=x+'%';$('scene').appendChild(el);D.cat={el,x,t:rnd(1,3),pet:false};
  el.addEventListener('click',e=>{e.stopPropagation();if(!D||!D.cat)return;catSay();if(!D.cat.pet&&D.running){D.cat.pet=true;D.tables.forEach(t=>{if(t.st==='wait')t.pat=Math.min(t.patMax,t.pat+2.5)});toast('Kediyi sevdin: müşteriler gülümsedi, biraz daha sabırlılar')}})}
function catSay(){const c=D.cat;if(!c)return;c.el.classList.add('say');Snd.meow(.32);setTimeout(()=>c.el&&c.el.classList.remove('say'),1500)}
function catTick(dt){const c=D.cat;if(!c||!c.el.isConnected)return;c.t-=dt;if(c.t>0)return;const r=Math.random();
  if(r<.6){const nx=rnd(6,84),dist=Math.abs(nx-c.x),dur=Math.max(1.2,dist*.11);c.el.classList.toggle('l',nx<c.x);c.el.classList.remove('sit');c.el.classList.add('walk');c.el.style.transitionDuration=dur+'s';c.el.style.left=nx+'%';c.x=nx;c.t=dur+rnd(.5,1.5);
    setTimeout(()=>{if(c.el)c.el.classList.remove('walk')},dur*1000)}
  else if(r<.85){c.el.classList.add('sit');catSay();c.t=rnd(3,6)}
  else{c.el.classList.add('sit');c.t=rnd(4,8)}}

/* ---------- günün görevi ---------- */
function pickQuest(L2){if(L2.n<2)return null;const r=15+L2.n*3,dn=L2.drinks,Q=[
  {t:'Üst üste 3 kusursuz servis yap',ok:()=>D.maxCombo>=3},
  {t:'6 bardak çay ver',ok:()=>(D.cnt.cay||0)>=6},
  {t:'Hiç taşırmadan günü bitir',end:true,ok:()=>D.spills===0&&D.served>=4},
  {t:'Hiçbir müşteriyi kaçırma',end:true,ok:()=>D.left===0&&D.served>=4}];
  if(dn.includes('kahve')&&L2.season!=='ramazan')Q.push({t:'3 Türk kahvesi ver',ok:()=>(D.cnt.kahve||0)>=3});
  if(L2.fal)Q.push({t:'2 kahve falına bak',ok:()=>(D.falN||0)>=2});
  const sd=(MENU[L2.season]||[]).map(x=>x[0]).filter(d=>d!=='cay'&&d!=='kahve'&&dn.includes(d));
  if(sd.length){const d=pick(sd);Q.push({t:`3 ${DNAME[d]} ver`,ok:()=>(D.cnt[d]||0)>=3})}
  const q=pick(Q);q.r=r;return q}
function questCheck(atEnd){if(!D||!L||!L.quest||D.questOk)return;const q=L.quest;if(q.end&&!atEnd)return;if(!q.ok())return;
  D.questOk=true;save.money+=q.r;D.earn+=q.r;persist();if(!atEnd){banner('Görev tamam!',`${q.t} · +${q.r} ₺`);Snd.combo(3)}}
const hardBonus=n=>40+n*2;

/* ---------- ustanın tavsiyesi (seviye sonu) ---------- */
function advice(){const out=[],E=id=>EQUIP.find(x=>x.id===id),av=u=>u&&save.up[u.id]<maxOf(u)&&save.level>=needLv(u,save.up[u.id]);
  const push=(why,k,u)=>{if(!out.some(o=>o.u===u&&o.k===k))out.push({why,k,u})};
  if(D.noGlass>=1){const u=['cirak','bardak'].map(E).find(av);if(u)push(`Bugün ${D.noGlass} kez temiz bardak kalmadı.`,'u',u)}
  if(D.potOut>=1){const u=['demlik','demci'].map(E).find(av);if(u)push(`Demlik ${D.potOut} kez boş kaldı.`,'u',u)}
  if(D.full>=3){const u=E('masa');if(av(u))push(`Yer olmadığı için ${D.full} müşteri kapıdan döndü.`,'u',u);else if(SIZES[save.size+1])push(`Yer olmadığı için ${D.full} müşteri kapıdan döndü.`,'z',SIZES[save.size+1])}
  if(D.left>=2){const d=['lamba','radyo','kedi','hasir'].map(id=>DECO.find(x=>x.id===id)).filter(x=>!save.deco[x.id]).sort((a,b)=>a.f-b.f)[0];if(d)push(`${D.left} müşteri beklemekten sıkılıp gitti.`,'d',d)}
  if(D.spills>=2){const u=E('bakir');if(av(u))push(`${D.spills} kez taşırdın.`,'u',u)}
  if((D.cnt.kahve||0)>=2){const u=E('cezve');if(av(u))push('Kahve siparişleri artıyor.','u',u)}
  if(out.length<2)EQUIP.filter(av).sort((a,b)=>a.f(save.up[a.id])-b.f(save.up[b.id])).forEach(u=>{if(out.length<2)push('Ocağını büyütme zamanı.','u',u)});
  return out.slice(0,2)}
const advPrice=a=>a.k==='u'?a.u.f(save.up[a.u.id]):a.u.f;
let ADV=[];
function renderAdvice(){ADV=advice();const el=$('eAdv');el.hidden=!ADV.length;if(!ADV.length)return;
  el.innerHTML='<b class="advH">🧑‍🍳 Ustanın tavsiyesi</b>'+ADV.map((a,i)=>{const p=advPrice(a),ok=save.money>=p,nm=a.k==='z'?a.u.ad+' (dükkânı büyüt)':a.u.ad;
    return`<div class="advIt"><div class="advT"><small>${a.why}</small><b>${nm}</b><span>${a.u.ac}</span></div><button data-adv="${i}" ${ok?'':'disabled'}>${ok?'Al · '+p+' ₺':p+' ₺'}</button></div>`}).join('')
    +(ADV.some(a=>save.money<advPrice(a))?`<small class="advN">Kasada ${save.money} ₺ var. Biraz daha biriktir.</small>`:'')}
$('eAdv').addEventListener('click',e=>{const b=e.target.closest('button[data-adv]');if(!b||b.disabled)return;const a=ADV[+b.dataset.adv];if(!a)return;const p=advPrice(a);if(save.money<p)return;
  if(a.k==='u'){if(save.up[a.u.id]>=maxOf(a.u))return;save.up[a.u.id]++}else if(a.k==='d'){if(save.deco[a.u.id])return;save.deco[a.u.id]=true}else if(a.k==='z'){save.size++}
  save.money-=p;persist();Snd.kasa();toast(`${a.k==='z'?a.u.ad:a.u.ad} alındı!`);renderAdvice()});

/* ---------- ana döngü ---------- */
function dayTick(dt){
  D.t+=dt;const pk=perks(),rem=Math.max(0,D.len-D.t);if(L.mac&&save.deco.tv&&D.rush)pk.freq*=1.15;
  const RM=L.season==='ramazan',MC=L.mac,r0=RM?0:MC?.3:.4,r1=RM?.38:MC?.68:.62;
  if(L.rush&&!D.rushDone&&D.t>=D.len*r0){D.rush=true;D.rushDone=true;D.golT=6;if(MC){banner('Maç başladı!','Bütün mahalle ekran başında · bahşiş +%35');Snd.fanfare()}else if(!RM){banner('Öğle kalabalığı!','Müşteri akını · bahşiş +%25');Snd.fanfare()}D.arrT=Math.min(D.arrT,.6)}
  if(save.deco.kedi)catTick(dt);evTick(dt);
  if(D.rush&&MC){D.golT-=dt;if(D.golT<=0){D.golT=rnd(7,11);if(Math.random()<.55){banner('GOOOL!',pick(['Ocak yıkılıyor!','Herkese çaylar benden!','Mahalle ayağa kalktı!']));Snd.goal();buzz(80)}else toast(pick(['Az kalsın gol oluyordu!','Hakem kör mü ya!','Penaltı olmalıydı usta!']))}}
  if(D.rush&&D.t>=D.len*r1){D.rush=false;toast(RM?'İftar kalabalığı dağıldı, sohbet koyulaştı':MC?'Maç bitti, ocak sakinleşiyor':'Kalabalık dağıldı, nefes al')}
  if(D.t<D.len){D.arrT-=dt;if(D.arrT<=0){const k=spawn()||1;D.arrT=rnd(.75,1.25)*L.arr*Math.sqrt(3/nTables())/pk.freq*(D.rush?.45:1)*(k>1?k*.95:1)}}
  for(const t of D.tables){
    if(t.st==='wait'&&!(D.pour&&D.pour.t===t)){t.pat-=dt;
      const f=Math.max(0,t.pat/t.patMax),bar=$('pb'+t.i),bb=$('bb'+t.i);
      if(bar){bar.style.width=(f*100)+'%';bar.style.background=f>.5?'var(--grn)':f>.25?'var(--amb)':'var(--red)'}
      if(f<.25&&!t.mad){t.mad=true;renderTable(t)}
      if(t.pat<=0)partyLeave(t)}
    else if(t.st==='drink'){t.drinkT-=dt;document.querySelectorAll('#tb'+t.i+' .lvl').forEach(lv=>lv.setAttribute('y',44-38*Math.max(0,t.drinkT/(t.tavla?11:8))*.92));if(t.tavla&&Math.random()<dt*.35)Snd.dice(.7);
      if(t.drinkT<=0)pay(t)}
    else if(t.st==='dirty'){if(!(t.fal&&D.pour))t.dirtyT+=dt;if(t.fal){const fb=document.querySelector('#tb'+t.i+' .falbar i');if(fb)fb.style.width=Math.max(0,100-t.dirtyT/15*100)+'%'}if(t.fal&&t.dirtyT>15){t.fal=false;toast('Fal fırsatı kaçtı, müşteri kalktı');renderTable(t)}if(save.up.cirak&&!t.fal&&t.dirtyT>2.5)collect(t)}
  }
  /* demlikçi çırak */
  if(save.up.demci&&D.pot.brew<=0&&(D.pot.serv<=0||D.pot.fresh<.3)&&!(D.pour&&D.pour.kind==='cay'&&D.pour.phase!=='gap')){D.pot.brew=6;D.pot.serv=0;save.money-=4;D.spent+=4;persist();toast('Demlikçi çırak demliği ocağa koydu');Snd.spoon()}
  /* garson çırak */
  if(save.up.garson){const busy=D.tables.filter(x=>x.gars&&x.st==='wait').length;
    D.tables.forEach(t=>{if(t.st!=='wait'||!t.party||t.party.length<2)return;t.waitT=(t.waitT||0)+dt;
      if(!t.gars&&busy<save.up.garson&&t.waitT>1.2&&!(D.pour&&D.pour.t===t)){const used=new Set(D.tables.filter(x=>x.gars).map(x=>x.gars.ad));t.gars={ad:['Çırak Hasan','Çırak Mehmet'].find(a=>!used.has(a))||'Çırak',t:0,need:2.6*t.party.filter(x=>!x.done).length};renderTable(t);return}
      if(t.gars){t.gars.t+=dt;const bar=document.querySelector('#tb'+t.i+' .gars i');if(bar)bar.style.width=Math.round(Math.min(1,t.gars.t/t.gars.need)*100)+'%';
        if(t.gars.t>=t.gars.need){const left=t.party.filter(x=>!x.done),teas=left.filter(x=>x.dr==='cay').length;
          if(D.clean<left.length||(teas&&(D.pot.brew>0||D.pot.serv<teas))){t.gars.t=t.gars.need*.85;return}
          D.clean-=left.length;D.pot.serv-=teas;
          left.forEach(c=>{c.done=true;c.q=.82;c.given=c.ex.slice();c.patLeft=Math.max(0,t.pat/t.patMax);c.col=c.dr==='cay'?teaRGB(c.d/FILL):c.dr==='oralet'?hx(c.fl.c2):c.dr==='kahve'?hx('#4a2c18'):liqCol({kind:c.dr,steep:.68})});
          const ad=t.gars.ad;t.gars=null;Snd.saucer();toast(`${ad} masaya servis yaptı`);finishTable(t)}}})}
  const p=D.pot;
  if(p.brew>0){p.brew-=dt;if(p.brew<=0){p.brew=0;p.serv=potMax();p.fresh=1;toast('Çay demlendi!');Snd.ding()}}
  else p.fresh=Math.max(0,p.fresh-dt/((save.up.demlik?95:70)*pk.fresh));
  if(D.washing){D.washT+=dt;const sp=save.up.cirak?.8:1.3;if(D.washT>=sp){D.washT=0;if(D.dirty>0){D.dirty--;D.clean++;Snd.wash()}if(!D.dirty)D.washing=false}}
  /* tezgâh */
  const pt=$('potT'),ps=$('potS'),pb=$('potBar'),st=$('stPot');
  if(p.brew>0){pt.textContent='Demleniyor…';ps.textContent=Math.ceil(p.brew)+' sn';pb.style.width=((1-p.brew/6)*100)+'%';pb.style.background='var(--amb)';st.className='st'}
  else if(p.serv<=0){pt.textContent='Demlik boş';ps.textContent='Dokun, demle · 4 ₺';pb.style.width='0';st.className='st bad'}
  else{const stale=p.fresh<.3;pt.textContent=stale?'Bayat!':'Taze';ps.textContent=`${p.serv} bardak${stale?' · yeniden demle':''}`;pb.style.width=(p.fresh*100)+'%';pb.style.background=p.fresh>.5?'var(--grn)':p.fresh>.3?'var(--amb)':'var(--red)';st.className='st'+(stale?' warn':'')}
  $('washT').textContent=`${D.clean} temiz`;
  $('washS').textContent=D.dirty?(D.washing?`Yıkanıyor · ${D.dirty} kirli`:`${D.dirty} kirli · dokun, yıka`):'Kirli yok';
  $('washBar').style.width=D.washing?(D.washT/(save.up.cirak?.8:1.3)*100)+'%':'0';
  $('stWash').className='st'+(D.clean===0?' bad':D.dirty&&!D.washing?' warn':'');
  /* saat ve hedef */
  const sec=Math.ceil(rem);$('hTime').textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;$('hTime').classList.toggle('urgent',sec<=10&&sec>0);
  if(sec<=10&&sec>0&&sec!==D.lastSec){D.lastSec=sec;Snd.tick()}
  const net=D.earn-D.spent;$('gFill').style.width=Math.max(0,Math.min(100,net/L.goal*100))+'%';$('gTx').textContent=`${net} / ${L.goal} ₺`;$('gTx').classList.toggle('neg',net<0);
  document.querySelector('.goal .st1').classList.toggle('on',net>=L.goal);
  if(!D.goalHit[0]&&net>=L.goal){D.goalHit[0]=true;banner('Hedef tamam!','Yıldızları artık servis kaliten belirler');Snd.win()}
  chatTick(dt);
  if(D.t>=D.len&&!D.pour&&!D.tables.some(t=>t.st==='wait'||t.st==='drink'))endLevel();
}
function partyLeave(t){const ps=t.party||[t.c],un=ps.filter(x=>!x.done),ok=ps.filter(x=>x.done&&!x.refused);
  D.angry+=un.length;D.left+=un.length;D.combo=0;let paid=0;ok.forEach(x=>{paid+=DR[x.dr].price;D.served++;D.qsum+=x.q;D.accSum+=x.q;D.accN++});
  if(paid){save.money+=paid;D.earn+=paid;persist();popMoney(t,'+'+paid+' ₺')}
  toast(ps.length>1?`Masa beklemekten sıkılıp kalktı! (${un.length} kişi)`:`${t.c.name} beklemekten sıkılıp gitti!`);quick(t,pick(LEAVE),true);Snd.angry();buzz(80);
  const v=ps.filter(x=>x.done).length;if(v){t.vessels=v;t.st='dirty';t.dirtyT=0;t.refused=true;renderTable(t)}else{t.st='empty';t.c=null;renderTable(t)}}
function pay(t){
  const pk=perks(),ps=t.party||[t.c];let total=0,tipSum=0,miss=null,allGood=true;
  ps.forEach(c=>{if(!c.done||c.refused)return;const dr=DR[c.dr],g=c.given||[];let extraPay=0;g.forEach(e=>{if(c.ex.includes(e))extraPay+=EXTRA[e].price});
    const missing=c.ex.filter(e=>!g.includes(e));if(missing.length){D.missing++;miss=miss||[c,missing[0]]}
    let tb=c.q<MEH?0:(c.q*8+(c.patLeft||0)*4)*(c.stale?.5:1)*dr.tip;if(missing.length)tb*=.5;
    const good=c.q>=.7&&!missing.length;if(good){D.combo++;D.maxCombo=Math.max(D.maxCombo,D.combo)}else{D.combo=0;allGood=false}
    const cm=1+.25*Math.min(Math.max(0,D.combo-1),4),vip=c.vip?2:1;
    const tip=Math.round(tb*D.tipMul*evMul(c)*pk.tip*(save.up.buz&&['limonata','ayran','gazoz','buzcay'].includes(c.dr)?1.15:1)*cm*(D.rush?(L.mac?1.35:1.25):1)*(L.season==='ramazan'?1.2:1)*(t.tavla?1.3:1));tipSum+=tip;
    total+=Math.round((dr.price+extraPay+tip)*vip);D.served++;D.cnt[c.dr]=(D.cnt[c.dr]||0)+1;D.qsum+=c.q;D.accSum+=c.q;D.accN++;if(c.stale)D.staleN++});
  save.money+=total;D.earn+=total;persist();
  popMoney(t,'+'+total+' ₺');Snd.kasa();if(tipSum>4)setTimeout(()=>Snd.coin(),280);
  if(miss)toast(`${miss[0].name}: "${EXTRA[miss[1]].ad} nerede usta?"`);
  else if(allGood&&D.combo>=2){const cm=1+.25*Math.min(Math.max(0,D.combo-1),4);banner(`Kombo x${cm.toFixed(2).replace(/\.?0+$/,'').replace('.',',')}`,`${D.combo} servis üst üste`);Snd.combo(D.combo)}
  t.st='dirty';t.dirtyT=0;t.fal=L.fal&&ps.length===1&&ps[0].dr==='kahve'&&!ps[0].refused&&Math.random()<(L.n===11?.85:.55);if(t.fal){save.falN=(save.falN||0)+1;if(save.falN<=3)setTimeout(()=>toast('Fincanı kapattı! Masaya dokun, falına bak'),700)}
  if(t.fal)setTimeout(()=>quick(t,'Fincanı kapattım usta, falıma bakar mısın?'),400);
  renderTable(t);questCheck();
}
function endLevel(){
  D.running=false;Snd.ambient(false);Snd.pour(0);
  Voice.hush();chat.busy=false;const net=D.earn-D.spent,pf=perf(),pass=net>=L.goal,stars=pass?(pf.score>=85?3:pf.score>=65?2:1):0;
  if(pass){save.stars[L.n]=Math.max(save.stars[L.n]||0,stars);if(L.n>=save.level)save.level=L.n+1}persist();
  lastRes={n:L.n,pass};pass?Snd.win():Snd.fail();
  $('eKick').textContent=`Seviye ${L.n}`;$('eTitle').textContent=pass?(stars===3?'Usta işi!':'Seviye tamam!'):'Hedefe ulaşamadın';
  $('eStars').innerHTML='★'.repeat(stars)+'<s>'+'★'.repeat(3-stars)+'</s>';
  $('eServed').textContent=D.served;$('eAngry').textContent=D.angry;$('eEarn').textContent=net;renderPerf(pf,net,pass,stars);
  const binc=BRANCH.filter(b=>save.branches[b.id]).reduce((a,b)=>a+b.inc,0);if(binc){save.money+=binc;persist()}
  document.querySelectorAll('#scene .walker').forEach(e=>e.remove());
  questCheck(true);let bonusTx='';if(D.questOk)bonusTx+=`🎯 Görev tamam: +${L.quest.r} ₺. `;if(pass&&L.hard){const hb=hardBonus(L.n);save.money+=hb;persist();bonusTx+=`🔥 Zorlu gün ödülü: +${hb} ₺. `}
  renderAdvice();
  $('eNote').textContent=bonusTx+(binc?`Şubelerinden ${binc} ₺ hasılat geldi. `:'')+(pass?`Kazandığın para kasaya girdi. Dükkândan ocağını güzelleştirebilirsin.`:`Kazandığın para yine de kasada; ekipman alıp tekrar dene.`);
  $('eNext').textContent=pass?`Seviye ${L.n+1}'e geç`:'Tekrar dene';
  const rk=pass&&rankAt(L.n+1);if(rk)setTimeout(()=>banner('Yeni unvan!',rk),1200);
  const eqN=pass?eqAt(L.n+1):[];$('eShopNew').hidden=!eqN.length;$('eShopNew').textContent=eqN.length?`🛠 Dükkânda yeni: ${eqN.join(', ')}`:'';
  const nu=pass&&UNL[L.n+1];$('eUnl').hidden=!nu;if(nu){$('eUnlIc').innerHTML=unlIcon(L.n+1);$('eUnlAd').textContent=UNL[L.n+1].ad;$('eUnlSub').textContent=`Seviye ${L.n+1}'de seni bekliyor · nasıl yapıldığını göstereceğim`;if(save.sfx!==false)setTimeout(()=>Snd.fanfare(),700)}
  let url='';try{if(APP||TWA)url='\n'+STORE_URL;else if(window.top===window&&/^https?:/.test(location.href))url='\n'+location.origin+location.pathname}catch(e){}
  $('shareTx').value=`Çay Ocağı · Seviye ${L.n}\n${'⭐'.repeat(stars)||'—'} · ${pf.score} puan\n☕ ${D.served} servis · 😠 ${D.angry} kızgın\n💰 ${net} ₺ kazandım`+url;
  $('bCopy').textContent='Sonucu kopyala';$('end').hidden=false;
}
let lastRes={n:1,pass:false};
function perf(){const acc=D.accN?D.accSum/D.accN:0,timely=D.arrived?Math.max(0,1-D.left/D.arrived):1,att=D.served+D.refused+D.spills,complete=att?Math.max(0,1-(D.refused+D.spills+D.missing)/att):1;
  const a=Math.round(40*acc),b=Math.round(30*timely),c=Math.round(30*complete);return{acc,timely,complete,a,b,c,score:a+b+c}}
function renderPerf(pf,net,pass,stars){
  $('eScore').textContent=`Servis puanı: ${pf.score} / 100`;
  const row=(lbl,pts,max,ratio,sub)=>`<div class="row"><div class="top"><span>${lbl}</span><b>${pts} / ${max}</b></div><div class="meter"><i class="${ratio>=.85?'':ratio>=.6?'mid':'low'}" style="width:${Math.round(ratio*100)}%"></i></div><small>${sub}</small></div>`;
  $('eBreak').innerHTML=row('Doğru hazırlık',pf.a,40,pf.acc,D.accN?`Ortalama hazırlık kalitesi %${Math.round(pf.acc*100)}`:'Hiç servis yapılmadı')
    +row('Zamanında servis',pf.b,30,pf.timely,`${D.arrived} müşteriden ${D.left} tanesi beklemekten sıkılıp gitti`)
    +row('Eksiksiz servis',pf.c,30,pf.complete,`${D.refused} beğenilmeyen içecek · ${D.spills} taşırma · ${D.missing} eksik ikram`);
  const why=[];
  if(!pass)why.push(`Kazanç hedefi tutmadı: ${net} / ${L.goal} ₺. Hedefi geçmeden yıldız verilmez.`);
  if(pf.acc<.85&&D.accN)why.push(`Hazırlık kalitesi %${Math.round(pf.acc*100)}. Çizgilere daha yakın dök, doğru tozu ve kahveyi koy, oraleti iyi karıştır, köpüğü kaçırma.`);
  if(D.left)why.push(`${D.left} müşteri beklemekten sıkılıp gitti (−${30-pf.b} puan). Kırmızıya dönen sabır çubuklarına öncelik ver.`);
  if(D.refused)why.push(`${D.refused} içecek beğenilmedi, müşteri parasını vermeden gitti.`);
  if(D.spills)why.push(`${D.spills} kez taşırdın; bırakınca akışın bir an sürdüğünü unutma.`);
  if(D.missing)why.push(`${D.missing} siparişte ikram eksikti.`);
  if(D.staleN)why.push(`${D.staleN} kez bayat çay verdin; puanı etkilemez ama bahşişi yarıya indirir.`);
  if(pass&&stars<3)why.push(stars===1?`2 yıldız için 65 puan gerekiyor, sen ${pf.score} aldın.`:`3 yıldız için 85 puan gerekiyor, sen ${pf.score} aldın.`);
  $('eWhy').className='why'+(stars===3?' ok':'');
  $('eWhy').innerHTML=stars===3?'<b>Kusursuz servis!</b><ul><li>Mahalle senden memnun, usta işi bir gün oldu.</li></ul>':`<b>Yıldız nereden gitti?</b><ul>${why.map(w=>`<li>${w}</li>`).join('')}</ul>`;
}
$('eNext').onclick=()=>{Snd.click();$('end').hidden=true;startLevel(lastRes.pass?lastRes.n+1:lastRes.n)};
$('eShop').onclick=()=>{Snd.click();openShop()};
$('eHome').onclick=()=>{Snd.click();goHome()};
$('bCopy').onclick=async()=>{const t=$('shareTx');try{await navigator.clipboard.writeText(t.value);$('bCopy').textContent='Kopyalandı!'}catch(e){t.select();$('bCopy').textContent='Metni seçip kopyala'}};

/* ---------- duraklat ---------- */
function syncToggles(){$('paSfx').classList.toggle('off',!Snd.sfx);$('paAmb').classList.toggle('off',!Snd.amb)}
function pauseGame(){if(!D||!D.running||paused)return;paused=true;Voice.hush();chat.busy=false;if(D.pour)D.pour.hold=false;Snd.pour(0);Snd.ambient(false);syncToggles();$('pause').hidden=false}
function resume(){paused=false;$('pause').hidden=true;Snd.ambient(true);last=performance.now()}
$('bPause').onclick=()=>{Snd.click();pauseGame()};
$('paGo').onclick=()=>{Snd.click();resume()};
$('paSfx').onclick=()=>{Snd.setSfx(!Snd.sfx);syncToggles();Snd.click()};
$('paAmb').onclick=()=>{Snd.setAmb(!Snd.amb);syncToggles();Snd.click()};
$('paRestart').onclick=()=>{Snd.click();$('pause').hidden=true;paused=false;closePour();D.running=false;startLevel(L.n)};
$('paHome').onclick=()=>{Snd.click();goHome()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});


/* ---------- kilitler, eğitim, seviye haritası, demo ---------- */
const DCOL={buzcay:'#b8662a',adacayi:'#a8b26a',boza:'#d9b46a',cay:'#b5401c',oralet:'#c9352a',kahve:'#4a2c18',limonata:'#f2dc5d',ayran:'#f7f5ee',gazoz:'#cfe6b8',sahlep:'#efe2c6',ihlamur:'#cdb560'};
let icN=0;
function unlIcon(n){const u=UNL[n];if(!u)return seasonIcon(seasonOf(n));const k=u.k,id='ic'+(++icN);
  if(DCOL[k]){const vb={lale:'43 36 36 38',uzun:'44 31 34 38',kupa:'45 50 36 34',kahve:'42 50 40 36'}[VES[k]==='kahve'||k==='kahve'?'kahve':VES[k]];return`<svg viewBox="${vb}" aria-hidden="true">${vesselG(id,DCOL[k],k).replace(/y="44"/,'y="8"')}</svg>`}
  if(k==='simit'||k==='ramazan')return exIcon(k==='simit'?'simit':'gullac');
  const S={fal:'<circle cx="24" cy="24" r="17" fill="#6b3b8f"/><path d="M15 27h18l-2 7q-1 3-4 3h-6q-3 0-4-3z" fill="#fbf7f2"/><path d="M14 27q10-6 20 0" fill="#3b2314"/><path d="M24 9l1.6 3.4 3.7.5-2.7 2.6.6 3.7-3.2-1.8-3.2 1.8.6-3.7-2.7-2.6 3.7-.5z" fill="#ffd24a"/>',
    grup2:'<circle cx="16" cy="18" r="7" fill="#e0b48a"/><path d="M5 40q0-12 11-12t11 12z" fill="#3e6ea8"/><circle cx="32" cy="18" r="7" fill="#c99a70"/><path d="M21 40q0-12 11-12t11 12z" fill="#b5401c"/>',
    grup3:'<circle cx="11" cy="20" r="6" fill="#e0b48a"/><path d="M2 40q0-11 9-11t9 11z" fill="#3e6ea8"/><circle cx="24" cy="16" r="6.5" fill="#c99a70"/><path d="M14 40q0-13 10-13t10 13z" fill="#5d8a3a"/><circle cx="37" cy="20" r="6" fill="#f0c9a0"/><path d="M28 40q0-11 9-11t9 11z" fill="#b5401c"/>',
    rush:'<circle cx="24" cy="25" r="16" fill="#fbf7f2" stroke="#b5401c" stroke-width="3"/><path d="M24 15v10l7 4" fill="none" stroke="#2a0b06" stroke-width="3" stroke-linecap="round"/><path d="M8 10l5 4M40 10l-5 4" stroke="#ffd24a" stroke-width="3" stroke-linecap="round"/>',
    mac:'<circle cx="24" cy="24" r="17" fill="#fbf7f2" stroke="#2a0b06" stroke-width="2"/><path d="M24 15l6 4.5-2.3 7h-7.4L18 19.5z" fill="#2a0b06"/><path d="M24 15V8M30 19.5l6-3M27.7 26.5l4.5 5.5M20.3 26.5l-4.5 5.5M18 19.5l-6-3" stroke="#2a0b06" stroke-width="2"/>',
    vip:'<path d="M8 34l3-18 8 9 5-13 5 13 8-9 3 18z" fill="#ffd24a" stroke="#a8730d" stroke-width="2" stroke-linejoin="round"/><rect x="8" y="34" width="32" height="5" rx="2" fill="#e0a21a"/>'}[k];
  return`<svg viewBox="0 0 48 48" aria-hidden="true">${S}</svg>`}
function seasonIcon(sea){const S={ilkbahar:'<circle cx="24" cy="24" r="6" fill="#ffd24a"/>'+[0,72,144,216,288].map(a=>`<ellipse cx="24" cy="12" rx="6" ry="8" fill="#f6b6c8" transform="rotate(${a} 24 24)"/>`).join('')+'<circle cx="24" cy="24" r="5" fill="#ffd24a"/>',
  yaz:'<circle cx="24" cy="24" r="9" fill="#ffc83a"/>'+[0,45,90,135,180,225,270,315].map(a=>`<rect x="22.5" y="5" width="3" height="7" rx="1.5" fill="#ffc83a" transform="rotate(${a} 24 24)"/>`).join(''),
  sonbahar:'<path d="M24 6q14 8 10 22-4 10-10 14-6-4-10-14-4-14 10-22z" fill="#d9772b"/><path d="M24 12v32" stroke="#7a3d12" stroke-width="2"/>',
  kis:[0,60,120].map(a=>`<path d="M24 6v36M18 11l6 5 6-5M18 37l6-5 6 5" stroke="#cfe8ff" stroke-width="3" fill="none" stroke-linecap="round" transform="rotate(${a} 24 24)"/>`).join(''),
  ramazan:'<path d="M28 6a18 18 0 1 0 0 36a21 21 0 0 1 0-36z" fill="#ffd24a"/><path d="M36 16l1.3 2.8 3 .4-2.2 2 .6 3-2.7-1.5-2.7 1.5.6-3-2.2-2 3-.4z" fill="#ffd24a"/>'}[sea];
  return`<svg viewBox="0 0 48 48" aria-hidden="true">${S}</svg>`}

let tutN=1,tutCtx='start',midT=null;
const unlOfDrink=k=>+(Object.keys(UNL).find(n=>UNL[n].k===k)||0);
function openTut(n,ctx){tutN=n;tutCtx=ctx;const u=UNL[n];if(!u)return;
  const isDr=!!DRINK_AT[u.k];$('tKick').textContent=ctx==='mid'?'Yeni içecek! Önce nasıl yapıldığını gör':ctx==='start'&&!save.seen[n]?(n===1?'Hoş geldin usta!':isDr?'Tebrikler! Yeni içecek açıldı':'Tebrikler! Yeni kilit açıldı'):`Seviye ${n} · ${SEASONS[seasonOf(n)].ad}`;
  $('tIcon').innerHTML=unlIcon(n);$('tTitle').textContent=u.ad;$('tLead').textContent=u.lead;
  $('tSteps').innerHTML=u.steps.map(x=>`<li>${x}</li>`).join('');
  $('tDemo').hidden=!u.demo;$('tDemo').textContent='▶ Nasıl yapılır? Demoyu izle';
  $('tGo').textContent=ctx==='map'?`Seviye ${n}'i oyna`:ctx==='mid'?'Anladım, servise dön':'Anladım, başla';$('tBack').hidden=ctx!=='map';
  $('tut').hidden=false;if(ctx==='start'&&!save.seen[n]){Snd.fanfare()}}
$('tGo').onclick=()=>{Snd.click();save.seen[tutN]=1;persist();$('tut').hidden=true;if(tutCtx==='map')startLevel(tutN);else if(tutCtx==='mid'){paused=false;const t=midT;midT=null;if(t&&D&&D.running&&t.st==='wait'&&!D.pour)openPour(t)}else $('intro').hidden=false};
$('tBack').onclick=()=>{Snd.click();$('tut').hidden=true;openMap()};
$('tDemo').onclick=()=>{Snd.click();runDemo(tutN)};

function openMap(){const top=Math.max(20,save.level+4),cur=save.level;let h='';
  for(let n=1;n<=top;n++){const sea=seasonOf(n),open=n<=cur,u=UNL[n],st=save.stars[n]||0;
    h+=`<button class="lvc ${open?'':'lock'}${n===cur?' cur':''} s-${sea}" data-n="${n}" ${open?'':'aria-disabled="true"'}><span class="lvn">${n}</span><span class="lvs">${SEASONS[sea].kisa}</span><span class="lvi">${unlIcon(n)}</span><b>${u?u.ad:rankAt(n)?'Unvan: '+rankAt(n):n>24?'Usta günü':'Daha zorlu gün'}</b><span class="lvst">${open?(n===cur?'Sıradaki':'★'.repeat(st)+'<s>'+'★'.repeat(3-st)+'</s>'):'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg> Kilitli'}</span></button>`}
  $('mList').innerHTML=h;$('map').hidden=false;const c=$('mList').querySelector('.cur');if(c)c.scrollIntoView({block:'center'})}
$('mList').addEventListener('click',e=>{const b=e.target.closest('.lvc');if(!b)return;const n=+b.dataset.n;
  if(b.classList.contains('lock')){Snd.warn&&Snd.warn();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');toast(`Seviye ${n} kilitli. Önce Seviye ${save.level}'i geç!`);return}
  Snd.click();$('map').hidden=true;if(UNL[n])openTut(n,'map');else startLevel(n)});
$('mClose').onclick=()=>{Snd.click();$('map').hidden=true};
$('mFirst').onclick=()=>{Snd.click();$('map').hidden=true;if(UNL[1])openTut(1,'map');else startLevel(1)};
let resetArm=0;$('mReset').onclick=()=>{Snd.click();if(Date.now()-resetArm>4000){resetArm=Date.now();$('mReset').textContent='Emin misin? Yıldızlar silinir, dükkân ve para kalır · tekrar dokun';return}
  resetArm=0;save.level=1;save.stars={};save.seen={};persist();$('mReset').textContent='İlerlemeyi sıfırla';openMap();renderHome();toast('Baştan başladın: Seviye 1')};

/* demo: hayalet el sırayla dokunur, basılı tutar */
const DM={on:false,cancel:false,synth:false,prevD:null};
const dWait=ms=>new Promise((res,rej)=>{const t0=performance.now();(function f(){if(DM.cancel)return rej('iptal');if(performance.now()-t0>=ms)return res();requestAnimationFrame(f)})()});
const dUntil=(fn,max=15000)=>new Promise((res,rej)=>{const t0=performance.now();(function f(){if(DM.cancel)return rej('iptal');if(fn()||performance.now()-t0>max)return res();requestAnimationFrame(f)})()});
function ghost(x,y,press){const g=$('ghost');g.hidden=false;g.style.transform=`translate(${x-26}px,${y-26}px)`;g.classList.toggle('press',!!press)}
function cap(t){$('demoCap').textContent=t}
async function dTap(k,times=1){for(let i=0;i<times;i++){const b=document.querySelector(`#tray [data-k="${k}"]`);if(!b)return;const r=b.getBoundingClientRect();ghost(r.left+r.width/2,r.top+r.height/2);await dWait(i?260:650);
  ghost(r.left+r.width/2,r.top+r.height/2,true);DM.synth=true;b.click();DM.synth=false;await dWait(170);ghost(r.left+r.width/2,r.top+r.height/2)}await dWait(250)}
async function dHold(stop){const p=D.pour,x=cx,y=yOf(.42);ghost(x,y);await dWait(500);ghost(x,y,true);p.down=true;pressPour();
  await dUntil(()=>stop(p)||p.phase==='gap');p.hold=false;p.down=false;ghost(x,y)}
async function dTapGlass(n,gap=130){const x=cx,y=yOf(.42);for(let i=0;i<n;i++){if(D.pour.phase!=='stir')break;ghost(x,y,true);pressPour();await dWait(70);ghost(x,y);await dWait(gap)}}
const lvAt=p=>levelOf(p.vol+(p.ice||0));
async function demoScript(kind){const p=D.pour,c=p.t.c;
  for(const e of c.ex){cap(`Önce tepsiden ${EXTRA[e].ad} koy`);await dTap(e)}
  const fill=q=>levelOf(q.vol+(q.ice||0)+q.flow*.085)>=fT()-.01;
  if(kind==='cay'){cap('Basılı tut: demliği kesik çizgiye dök');await dHold(q=>levelOf(q.vol+q.flow*.085)>=levelOf(c.d)-.01);await dUntil(()=>p.phase==='p2');cap('Şimdi su: dolum çizgisine gelince bırak');await dHold(fill)}
  else if(kind==='oralet'){cap(`${c.fl.ad} tozundan 2 kaşık koy`);await dTap('toz_'+c.fl.k,2);cap('Basılı tut, suyu dök');await dHold(fill);await dUntil(()=>p.phase==='stir');cap('Hızlı hızlı dokun, karıştır!');await dTapGlass(12)}
  else if(ICE(kind)){cap(`Siparişteki gibi ${c.buz} buz koy`);await dTap('buz',c.buz);if(c.nane){cap('Nane de istiyor');await dTap('nane')}if(c.limon){cap('Limon da istiyor');await dTap('limon')}cap(kind==='buzcay'?'Basılı tut, demlikten dök. Buz yer kaplar!':'Basılı tut, sürahiden dök. Buz yer kaplar!');await dHold(fill)}
  else if(kind==='ayran'){cap('Basılı tut, ayranı dök');await dHold(fill);await dUntil(()=>p.phase==='stir');cap('Hızlı hızlı dokun, köpürt!');await dTapGlass(12)}
  else if(kind==='gazoz'){cap('Kısa kısa bas, yavaş dök');const x=cx,y=yOf(.42);ghost(x,y);await dWait(500);p.down=true;pressPour();
    const pr=()=>levelOf(p.vol+p.flow*.085)>=fT()-.012;
    while(D.pour&&p.phase==='p2'&&!pr()){ghost(x,y,true);p.hold=true;p.holdT=Math.min(p.holdT,.1);const t0=performance.now(),len=levelOf(p.vol)>fT()-.18?200:380;await dUntil(()=>pr()||p.vol+p.foam>.93||performance.now()-t0>len);p.hold=false;ghost(x,y);cap('Köpük insin, sonra devam');await dWait(320);cap('Kısa kısa bas, yavaş dök')}
    p.hold=false;p.down=false;cap('Köpük inince tamam!')}
  else if(TOPK(kind)){cap(kind==='boza'?'Basılı tut, bozayı dök: koyu akar':'Basılı tut, sahlebi dök');await dHold(fill);await dUntil(()=>p.phase==='top');await dWait(500);const T=CIN_T(c);cap(`${c.tarcin===2?'Bol':'Az'} tarçın: fincanın üstünde basılı tut`);
    const x=cx,y=yOf(levelOf(p.vol))-30;ghost(x,y);await dWait(500);ghost(x,y,true);p.px=x;pressPour();await dUntil(()=>p.cinA>=T-.015);p.sh=false;p.relT=performance.now();ghost(x,y);cap('Yeşilde bıraktın: tarçınlık yerine konur');$('ghost').hidden=true;await dUntil(()=>p.phase!=='top')}
  else if(STEEPK(kind)){cap(kind==='adacayi'?'Adaçayı yaprağı at':'Bir dal ıhlamur at');await dTap(kind);cap('Basılı tut, sıcak suyu dök');await dHold(fill);await dUntil(()=>p.phase==='steep');cap('Demlenmesini bekle… yeşile gelince servis et');await dUntil(()=>p.steep>=(kind==='adacayi'?.5:.56));await dTap('servis')}
  else if(kind==='kahve'){cap('2 kaşık kahve koy');await dTap('kahve',2);if(c.sugar){cap(`${c.sub}: ${c.sugar} şeker`);await dTap('seker',c.sugar)}cap('Basılı tut, pişir. Köpük çizgiye gelince bırak');await dHold(q=>q.fl+q.heat*q.heat*.5*q.rate*(save.up.bakir?.85:1)*(save.up.cezve?.8:1)*.15>=KOP-.005)}
  $('ghost').hidden=true;await dUntil(()=>!D||!D.demo,8000)}
function runDemo(n){const u=UNL[n];if(!u||!u.demo||DM.on)return;
  const kind=['simit','ramazan'].includes(u.demo)?'cay':u.demo;DM.prevL=L;L=LV(n);if(u.demo==='ramazan')L.season='ramazan';else if(L.season==='ramazan')L.season=seasonOf(n)==='ramazan'?'ilkbahar':seasonOf(n);
  const c=makeOrder(kind);c.ex=u.demo==='simit'?['simit']:u.demo==='ramazan'?['gullac']:u.demo==='kahve'?['su']:[];
  if(kind==='limonata'){c.buz=2;c.nane=true;c.sub='2 buz · naneli'}
  if(kind==='buzcay'){c.buz=2;c.limon=true;c.sub='2 buz · limonlu'}
  if(kind==='boza')c.ex=['leblebi'];
  c.name='Demo · Hasan Abi';c.look={hair:'kel',must:1,skin:'#e0b48a',shirt:'#3e6ea8'};
  DM.on=true;DM.cancel=false;DM.prevD=D;
  D={demo:true,running:false,tables:[],clean:9,dirty:0,pot:{serv:9,fresh:1},pour:null,t:0,len:999,combo:0,nazarUsed:true};
  $('tut').hidden=true;const t={i:-1,c,party:[c],pat:1,patMax:1,st:'wait',given:[]};
  openPour(t);D.pour.rate=1;$('pour').classList.add('demo');$('demoSkip').hidden=false;cap('');
  demoScript(kind).catch(()=>{}).finally(()=>demoEnd())}
function demoDone(p){D.demoQ=p.q;D.demo=false}
function demoEnd(){if(!DM.on)return;const q=D&&D.demoQ;DM.on=false;DM.cancel=false;closePour();$('pour').classList.remove('demo');$('ghost').hidden=true;$('demoSkip').hidden=true;cap('');
  D=DM.prevD;L=DM.prevL;openTut(tutN,tutCtx);$('tKick').textContent=q!=null?`Demo bitti · kalite %${Math.round(q*100)} · sıra sende!`:'Sıra sende!';$('tDemo').textContent='▶ Demoyu tekrar izle'}
$('demoSkip').onclick=e=>{e.stopPropagation();Snd.click();DM.cancel=true};

function fitTables(){const el=$('tables');if(!D||!D.tables||screen!=='game')return;const sc=$('scene'),n=D.tables.length;
  const Wd=sc.clientWidth-16,Hh=sc.clientHeight-$('wall').getBoundingClientRect().height-18,rowH=L.groups?214:190,colW=L.groups?178:168;let best={z:0,c:2};
  for(const c of [2,3,4]){if(c>n)break;const r=Math.ceil(n/c),z=Math.min(1,Wd/(c*colW),Hh/(r*rowH));if(z>best.z+.03)best={z,c}}
  const cap=L.n>=15?.86:L.n>=12?.92:L.n>=8?.96:1,z=Math.max(.55,Math.min(best.z,cap));
  el.style.gridTemplateColumns=`repeat(${best.c},minmax(0,1fr))`;el.style.zoom=z;el.style.gridAutoRows=`minmax(${Math.round(rowH*.78)}px,${rowH}px)`;el.dataset.z=z.toFixed(2)}
addEventListener('resize',()=>{if(D&&D.running)fitTables()});
let last=performance.now();
function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  if(D&&D.demo){if(D.pour)pourTick(dt)}
  else if(D&&D.running&&!paused){if(D.pour)pourTick(dt);if(D)dayTick(dt);if(D&&D.running)Snd.ambTick(dt,{tavla:!!save.deco.tavla})}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on')}
  requestAnimationFrame(tick)}

/* Android geri tuşu ve uygulama arka plana geçince (app.js çağırır) */
window.CO={pause(){pauseGame()},back(){
  const vis=id=>{const e=$(id);return e&&!e.hidden};
  if(DM.on){DM.cancel=true;return true}
  if(vis('falOv'))return true;
  if(vis('tut')){$(tutCtx==='map'?'tBack':'tGo').click();return true}
  for(const [o,b] of [['map','mClose'],['shop','sClose'],['how','howClose'],['inst','instClose']])if(vis(o)){$(b).click();return true}
  if(vis('pause')){$('paGo').click();return true}
  if(vis('end')){$('eHome').click();return true}
  if(vis('intro')){goHome();return true}
  if(screen==='game'&&D&&D.running){pauseGame();return true}
  if(screen==='game'){goHome();return true}
  return false}};
/* Android geri tuşu (Play uygulaması / ana ekrana eklenmiş hâl): geçmişe bir kayıt koyup geri basışı yakala */
if(!APP&&(TWA||matchMedia('(display-mode: standalone)').matches)){let trap=false;
  const arm=()=>{if(trap)return;try{history.pushState({co:1},'');trap=true}catch(e){}};
  document.addEventListener('pointerdown',arm,true);
  addEventListener('popstate',()=>{if(!trap)return;trap=false;let h=false;try{h=window.CO.back()}catch(e){}
    if(h)arm()});}
try{if(!APP&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{})}catch(e){}
requestAnimationFrame(tick);
})();
