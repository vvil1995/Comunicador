'use strict';
// Independent cache, so application updates and board backups never delete the voice.
const PiperVoice=(()=>{
 const CACHE='comunicador-piper-davefx-v1',base=new URL('./piper-assets/',location.href);
 let manifestPromise,installing,worker,context,source,request=0,pending=new Map(),sequence=0;
 const manifest=()=>manifestPromise||(manifestPromise=fetch('./piper-assets.json').then(r=>{if(!r.ok)throw Error('No se pudo leer el catálogo');return r.json()}).catch(e=>{manifestPromise=null;throw e}));
 const asset=name=>new URL(name,base).href;
 const supported=()=>!!(window.isSecureContext&&window.Worker&&window.WebAssembly&&window.BigInt64Array&&window.caches&&navigator.serviceWorker&&window.crypto?.subtle&&(window.AudioContext||window.webkitAudioContext));
 async function installed(){
  if(!supported())return false;
  try{const c=await caches.open(CACHE),m=await manifest();return (await Promise.all(Object.keys(m).map(n=>c.match(asset(n))))).every(Boolean)}catch{return false}
 }
 async function controlled(){
  if(navigator.serviceWorker.controller)return;
  await navigator.serviceWorker.ready;
  if(navigator.serviceWorker.controller)return;
  await new Promise((resolve,reject)=>{let timer;const changed=()=>{clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',changed);resolve()};navigator.serviceWorker.addEventListener('controllerchange',changed,{once:true});timer=setTimeout(()=>{navigator.serviceWorker.removeEventListener('controllerchange',changed);reject(Error('Recarga la aplicación y vuelve a intentar.'))},5000);if(navigator.serviceWorker.controller)changed()})
 }
 async function install(report=()=>{}){
  if(!supported())throw Error('Este navegador no es compatible con la voz Piper.');
  if(installing)return installing;
  installing=(async()=>{
   await controlled();const m=await manifest(),cache=await caches.open(CACHE);
   const total=Object.values(m).reduce((a,v)=>a+v.bytes,0);let done=0;
   for(const [name,v] of Object.entries(m)){
    if(await cache.match(asset(name))){done+=v.bytes;report(done,total);continue}
    const res=await fetch(v.url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(180000)});
    if(!res.ok)throw Error('No se pudo descargar '+name);
    const data=await res.arrayBuffer();
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
    if(data.byteLength!==v.bytes||hash!==v.hash)throw Error('El archivo '+name+' no coincide con la versión verificada.');
    await cache.put(asset(name),new Response(data,{headers:{'Content-Type':v.type}}));done+=v.bytes;report(done,total);
   }
   try{await navigator.storage?.persist?.()}catch{}
  })().finally(()=>{installing=null});
  return installing
 }
 function resetWorker(error){if(worker)worker.terminate();worker=null;for(const p of pending.values()){clearTimeout(p.timer);p.reject(error)}pending.clear()}
 function getWorker(){
  if(worker)return worker;worker=new Worker('./piper-worker.js');
  worker.onmessage=e=>{const {id,error}=e.data,p=pending.get(id);if(!p)return;pending.delete(id);clearTimeout(p.timer);if(error)p.reject(Error(error));else p.resolve(e.data)};
  worker.onerror=()=>resetWorker(Error('El motor Piper no se pudo iniciar.'));
  return worker
 }
 function synth(text,rate){
  const w=getWorker(),id=++request;
  return new Promise((resolve,reject)=>{const timer=setTimeout(()=>resetWorker(Error('La síntesis tarda demasiado.')),60000);pending.set(id,{resolve,reject,timer});w.postMessage({id,text,rate})})
 }
 function stop(){sequence++;if(source){try{source.stop()}catch{}source=null}if(pending.size)resetWorker(Error('Reproducción cancelada.'))}
 async function speak(text,rate,report=()=>{}){
  stop();const current=sequence;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)throw Error('Audio no compatible');
  context=context||new Audio();const resumed=context.resume();await resumed;
  if(context.state!=='running')throw Error('Activa el sonido del navegador y vuelve a probar.');
  if(!await installed())throw Error('La voz Piper no está descargada.');
  await controlled();if(current!==sequence)return false;
  report('Preparando voz Piper…');
  let result;try{result=await synth(text,rate)}catch(e){if(current!==sequence)return false;throw e}
  if(current!==sequence)return false;
  if(!result.pcm.length||!result.pcm.some(v=>Number.isFinite(v)&&Math.abs(v)>0.001))throw Error('La voz generada está vacía.');
  const buffer=context.createBuffer(1,result.pcm.length,result.rate);buffer.copyToChannel(result.pcm,0);
  source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);source.start();
  report('Voz masculina Piper · '+(result.synthMs/1000).toFixed(1)+' s de síntesis.');
  return true
 }
 return {supported,installed,install,speak,stop};
})();
