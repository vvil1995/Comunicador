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
function starter(){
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
