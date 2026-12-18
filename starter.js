const COLORS={person:'#fff0af',verb:'#c9edc9',description:'#e9d8fa',function:'#ffffff',social:'#ffd8cf',folder:'#d5eaf7',noun:'#f7e1bf'};
const starterGroups={
 'Personas':'👩 Mamá|👨 Papá|👫 Amigos|🧑‍🏫 Profesor|🧑‍🦱 Hermano|👩‍🦱 Hermana|👴 Abuelo|👵 Abuela|👥 Familia|🧑 Persona',
 'Comida':'🍎 Manzana|🍌 Plátano|🍞 Pan|🍕 Pizza|🍝 Pasta|🍚 Arroz|🥚 Huevo|🍗 Pollo|🥗 Ensalada|🍪 Galleta|🍫 Chocolate|🍦 Helado|🥪 Bocadillo|🧀 Queso|🍓 Fresa|🍲 Sopa|🐟 Pescado|🥔 Patata',
 'Bebidas':'💧 Agua|🥛 Leche|🧃 Zumo|🍵 Té|☕ Café|🥤 Refresco',
 'Emociones':'😊 Contento|😢 Triste|😠 Enfadado|😨 Asustado|😴 Cansado|😌 Tranquilo|😕 Confundido|😳 Nervioso|🥰 Cariño|😐 Aburrido|😣 Frustrado|😄 Emocionado',
 'Lugares':'🏠 Casa|🏫 Escuela|🌳 Parque|🏪 Tienda|🏥 Hospital|🏖️ Playa|🚽 Baño|🍽️ Restaurante|🏀 Pista|🏙️ Ciudad|🛏️ Habitación',
 'Actividades':'⚽ Fútbol|🏀 Baloncesto|🎮 Videojuegos|🎨 Pintar|🎵 Música|📺 Televisión|📚 Leer|🧩 Puzzle|🚶 Pasear|🏊 Nadar|💃 Bailar|🎬 Cine',
 'Higiene':'🚽 Inodoro|🧼 Jabón|🚿 Ducha|🪥 Cepillo de dientes|🧻 Papel|🧴 Champú|🧽 Esponja|🧺 Toalla',
 'Ropa':'👕 Camiseta|👖 Pantalón|🧥 Chaqueta|👟 Zapatos|🧦 Calcetines|🧢 Gorra|🩳 Pantalón corto|🧤 Guantes',
 'Animales':'🐶 Perro|🐱 Gato|🐴 Caballo|🐦 Pájaro|🐟 Pez|🐰 Conejo|🦁 León|🐻 Oso|🐢 Tortuga',
 'Transporte':'🚗 Coche|🚌 Autobús|🚇 Metro|🚆 Tren|🚲 Bicicleta|✈️ Avión|🚕 Taxi',
 'Salud':'🩹 Me duele|🤕 Cabeza|🦷 Dientes|🤢 Barriga|🤒 Fiebre|😵 Mareo|🩺 Médico|💊 Medicina|🆘 Necesito ayuda|🛑 Para',
 'Tiempo':'📅 Hoy|🌅 Mañana|🌙 Noche|⏮️ Ayer|🕑 Después|⏰ Ahora|⌛ Esperar|🌞 Sol|🌧️ Lluvia|❄️ Frío|🥵 Calor',
 'Colores':'🔴 Rojo|🔵 Azul|🟢 Verde|🟡 Amarillo|⚫ Negro|⚪ Blanco|🟠 Naranja|🟣 Morado|🟤 Marrón',
 'Números':'0️⃣ Cero|1️⃣ Uno|2️⃣ Dos|3️⃣ Tres|4️⃣ Cuatro|5️⃣ Cinco|6️⃣ Seis|7️⃣ Siete|8️⃣ Ocho|9️⃣ Nueve|🔟 Diez',
 'Conversación':'👋 Hola|👋 Adiós|🙏 Gracias|🙏 Por favor|🤝 Perdón|💬 Quiero hablar|😂 Qué gracioso|🤔 No entiendo|🔁 Otra vez|👂 Escúchame|🗣️ Es mi turno|🛑 Déjame tranquilo|🆘 Ayúdame|💬 Tengo algo que contar'
};
function legacyStarter(){
 const boards={root:{name:'Inicio',cols:11,rows:6,cells:Array(66).fill(null)}};
 const core=[
 ['🙋 Yo|🫵 Tú|🧑 Él|👩 Ella|👥 Nosotros|👥 Ellos','person'],
 ['💭 Quiero|❌ No quiero|🤲 Necesito|👍 Me gusta|👎 No me gusta|✅ Puedo|🚶 Ir|🏠 Estar|🤝 Tener|🛠️ Hacer|🍴 Comer|🥤 Beber|🎮 Jugar|👀 Ver|👂 Escuchar|🗣️ Hablar|🛌 Dormir|🧠 Pensar|📖 Saber|🤲 Dar|✋ Coger|🔓 Abrir|🔒 Cerrar','verb'],
 ['👍 Bien|👎 Mal|⬆️ Más|⬇️ Menos|🐘 Grande|🐁 Pequeño','description'],
 ['❓ Qué|❓ Quién|📍 Dónde|⏰ Cuándo|❓ Por qué|❓ Cómo|➕ Y|➡️ Con|🚫 Sin','function'],
 ['✅ Sí|❌ No|🛑 Para|🆘 Ayuda|👋 Hola|🙏 Gracias|🙏 Por favor','social']
 ];
 let i=0;function parse(text,color){return text.split('|').map(s=>{const split=s.indexOf(' ');return {symbol:s.slice(0,split),label:s.slice(split+1),say:s.slice(split+1),color:COLORS[color],type:'word'}})}
 core.forEach(([s,c])=>parse(s,c).forEach(t=>boards.root.cells[i++]=t));
 const icons=['👥','🍎','💧','😊','📍','🎮','🚿','👕','🐾','🚌','🩹','📅','🎨','🔢','💬'];
 Object.entries(starterGroups).forEach(([name,words],n)=>{let id='group'+n;let cells=parse(words,'noun');boards[id]={name,cols:11,rows:6,cells:[...cells,...Array(66-cells.length).fill(null)]};boards.root.cells[i++]={type:'folder',label:name,say:name,symbol:icons[n],color:COLORS.folder,target:id}});
 for(const b of Object.values(boards))for(const t of b.cells){if(t?.type==='word'&&PICTOS[t.label]){t.image=PICTOS[t.label].image;t.arasaac=PICTOS[t.label].id}}
 return {version:1,boards,settings:{pin:'',voice:'',rate:1,pitch:1}};
}

