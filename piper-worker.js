'use strict';
// Piper VITS inference + eSpeak phonemization; all resources are cached locally.
const base=new URL('./piper-assets/',self.location.href);
let session,config,phonemeData,phonemeWasm;
async function load(name,method='arrayBuffer'){
 const r=await fetch(new URL(name,base));if(!r.ok)throw Error('Missing local asset '+name);return r[method]();
}
async function initialize(){
 importScripts(new URL('ort.js',base).href,new URL('piper_phonemize.js',base).href);
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=base.href;
 config=await load('model.json','json');
 phonemeData=await load('piper_phonemize.data');phonemeWasm=await load('piper_phonemize.wasm');
 session=await ort.InferenceSession.create(await load('model.onnx'),{executionProviders:['wasm']});
}
async function phonemes(text){
 let ids;const m=await createPiperPhonemize({noInitialRun:true,
 wasmBinary:phonemeWasm,getPreloadedPackage:()=>phonemeData.slice(0),
 locateFile:name=>new URL(name,base).href,
 print:line=>{try{const result=JSON.parse(line);if(Array.isArray(result.phoneme_ids))ids=result.phoneme_ids}catch{}},
 printErr:()=>{}});
 m.callMain(['-l',config.espeak.voice,'--input',JSON.stringify([{text}]),'--espeak_data','/espeak-ng-data']);
 if(!ids?.length)throw Error('No phonemes');return ids;
}
function chunks(text){
 const words=text.trim().split(/\s+/),out=[];let current='';
 for(const word of words){if(current&&current.length+word.length>130){out.push(current);current=''}if(word.length>130){if(current)out.push(current);current='';for(let i=0;i<word.length;i+=130)out.push(word.slice(i,i+130))}else current+=(current?' ':'')+word}
 if(current)out.push(current);return out;
}
async function synth(text,rate){
 const pieces=[];let total=0;
 for(const part of chunks(text)){
  const ids=await phonemes(part);
  const lengths=BigInt64Array.of(BigInt(ids.length));
  const feeds={input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:new ort.Tensor('int64',lengths,[1]),scales:new ort.Tensor('float32',Float32Array.of(config.inference.noise_scale,config.inference.length_scale/rate,config.inference.noise_w),[3])};
  const result=await session.run(feeds);
  const pcm=new Float32Array(result.output.data);pieces.push(pcm);total+=pcm.length;
  for(const tensor of [...Object.values(feeds),...Object.values(result)])tensor.dispose?.();
 }
 const pcm=new Float32Array(total);let offset=0;for(const piece of pieces){pcm.set(piece,offset);offset+=piece.length}
 return pcm;
}
let queue=Promise.resolve();
self.onmessage=e=>{const {id,text,rate}=e.data;queue=queue.catch(()=>{}).then(async()=>{
 try{const start=performance.now();if(!session)await initialize();const ready=performance.now();const pcm=await synth(text,Math.max(.5,Math.min(2,rate||1)));self.postMessage({id,pcm,rate:config.audio.sample_rate,loadMs:ready-start,synthMs:performance.now()-ready},[pcm.buffer])}
 catch(error){self.postMessage({id,error:String(error.message||error)})}
})};
