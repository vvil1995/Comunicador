# Comunicador · v0.1.1

Comunicador aumentativo y alternativo en castellano, sin cuentas, publicidad ni servidor de datos. Diseño independiente, pensado para tablet horizontal.

## Uso
- Pulsa palabras para formar una frase. Las carpetas abren tableros; Inicio y Atrás mantienen la frase.
- Hablar usa una voz **local** de castellano instalada en el sistema (ajustes de voz del dispositivo); no se envían frases a servicios remotos. Borra un elemento o la frase.
- Editar: crea tu PIN local la primera vez. Pulsa una casilla para editarla; en Organizar intercambia posiciones por toque o arrastre. Las carpetas se pueden abrir también desde el editor. Añadir amplía una fila si es necesario.
- Ajustes: configura cuadrícula, voz, velocidad, tono, PIN, impresión y copias. La voz automática prioriza voces locales de español cuyos nombres sugieren un timbre masculino juvenil, después masculino y finalmente otras voces locales. El navegador no proporciona edad ni género fiables. Usa «Probar voz» antes de guardar y «Actualizar voces» si acabas de instalar otra voz. Se conserva la selección explícita y se usa una alternativa local si no está disponible.
- El editor permite buscar en ARASAAC (requiere internet) y descargar la imagen elegida para guardarla localmente; también puedes subir una foto. No introduzcas datos privados en búsquedas de ARASAAC.
- Exporta periódicamente la copia JSON a un lugar privado; incluye fotos y PIN. Importar sustituye los tableros. El PIN evita cambios accidentales, no cifra los datos. Borrar datos del navegador puede eliminar el comunicador; no es una sincronización entre dispositivos.

## Instalar
Activa GitHub Pages en Settings → Pages → Deploy from a branch → main / (root). Abre la URL que GitHub indique, espera a que se descargue la aplicación y usa el menú del navegador para añadirla a pantalla de inicio. Verifica una vez en modo avión. La voz depende del dispositivo y requiere una voz de español local instalada; no todos los navegadores la ofrecen.

Para desarrollo local: `python3 -m http.server 8000`, después abre http://localhost:8000. El Service Worker requiere HTTPS o localhost.

## Pictogramas
Los pictogramas de ARASAAC son de Sergio Palao, propiedad del Gobierno de Aragón, procedentes de https://arasaac.org/ y distribuidos con licencia CC BY-NC-SA (https://creativecommons.org/licenses/by-nc-sa/4.0/). Los tableros derivados con ellos mantienen esa licencia y atribución. El conjunto inicial usa coincidencias exactas de la API, símbolos alternativos cuando no se encontró una coincidencia, y debe ser revisado con la persona usuaria antes de su uso diario. Las imágenes incorporadas son copias optimizadas para funcionamiento offline. No se incluye ningún dato identificativo de usuarios reales.

## Prueba automatizada
Ejecuta `node tests/smoke.cjs` desde la raíz. Comprueba los flujos principales con DOM, voz y almacenamiento simulados; no sustituye la prueba en tablet real.
