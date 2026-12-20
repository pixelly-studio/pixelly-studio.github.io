/* Çay Ocağı — tanıtım sayfası: ana ekrana ekleme ve çevrimdışı önbellek */
{
  let deferred=null;
  const note=document.getElementById('instNote');
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  async function install(){
    if(deferred){deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null;return}
    let inFrame=false;try{inFrame=window.top!==window}catch(e){inFrame=true}
    const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    note.hidden=false;
    note.textContent=inFrame?'Önizleme penceresinde ekleme çalışmaz. Siteyi kendi adresinde aç.':ios?'iPhone\'da ekleme Safari\'nin Paylaş menüsünden yapılır: Paylaş → Ana Ekrana Ekle.':'Tarayıcın doğrudan eklemeyi desteklemiyor. Menüden "Ana ekrana ekle"yi seç.';
    document.getElementById('kur').scrollIntoView({block:'start'});
  }
  document.getElementById('installBtn').addEventListener('click',install);
  document.getElementById('installBtn2').addEventListener('click',install);
  if(standalone){document.getElementById('installBtn').hidden=true}
  try{if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
