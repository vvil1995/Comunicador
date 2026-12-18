'use strict';
const $=id=>document.getElementById(id);
const dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('comunicador-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('data');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
let data=starter(), path=['root'], phrase=[], editing=false, organizing=false, selected=-1, undoStack=[], ready=false, saveQueue=Promise.resolve();
const board=()=>data.boards[path.at(-1)];
const msg=text=>$('status').textContent=text;
const copy=o=>JSON.parse(JSON.stringify(o));
const uuid=()=>crypto.randomUUID?.()||'b'+Date.now()+Math.random().toString(36).slice(2);
async function dbGet(){const db=await dbPromise;return new Promise((res,rej)=>{const r=db.transaction('data').objectStore('data').get('state');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
function save(){const snapshot=copy(data);saveQueue=saveQueue.catch(()=>{}).then(async()=>{const db=await dbPromise;await new Promise((res,rej)=>{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(snapshot,'state');tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)});msg('Cambios guardados en este dispositivo.')}).catch(()=>msg('No se pudo guardar. Exporta una copia antes de cerrar.'));return saveQueue}
function mutation(){undoStack.push(copy(data));if(undoStack.length>20)undoStack.shift()}
function changed(){save();render()}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function btn(text,fn,cls){const n=el('button',cls,text);n.type='button';n.onclick=fn;return n}
function icon(tile){if(tile.image){const img=el('img');img.alt='';img.src=tile.image;img.onerror=()=>img.replaceWith(el('span','symbol',tile.symbol||'◻'));return img}return el('span','symbol',tile.symbol||'◻')}
function renderPhrase(){const p=$('phrase');p.replaceChildren();phrase.forEach(t=>{const c=el('div','chip');c.style.background=t.color||'#e8f1f5';c.append(icon(t),el('span','',t.label));p.append(c)});p.scrollLeft=p.scrollWidth;$('speak').disabled=$('clear').disabled=$('backspace').disabled=!phrase.length}
function render(){const b=board();$('boardName').textContent=b.name;$('catalog').hidden=hasCatalogue(data)&&data.catalogRoot==='root';$('extraCatalog').hidden=!data.catalogExtra||!Object.hasOwn(data.boards,data.catalogExtra);$('back').disabled=path.length===1;$('home').disabled=path.length===1;$('edit').textContent=editing?'🔓 Cerrar edición':'🔒 Editar';$('add').hidden=$('organize').hidden=!editing;$('organizer').hidden=!organizing;$('undo').disabled=!undoStack.length;const g=$('grid');g.className=(editing?'editing ':'')+(organizing?'organizing':'');g.style.setProperty('--cols',b.cols);g.style.setProperty('--rows',b.rows);g.replaceChildren();b.cells.forEach((t,i)=>{const cell=btn('',()=>tap(i),'tile '+(!t?'empty':t.type==='folder'?'folder':'')+(selected===i?' selected':''));cell.dataset.index=i;cell.setAttribute('aria-label',t?(t.type==='folder'?'Carpeta: ':'')+t.label:'Casilla vacía '+(i+1));if(t){cell.style.setProperty('--tile',t.color);cell.append(icon(t),el('span','label',t.label))}else{cell.textContent=editing?'+':'';cell.disabled=!editing}if(organizing){cell.draggable=!!t;cell.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i));cell.ondragover=e=>e.preventDefault();cell.ondrop=e=>{e.preventDefault();const n=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(n)&&n>=0&&n<b.cells.length)swap(n,i)}}g.append(cell)});renderPhrase()}
function tap(i){const t=board().cells[i];if(organizing){if(selected<0){if(t){selected=i;render()}}else{swap(selected,i)}return}if(editing){editTile(i);return}if(!t)return;if(t.type==='folder'){if(data.boards[t.target]&&!path.includes(t.target)){path.push(t.target);render()}}else{phrase.push(copy(t));renderPhrase()}}
function swap(a,b){if(a!==b){mutation();const c=board().cells;[c[a],c[b]]=[c[b],c[a]];selected=-1;changed()}else{selected=-1;render()}}
function navigate(p){path=p;selected=-1;render()}
$('catalog').onclick=()=>{
 if(!ready)return;
 if(!hasCatalogue(data)){
  // No changes to any original board. Only add the complete new library.
  const id=addCatalogue(data);save();navigate(['root',id]);return
 }
 navigate(data.catalogRoot==='root'?['root']:['root',data.catalogRoot])
};
$('extraCatalog').onclick=()=>{if(ready&&data.catalogExtra&&Object.hasOwn(data.boards,data.catalogExtra))navigate(['root',data.catalogExtra])};
$('home').onclick=()=>navigate(['root']);$('back').onclick=()=>navigate(path.slice(0,-1));$('backspace').onclick=()=>{phrase.pop();renderPhrase()};$('clear').onclick=()=>{phrase=[];renderPhrase()};
// The browser does not expose a voice's age or gender. Rank by explicit labels
// and recognizable names, but always let the user hear and choose the voice.
function voiceHint(v){
 const name=(v.name+' '+v.voiceURI).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const female=/\b(female|femenina|femenino|mujer|woman|girl|nina)\b/.test(name);
 const male=!female&&/\b(male|masculina|masculino|hombre|man|boy|nino|chico|jorge|diego|juan|pablo|carlos|miguel|alvaro|raul|javier|antonio|andres|enrique|sergio|rodrigo|mateo|dario|alberto|eduardo|alejandro|gonzalo|felipe|luis|pedro|jose|manuel|jorge)\b/.test(name);
 const young=male&&/\b(young|youth|juvenil|joven|teen|boy|nino|chico)\b/.test(name);
 return {male,young};
}
function voices(){
 const list=window.speechSynthesis?.getVoices?.()||[];
 return list.filter(v=>/^es(?:[-_]|$)/i.test(v.lang)&&v.localService===true)
 .sort((a,b)=>{const score=v=>{const h=voiceHint(v);return (h.young?100:h.male?50:0)+(/^es[-_]ES$/i.test(v.lang)?10:0)+(v.default?1:0)};return score(b)-score(a)||a.name.localeCompare(b.name)});
}
function chooseVoice(preferred='',available=voices()){
 return available.find(v=>v.voiceURI===preferred)||available[0]||null;
}
function speakDevice(items,options=data.settings,report=msg){
 if(!items.length)return;
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){report('Este navegador no ofrece síntesis de voz.');return}
 const voice=chooseVoice(options.voice);
 if(!voice){report('Instala o activa una voz local en español en los ajustes de texto a voz del dispositivo.');return}
 try{
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(items.map(t=>t.say||t.label).join(' '));
  u.lang=voice.lang;u.voice=voice;u.rate=options.rate;u.pitch=options.pitch;
  u.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted')report('No se pudo reproducir la voz. Comprueba los ajustes de audio.')};
  report('Voz: '+voice.name+' ('+voice.lang+').');
  speechSynthesis.speak(u)
 }catch{report('No se pudo reproducir la voz. Comprueba los ajustes de audio.')}
}
let speechRequest=0;
function speak(items,options=data.settings,report=msg){
 const id=++speechRequest;
 if(!items.length)return;
 if(typeof PiperVoice!=='undefined')PiperVoice.stop();
 if(options.engine!=='piper'||typeof PiperVoice==='undefined'){speakDevice(items,options,report);return}
 window.speechSynthesis?.cancel();
 PiperVoice.speak(items.map(t=>t.say||t.label).join(' '),options.rate,report).catch(e=>{
  if(id!==speechRequest)return;
  speakDevice(items,options,text=>report('Piper no disponible: '+e.message+' · '+text))
 });
}
$('speak').onclick=()=>speak(phrase);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{msg('Pantalla completa no disponible en este dispositivo.')}};
const dialog=$('dialog'), body=$('dialogBody');
let refreshVoicePicker=null;
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{if(dialog.open)refreshVoicePicker?.()});
dialog.addEventListener?.('close',()=>{refreshVoicePicker=null});
function open(title){refreshVoicePicker=null;body.replaceChildren(el('h2','',title));if(!dialog.open)dialog.showModal();return body}
function close(){refreshVoicePicker=null;dialog.close()}
function voiceMode(){
 if(!ready){msg('Espera a que se carguen los tableros.');return}
 const p=open('Voz del comunicador'), info=el('p','notice','Comprobando voz Piper…');info.setAttribute('role','status');
 p.append(el('p','notice','Davefx · voz masculina de España. Descarga única de unos 103 MB por Wi-Fi. Las frases se generan en este dispositivo. El tono se controla solo en las voces del sistema.'),info);
 const install=btn('Descargar voz masculina',async()=>{
  install.disabled=true;preview.disabled=true;use.disabled=true;
  try{await PiperVoice.install((done,total)=>{info.textContent='Descargando voz: '+Math.round(done/total*100)+' %'});info.textContent='Voz descargada. Pulsa Probar voz antes de elegirla.';preview.disabled=use.disabled=false;install.hidden=true}
  catch(e){info.textContent=e.message;install.disabled=false}
 },'primary');
 const preview=btn('Probar voz masculina',()=>{
  window.speechSynthesis?.cancel();speechRequest++;PiperVoice.speak('Hola, ¿qué tal? Esta es mi voz. Hoy quiero hablar contigo.',data.settings.rate,text=>info.textContent=text).catch(e=>info.textContent=e.message);
 });
 const use=btn('Usar voz masculina',async()=>{if(!await PiperVoice.installed()){info.textContent='Descarga primero la voz.';return}data.settings.engine='piper';save();info.textContent='Voz masculina activada.';close();msg('Voz masculina Piper activada.');},'primary');
 const system=btn('Usar voz del dispositivo',()=>{speechRequest++;PiperVoice.stop();data.settings.engine='system';save();close();msg('Voz del dispositivo activada.')});
 preview.disabled=use.disabled=true;install.disabled=true;
 p.append(install,preview);actions(p,system,btn('Cerrar',close),use);
 if(!PiperVoice.supported()){info.textContent='Piper no es compatible con este navegador. Puedes seguir utilizando la voz del dispositivo.';return}
 PiperVoice.installed().then(ok=>{install.disabled=false;install.hidden=ok;preview.disabled=use.disabled=!ok;info.textContent=ok?'Voz instalada. Motor actual: '+(data.settings.engine==='piper'?'Piper':'dispositivo'):'Descarga la voz para utilizarla sin conexión.'})
}
$('voiceMode').onclick=voiceMode;
function field(parent,label,value='',type='text'){const id=uuid();const l=el('label','',label);l.htmlFor=id;const input=el('input');input.id=id;input.type=type;input.value=value;parent.append(l,input);return input}
function select(parent,label,options,value){const id=uuid(),l=el('label','',label),s=el('select');l.htmlFor=id;s.id=id;options.forEach(([v,t])=>{const o=el('option','',t);o.value=v;s.append(o)});s.value=value;parent.append(l,s);return s}
function actions(parent,...buttons){const row=el('div','actions');row.append(...buttons);parent.append(row)}
function fail(parent,text){let n=parent.querySelector('.error');if(!n){n=el('p','error notice');n.setAttribute('role','alert');parent.append(n)}n.textContent=text}
function unlock(callback){if(!ready){msg('Espera a que se carguen los tableros.');return}const first=!data.settings.pin;const p=open(first?'Crear PIN de edición':'Desbloquear edición');p.append(el('p','notice',first?'Configura un PIN de 4–12 dígitos para evitar cambios accidentales.':'Introduce el PIN. El modo de comunicación siempre está disponible.'));const pin=field(p,'PIN','','password');pin.inputMode='numeric';const go=()=>{if(first&&!/^\d{4,12}$/.test(pin.value)){fail(p,'Introduce de 4 a 12 dígitos.');return}if(!first&&pin.value!==data.settings.pin){fail(p,'PIN incorrecto.');return}if(first){data.settings.pin=pin.value;save()}close();editing=true;render();callback?.()};pin.onkeydown=e=>{if(e.key==='Enter')go()};actions(p,btn('Cancelar',close),btn(first?'Crear PIN':'Entrar',go,'primary'))}
$('edit').onclick=()=>{if(editing){editing=organizing=false;selected=-1;undoStack=[];render()}else unlock()};
$('keyboard').onclick=()=>{const p=open('Escribir un mensaje');const input=field(p,'Texto');const add=()=>{if(input.value.trim()){phrase.push({label:input.value.trim(),say:input.value.trim(),symbol:'⌨️'});renderPhrase();close()}};input.onkeydown=e=>{if(e.key==='Enter')add()};actions(p,btn('Cancelar',close),btn('Añadir a la frase',add,'primary'));input.focus()};
$('add').onclick=()=>{if(!editing)return;let i=board().cells.indexOf(null);if(i<0){const b=board();if(b.rows>=12||!confirm('Tablero lleno. ¿Añadir una fila sin mover las casillas actuales?'))return;mutation();i=b.cells.length;b.rows++;b.cells.push(...Array(b.cols).fill(null));changed()}editTile(i)};
$('organize').onclick=()=>{if(!editing)return;organizing=true;selected=-1;render()};$('done').onclick=()=>{organizing=false;selected=-1;render()};$('undo').onclick=()=>{if(editing&&undoStack.length){const pin=data.settings.pin;data=undoStack.pop();data.settings.pin=pin;if(!board())path=['root'];selected=-1;changed()}};
function asData(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(blob)})}
async function smallImage(blob){if(!/^image\/(png|jpeg|webp|gif)$/.test(blob.type)||blob.size>15e6)throw Error('Selecciona una imagen PNG, JPG, WEBP o GIF de hasta 15 MB.');const src=await asData(blob);const img=new Image();img.src=src;await img.decode();const scale=Math.min(1,360/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/png')}
function editTile(index){if(!editing)return;const original=board().cells[index], t=original?copy(original):{type:'word',label:'',say:'',symbol:'◻',color:'#ffffff'};const p=open(original?'Editar casilla':'Añadir casilla');
 const label=field(p,'Etiqueta',t.label), say=field(p,'Vocalización (opcional)',t.say), type=select(p,'Tipo',[['word','Pictograma / palabra'],['folder','Carpeta / tablero']],t.type);
 const color=field(p,'Color de fondo',t.color,'color'), symbol=field(p,'Símbolo alternativo / emoji',t.symbol||'◻');let image=t.image||'', arasaac=t.arasaac||null;const preview=el('div','preview');p.append(preview);const show=()=>preview.replaceChildren(icon({...t,image,symbol:symbol.value}),el('span','notice',image?'Imagen preparada para usar sin conexión':'Sin imagen personalizada'));show();symbol.oninput=show;
 const custom=field(p,'Subir foto o pictograma','','file');custom.accept='image/png,image/jpeg,image/webp,image/gif';custom.onchange=async()=>{try{image=await smallImage(custom.files[0]);arasaac=null;show()}catch(e){fail(p,e.message)}};
 p.append(btn('Quitar imagen',()=>{image='';arasaac=null;show()}));
 const query=field(p,'Buscar pictogramas de ARASAAC',t.label), results=el('div','search-results');let busy=false;const search=btn('Buscar',async()=>{if(!query.value.trim()||busy)return;results.replaceChildren();search.disabled=true;try{const r=await fetch('https://api.arasaac.org/api/pictograms/es/search/'+encodeURIComponent(query.value.trim()),{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();const list=await r.json();if(!Array.isArray(list))throw Error();if(!list.length)results.append(el('span','notice','Sin resultados.'));list.slice(0,40).forEach(item=>{const id=Number(item._id);if(!Number.isInteger(id)||id<=0)return;const name=item.keywords?.[0]?.keyword||item.keywords?.[0]?.word||query.value;const url='https://static.arasaac.org/pictograms/'+id+'/'+id+'_500.png';const b=btn(name,async()=>{if(busy)return;busy=true;b.disabled=true;try{const a=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!a.ok)throw Error();image=await smallImage(await a.blob());arasaac=id;if(!label.value.trim())label.value=name;show()}catch{fail(p,'No se pudo descargar la imagen. Puedes descargarla desde ARASAAC y subirla manualmente.')}finally{busy=false;b.disabled=false}});const im=el('img');im.alt='';im.src=url;b.prepend(im);results.append(b)})}catch{fail(p,'No se pudo consultar ARASAAC. Revisa la conexión o sube una imagen.')}finally{search.disabled=false}});p.append(search,results,el('p','notice','ARASAAC: Sergio Palao · Gobierno de Aragón · CC BY-NC-SA. La imagen seleccionada se guarda localmente.'));
 const submit=btn('Guardar',()=>{if(busy){fail(p,'Espera a que termine la descarga.');return}if(!label.value.trim()){fail(p,'Escribe una etiqueta.');return}mutation();let item={type:type.value,label:label.value.trim(),say:say.value.trim()||label.value.trim(),symbol:symbol.value.trim()||'◻',color:color.value};if(image)item.image=image;if(arasaac)item.arasaac=arasaac;if(item.type==='folder'){item.target=original?.type==='folder'?original.target:uuid();if(!data.boards[item.target])data.boards[item.target]={name:item.label,cols:board().cols,rows:board().rows,cells:Array(board().cols*board().rows).fill(null)};else data.boards[item.target].name=item.label}if(original?.type==='folder'&&item.type!=='folder'&&!confirm('La carpeta quedará sin acceso desde esta casilla. ¿Continuar?')){undoStack.pop();return}board().cells[index]=item;close();changed()},'primary');
 const buttons=[btn('Cancelar',close)];if(original){if(original.type==='folder')buttons.push(btn('Abrir carpeta',()=>{close();path.push(original.target);render()}));buttons.push(btn('Mover / copiar',()=>moveTile(index)));buttons.push(btn('Eliminar',()=>{if(confirm('¿Eliminar esta casilla?')){mutation();board().cells[index]=null;close();changed()}},'danger'))}buttons.push(submit);actions(p,...buttons)
}
function moveTile(index){const source=board(),t=source.cells[index];if(!t)return;const p=open('Mover o copiar casilla');const options=Object.entries(data.boards).filter(([id])=>id!==t.target).map(([id,b])=>[id,b.name]);const target=select(p,'Tablero de destino',options,path.at(-1));const action=select(p,'Acción',[['move','Mover'],['copy','Duplicar']],'move');const positions=select(p,'Casilla libre',[],'');function refresh(){positions.replaceChildren();data.boards[target.value].cells.forEach((c,i)=>{if(!c){const opt=el('option','',String(i+1));opt.value=i;positions.append(opt)}})}target.onchange=refresh;refresh();actions(p,btn('Cancelar',close),btn('Confirmar',()=>{const dest=data.boards[target.value];if(!positions.value){fail(p,'No hay casillas libres.');return}if(t.type==='folder'&&reaches(t.target,target.value)){fail(p,'No puedes mover una carpeta dentro de sí misma.');return}mutation();dest.cells[Number(positions.value)]=copy(t);if(action.value==='move')source.cells[index]=null;close();changed()},'primary'))}
function reaches(from,to,seen=new Set()){if(from===to)return true;if(seen.has(from))return false;seen.add(from);return !!data.boards[from]?.cells.some(t=>t?.type==='folder'&&reaches(t.target,to,seen))}
function valid(d){if(!d||d.version!==1||!d.boards||!d.boards.root||!d.settings||typeof d.settings.pin!=='string'||(d.settings.pin&&!/^\d{4,12}$/.test(d.settings.pin))||typeof d.settings.voice!=='string'||!Number.isFinite(d.settings.rate)||d.settings.rate<.5||d.settings.rate>2||!Number.isFinite(d.settings.pitch)||d.settings.pitch<.5||d.settings.pitch>2)return false;const ids=Object.keys(d.boards);if(ids.length>1000||ids.some(id=>!(/^[a-zA-Z0-9._-]+$/.test(id))||['__proto__','constructor','prototype'].includes(id)))return false;for(const b of Object.values(d.boards)){if(!b||typeof b.name!=='string'||!Number.isInteger(b.cols)||!Number.isInteger(b.rows)||b.cols<1||b.cols>16||b.rows<1||b.rows>12||!Array.isArray(b.cells)||b.cells.length!==b.cols*b.rows)return false;for(const t of b.cells){if(t===null)continue;if(!t||!['word','folder'].includes(t.type)||typeof t.label!=='string'||typeof t.say!=='string'||typeof t.symbol!=='string'||!/^#[a-fA-F0-9]{6}$/.test(t.color)||t.image!==undefined&&(typeof t.image!=='string'||!/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(t.image))||t.type==='folder'&&!Object.hasOwn(d.boards,t.target))return false}}const visit=(id,stack=new Set(),done=new Set())=>{if(stack.has(id))return false;if(done.has(id))return true;stack.add(id);for(const t of d.boards[id].cells){if(t?.type==='folder'&&!visit(t.target,stack,done))return false}stack.delete(id);done.add(id);return true};const done=new Set();return ids.every(id=>visit(id,new Set(),done))}
function exportData(){const blob=new Blob([JSON.stringify(data)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='comunicador-copia-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function settings(){const p=open('Ajustes');
 const voice=select(p,'Voz española local',[],'');
 const voiceInfo=el('p','notice');voiceInfo.setAttribute('role','status');p.append(voiceInfo);
 let wantedVoice=data.settings.voice;
 const describeVoice=()=>{
  const list=voices(),chosen=chooseVoice(wantedVoice,list);
  if(!chosen){voiceInfo.textContent='No hay voces locales en español disponibles todavía. Instala una en los ajustes de texto a voz del dispositivo. Las voces en línea no se utilizan.';return}
  const hint=voiceHint(chosen);
  const missing=wantedVoice&&!list.some(v=>v.voiceURI===wantedVoice);
  voiceInfo.textContent=(missing?'La voz guardada no está disponible. Alternativa local: ':wantedVoice?'Seleccionada: ':'Automática: ')+chosen.name+' ('+chosen.lang+'). '+(!wantedVoice&&!hint.male?'No se ha identificado una voz masculina por su nombre. ':'')+'Prueba el sonido para comprobar el timbre y la edad aparente.';
 };
 refreshVoicePicker=()=>{
  const list=voices();
  voice.replaceChildren();
  const entries=[['','Automática (prioridad masculina juvenil)'],...list.map(v=>[v.voiceURI,v.name+' · '+v.lang+(voiceHint(v).young?' · posible juvenil':voiceHint(v).male?' · posible masculina':'')])];
  if(wantedVoice&&!entries.some(([id])=>id===wantedVoice))entries.push([wantedVoice,'Voz guardada (no disponible ahora)']);
  entries.forEach(([id,label])=>{const o=el('option','',label);o.value=id;voice.append(o)});
  voice.value=wantedVoice;describeVoice();
 };
 voice.onchange=()=>{wantedVoice=voice.value;describeVoice()};
 refreshVoicePicker();
 p.append(btn('Actualizar voces',()=>refreshVoicePicker?.()));
 const rate=field(p,'Velocidad (0,5–2)',data.settings.rate,'number');rate.min=.5;rate.max=2;rate.step=.1;const pitch=field(p,'Tono (0,5–2)',data.settings.pitch,'number');pitch.min=.5;pitch.max=2;pitch.step=.1;
 const cols=field(p,'Columnas del tablero (1–16)',board().cols,'number'), rows=field(p,'Filas del tablero (1–12)',board().rows,'number');const name=field(p,'Nombre del tablero',board().name);const pin=field(p,'Nuevo PIN (opcional)','','password');pin.inputMode='numeric';p.append(btn('Probar voz',()=>{const preview={...data.settings,engine:'system',voice:voice.value,rate:Math.max(.5,Math.min(2,Number(rate.value)||1)),pitch:Math.max(.5,Math.min(2,Number(pitch.value)||1))};speak([{say:'Hola, ¿qué tal? Esta es mi voz. Hoy quiero hablar contigo.'}],preview,text=>{voiceInfo.textContent=text})}));p.append(el('h3','','Copias de seguridad'),el('p','notice','Incluyen imágenes, tableros, ajustes y PIN. Guarda las copias en un lugar privado. No se envían a ningún servidor.'),btn('Exportar copia',exportData));const importing=field(p,'Importar copia JSON','','file');importing.accept='.json,application/json';importing.onchange=async()=>{try{const f=importing.files[0];if(!f||f.size>150e6)throw Error();const d=JSON.parse(await f.text());if(!valid(d))throw Error();if(!confirm('¿Sustituir todos los tableros por esta copia? Exporta antes la versión actual.'))return;mutation();data=d;path=['root'];phrase=[];editing=false;organizing=false;undoStack=[];close();changed()}catch{fail(p,'Copia inválida o demasiado grande. No se han modificado los tableros.')}};
 p.append(btn('Solicitar almacenamiento persistente',async()=>{let ok=false;try{ok=await navigator.storage?.persist?.()}catch{}fail(p,ok?'Almacenamiento persistente concedido.':'El navegador no lo ha concedido. Conserva copias externas.')}),btn('Imprimir tablero',()=>{close();window.print()}));
 actions(p,btn('Cancelar',close),btn('Guardar ajustes',()=>{const c=Number(cols.value),r=Number(rows.value),v=Number(rate.value),pt=Number(pitch.value);if(!Number.isInteger(c)||c<1||c>16||!Number.isInteger(r)||r<1||r>12||!Number.isFinite(v)||v<.5||v>2||!Number.isFinite(pt)||pt<.5||pt>2||!name.value.trim()||pin.value&&!/^\d{4,12}$/.test(pin.value)){fail(p,'Revisa el tamaño, el nombre, la voz y el PIN.');return}const b=board();if(b.cells.slice(c*r).some(Boolean)){fail(p,'Hay casillas ocupadas fuera del nuevo tamaño. Muévelas antes de reducir.');return}mutation();b.cells=b.cells.slice(0,c*r);while(b.cells.length<c*r)b.cells.push(null);b.cols=c;b.rows=r;b.name=name.value.trim();if(path.length>1)for(const other of Object.values(data.boards))for(const t of other.cells)if(t?.type==='folder'&&t.target===path.at(-1))t.label=b.name;data.settings={...data.settings,voice:voice.value,rate:v,pitch:pt,pin:pin.value||data.settings.pin};close();changed()},'primary'))
}
$('settings').onclick=()=>editing?settings():unlock(settings);
(async()=>{try{const old=await dbGet();if(old){if(valid(old)){const needsUpgrade=hasCatalogue(old)&&!(old.catalogRevision>=4);data=upgradeCatalogue(upgradePristine(old));if(data!==old||needsUpgrade)save()}else msg('Copia local incompatible. Se muestra el tablero inicial sin sobrescribirla.')}ready=true;render()}catch{msg('El almacenamiento local no está disponible.');ready=true;render()}if('serviceWorker'in navigator){try{await navigator.serviceWorker.register('./sw.js');}catch{msg('No se pudo preparar el modo sin conexión.')}}})();
render();