// Use the original basic word positions. Keep unrelated original categories
// available in Más carpetas rather than deleting them.
function starter(){
 const d=legacyStarter(),root=d.boards.root;
 const oldFolders=root.cells.filter(t=>t?.type==='folder');
 const extras=oldFolders.filter(t=>!['Personas','Comida','Bebidas','Animales','Tiempo'].includes(t.label));
 for(const t of oldFolders)if(!extras.includes(t))delete d.boards[t.target];
 const make=(label,symbol,color,type='word',target)=>{
  const t={type,label,say:label,symbol,color};
  if(target)t.target=target;
  const pic=VOCAB_PICTOS[label]||PICTOS[label];
  if(pic){t.image=pic.image;t.arasaac=pic.id}
  return t
 };
 const folder=(key)=>make(VOCABULARY[key].name,VOCABULARY[key].icon,COLORS.folder,'folder','v03-'+key);
 for(const [key,v] of Object.entries(VOCABULARY)){
  const words=[...new Set(v.words.split('|'))];
  const cells=[...(v.groups||[]).map(folder),...words.map(w=>make(w,'◻',COLORS[v.color||'noun']))];
  if(cells.length>66)throw Error('Demasiadas casillas: '+v.name);
  d.boards['v03-'+key]={name:v.name,cols:11,rows:6,cells:[...cells,...Array(66-cells.length).fill(null)]};
 }
 d.boards['v03-mas']={name:'Más carpetas',cols:11,rows:6,cells:[...extras,...Array(66-extras.length).fill(null)]};
 const basic=root.cells.filter(t=>t?.type==='word');
 const contents=[...basic,...VOCAB_ROOT.map(folder),make('Más carpetas','📂',COLORS.folder,'folder','v03-mas'),folder('emociones'),folder('acciones')];
 root.name='Básicos';root.cells=[...contents,...Array(66-contents.length).fill(null)];
 d.catalogRoot='root';d.catalogRevision=4;return d
}
// Existing users receive a separate editable library, and never lose their
// existing board IDs, cells, sizes, settings or voice selection.
function hasCatalogue(d){return typeof d.catalogRoot==='string'&&Object.hasOwn(d.boards,d.catalogRoot)}
function addCatalogue(d){
 if(hasCatalogue(d))return d.catalogRoot;
 const fresh=starter(),ids=Object.keys(fresh.boards);
 let prefix='library-v03-',n=1;
 while(ids.some(id=>Object.hasOwn(d.boards,prefix+id)))prefix='library-v03-'+(++n)+'-';
 for(const [id,b] of Object.entries(fresh.boards)){
  const cells=b.cells.map(t=>t?.type==='folder'?{...t,target:prefix+t.target}:t);
  d.boards[prefix+id]={...b,cells}
 }
 d.catalogRoot=prefix+'root';d.catalogRevision=4;return d.catalogRoot
}
function upgradePristine(d){
 // A saved voice/PIN alone does not count as a customized board.
 // Compare all fields, including deletions, positions and images.
 if(hasCatalogue(d)||JSON.stringify(d.boards)!==JSON.stringify(legacyStarter().boards))return d;
 const fresh=starter();return {...d,boards:fresh.boards,catalogRoot:fresh.catalogRoot}
}

// Add the two 0.4 boards without displacing any existing tile or resizing a board.
// Full personal layouts get a separate entry point rather than losing a tile.
function upgradeCatalogue(d){
 if(!hasCatalogue(d)||d.catalogRevision>=4)return d;
 const fresh=starter(),root=fresh.boards.root,target=d.boards[d.catalogRoot];
 const tiles=root.cells.filter(t=>t?.type==='folder'&&['v03-emociones','v03-acciones'].includes(t.target))
  .filter(t=>!target.cells.some(old=>old?.type==='folder'&&old.label===t.label));
 const free=target.cells.reduce((a,t,i)=>(t===null&&a.push(i),a),[]);
 const newTiles=tiles.map(t=>{
  let id='v04-'+t.target.slice(4),n=1;
  while(Object.hasOwn(d.boards,id))id='v04-'+t.target.slice(4)+'-'+(++n);
  d.boards[id]=fresh.boards[t.target];return {...t,target:id};
 });
 if(free.length>=newTiles.length)newTiles.forEach((t,i)=>target.cells[free[i]]=t);
 else{
  let id='v04-extra',n=1;
  while(Object.hasOwn(d.boards,id))id='v04-extra-'+(++n);
  d.boards[id]={name:'Emociones y acciones',cols:11,rows:6,cells:[...newTiles,...Array(66-newTiles.length).fill(null)]};
  d.catalogExtra=id;
 }
 d.catalogRevision=4;return d
}
