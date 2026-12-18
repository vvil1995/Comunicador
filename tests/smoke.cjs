const vm=require('vm'), fs=require('fs'), assert=require('node:assert/strict');
class Node {constructor(){this.children=[];this.style={setProperty(){}};this.dataset={};this.textContent='';this.value='';this.disabled=false;this.open=false}append(...x){this.children.push(...x)}prepend(...x){this.children.unshift(...x)}replaceChildren(...x){this.children=x}setAttribute(){}querySelector(){return null}showModal(){this.open=true}close(){this.open=false}focus(){}}
const nodes={};const document={getElementById:id=>nodes[id]??=new Node(),createElement:()=>new Node()};let persisted, utterance;const db={transaction(){const tx={objectStore(){return {get(){const req={};queueMicrotask(()=>{req.result=persisted;req.onsuccess()});return req},put(v){persisted=v;queueMicrotask(()=>tx.oncomplete())}}}};return tx}};
let availableVoices=[{lang:'es-ES',localService:true,voiceURI:'test',name:'Test'}],voiceChanged;
const speechSynthesis={getVoices:()=>availableVoices,addEventListener(name,fn){if(name==='voiceschanged')voiceChanged=fn},cancel(){},speak(u){utterance=u}};const context=vm.createContext({document,window:{speechSynthesis,SpeechSynthesisUtterance:function(){}},speechSynthesis,SpeechSynthesisUtterance:function(s){this.text=s},indexedDB:{open(){const r={};queueMicrotask(()=>{r.result=db;r.onsuccess()});return r}},navigator:{},crypto:require('crypto').webcrypto,console,confirm:()=>true,AbortSignal,URL,Blob,setTimeout});
for(const f of ['pictos.js','starter.js','app.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f});
function run(s){return vm.runInContext(s,context)}
(async()=>{await new Promise(r=>setTimeout(r,20));assert.equal(run('board().cells.length'),66);assert.equal(run('Object.keys(data.boards).length'),16);assert.equal(run('valid(data)'),true);run('tap(0);tap(board().cells.findIndex(t=>t?.label==="Quiero"));tap(board().cells.findIndex(t=>t?.label==="Bebidas"));tap(0)');assert.equal(run('phrase.map(t=>t.label).join(" ")'),'Yo Quiero Agua');run('speak(phrase)');assert.equal(utterance.text,'Yo Quiero Agua');run('$("backspace").onclick()');assert.equal(run('phrase.length'),2);run('$("clear").onclick()');assert.equal(run('phrase.length'),0);run('editing=true;organizing=true;swap(0,8)');assert.equal(run('board().cells[8].label'),'Agua');run('$("undo").onclick()');assert.equal(run('board().cells[0].label'),'Agua');run('board().cells[20]={label:"Horchata",say:"Horchata",type:"word",symbol:"🥛",color:"#ffffff"};changed()');await run('saveQueue');assert.equal(persisted.boards.group2.cells[20].label,'Horchata');assert.equal(run('valid(JSON.parse(JSON.stringify(data)))'),true);assert.equal(run('valid({version:1,boards:{}})'),false);assert.equal(run('(()=>{const d=copy(data);d.boards.root.cells[0]={type:"folder",label:"loop",say:"loop",symbol:"x",color:"#ffffff",target:"root"};return valid(d)})()'),false);// Automatic voice selection must prioritize identifiable young/male voices,
 // ignore remote/other-language voices and respect existing manual choices.
 availableVoices=[
 {lang:'es-ES',localService:true,voiceURI:'female',name:'Female joven',default:true},
 {lang:'es-ES',localService:true,voiceURI:'male',name:'Jorge'},
 {lang:'es-MX',localService:true,voiceURI:'young',name:'Spanish young male'},
 {lang:'es-ES',localService:false,voiceURI:'remote',name:'Spanish young male'},
 {lang:'en-US',localService:true,voiceURI:'english',name:'Young male'}
 ];
 assert.equal(run('chooseVoice().voiceURI'),'young');
 assert.equal(run('chooseVoice("female").voiceURI'),'female');
 assert.equal(run('chooseVoice("unavailable").voiceURI'),'young');
 assert.equal(run('voices().length'),3);
 run('speak([{say:"Hola"}],{voice:"male",rate:.9,pitch:1.1})');
 assert.equal(utterance.voice.voiceURI,'male');assert.equal(utterance.rate,.9);assert.equal(utterance.pitch,1.1);
 assert.equal(run('data.settings.voice'),'');
 run('data.settings.voice="saved-but-missing"; settings()');
 let selector=nodes.dialogBody.children.find(x=>x.children?.some(c=>c.value==='saved-but-missing'));
 assert.equal(selector.value,'saved-but-missing');
 availableVoices.push({lang:'es-ES',localService:true,voiceURI:'saved-but-missing',name:'Pablo'});
 voiceChanged();assert.equal(selector.value,'saved-but-missing');
 assert.ok(selector.children.some(c=>c.value==='saved-but-missing'&&c.textContent.includes('Pablo')));
 run('close()');availableVoices=[{lang:'es-ES',localService:false,voiceURI:'remote',name:'Remote'}];
 assert.equal(run('chooseVoice()'),null);
 utterance=null;run('speak([{say:"Privado"}])');assert.equal(utterance,null);
 assert.ok(nodes.status.textContent.includes('voz local'));
 console.log('PASS: automatic young/male ranking, Spanish local-only, stored choice, fallback, live selector refresh, speech preview settings and no network voice');
 console.log('PASS: 66 cells, 16 boards, validated starter, folder navigation, phrase, Spanish speech dispatch (mock), deleting, organization, undo, local save (mock), backup validation, invalid backup and cycle rejection')})().catch(e=>{console.error(e);process.exit(1)});
