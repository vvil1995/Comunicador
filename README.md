# Comunicador · v0.4.0

Comunicador aumentativo y alternativo en castellano, sin cuentas, publicidad ni servidor de datos. Diseño independiente, pensado para tablet horizontal.

## Uso
- Pulsa palabras para formar una frase. Las carpetas abren tableros; Inicio y Atrás mantienen la frase.
- Hablar usa una voz **local** de castellano instalada en el sistema (ajustes de voz del dispositivo); no se envían frases a servicios remotos. Borra un elemento o la frase.
- Editar: crea tu PIN local la primera vez. Pulsa una casilla para editarla; en Organizar intercambia posiciones por toque o arrastre. Las carpetas se pueden abrir también desde el editor. Añadir amplía una fila si es necesario.
- Ajustes: configura cuadrícula, voz, velocidad, tono, PIN, impresión y copias. La voz automática prioriza voces locales de español cuyos nombres sugieren un timbre masculino juvenil, después masculino y finalmente otras voces locales. El navegador no proporciona edad ni género fiables. Usa «Probar voz» antes de guardar y «Actualizar voces» si acabas de instalar otra voz. Se conserva la selección explícita y se usa una alternativa local si no está disponible.
- El editor permite buscar en ARASAAC (requiere internet) y descargar la imagen elegida para guardarla localmente; también puedes subir una foto. No introduzcas datos privados en búsquedas de ARASAAC.
- Exporta periódicamente la copia JSON a un lugar privado; incluye fotos y PIN. Importar sustituye los tableros. El PIN evita cambios accidentales, no cifra los datos. Borrar datos del navegador puede eliminar el comunicador; no es una sincronización entre dispositivos.

## Novedades 0.4
Emocionario y Acciones básicas son dos carpetas de acceso directo. Se añaden al final del tablero inicial de catálogo en casillas vacías; si no caben, aparece el acceso «Emociones y acciones» a un tablero independiente. No se desplaza ni se elimina ninguna casilla existente, ni se cambian tamaños o ajustes. En nuevas instalaciones están disponibles directamente.

## Vocabulario inicial 0.3
Básicos mantiene las casillas de comunicación habituales; las carpetas nuevas incluyen Tiempo (meses, días, estaciones), Personas (colegio, centro, sin nombres ni datos privados), Comida (verduras, dulces, fruta, carne, pescado y marisco, cereales, lácteos), Bebidas, Animales (mamíferos, aves, reptiles, anfibios, peces, invertebrados con subcategorías), Oficios, Herramientas y Cocina (verbos, utensilios). Más carpetas conserva las demás categorías anteriores. Todas las cuadrículas iniciales son 11×6.

Si tu tablero guardado es exactamente el original, se actualiza sin modificar tus ajustes ni la voz. Si hay cualquier cambio en tus tableros, la aplicación conserva íntegramente los originales y muestra **Vocabulario nuevo**: al pulsarlo crea una biblioteca independiente, también editable y guardada localmente. Inicio regresa al tablero previo. Las palabras sin coincidencia exacta de ARASAAC se muestran con texto y símbolo neutro en lugar de elegir pictogramas engañosos; pueden editarse cuando sea necesario. Los pictogramas se descargan previamente y quedan incluidos para funcionamiento offline.

## Voz masculina Piper (opcional)
Abre **Voz** (sin PIN), descarga Davefx por Wi‑Fi (~103 MB), pulsa **Probar voz masculina** y después **Usar voz masculina**. El botón Hablar utiliza entonces el modelo neuronal Piper en un Web Worker, sin enviar frases a Internet. El control de velocidad se mantiene; el tono de los ajustes solo afecta al motor del dispositivo. Puedes volver a **Usar voz del dispositivo** en cualquier momento. Si Piper falla, se intenta la voz local del sistema y se indica el error. La elección se guarda junto con los ajustes; el modelo permanece en Cache Storage separado de los tableros. Si se borran los datos del navegador, será necesario descargarlo de nuevo y recuperar una copia de los tableros. No está garantizada una voz juvenil: escucha Davefx y comprueba si te gusta.

La descarga requiere HTTPS, Service Worker, Cache Storage, WebAssembly, BigInt64Array, Web Audio y suficiente memoria/espacio. Se verifica tamaño y SHA-256 de cada recurso. El modelo y las dependencias se descargan directamente desde sus orígenes públicos con versiones fijas; no se alojan binarios ajenos en GitHub. No hay servicios de síntesis remotos ni claves.

- Modelo: [rhasspy/piper-voices v1.0.0 Davefx](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/es/es_ES/davefx/medium/MODEL_CARD), castellano de España, 22.050 Hz; el dataset está bajo CC0. El repositorio de modelos declara MIT.
- [ONNX Runtime Web 1.18.0](https://github.com/microsoft/onnxruntime/tree/v1.18.0), MIT, Microsoft. [Licencia](https://github.com/microsoft/onnxruntime/blob/v1.18.0/LICENSE).
- [Piper WASM 1.0.0](https://github.com/diffusionstudio/piper-wasm), paquete MIT; contiene eSpeak NG, que se rige por [GPL-3.0 o posterior](https://github.com/espeak-ng/espeak-ng). El repositorio upstream incluye instrucciones de construcción y vínculos a fuentes. Los recursos se descargan desde npm vía CDN sin modificarlos.
- Atribución ARASAAC sin cambios.
 
## Instalar
Activa GitHub Pages en Settings → Pages → Deploy from a branch → main / (root). Abre la URL que GitHub indique, espera a que se descargue la aplicación y usa el menú del navegador para añadirla a pantalla de inicio. Verifica una vez en modo avión. La voz depende del dispositivo y requiere una voz de español local instalada; no todos los navegadores la ofrecen.

Para desarrollo local: `python3 -m http.server 8000`, después abre http://localhost:8000. El Service Worker requiere HTTPS o localhost.

## Pictogramas
Los pictogramas de ARASAAC son de Sergio Palao, propiedad del Gobierno de Aragón, procedentes de https://arasaac.org/ y distribuidos con licencia CC BY-NC-SA (https://creativecommons.org/licenses/by-nc-sa/4.0/). Los tableros derivados con ellos mantienen esa licencia y atribución. El conjunto inicial usa coincidencias exactas de la API, símbolos alternativos cuando no se encontró una coincidencia, y debe ser revisado con la persona usuaria antes de su uso diario. Las imágenes incorporadas son copias optimizadas para funcionamiento offline. No se incluye ningún dato identificativo de usuarios reales.

## Prueba automatizada
Ejecuta `node tests/smoke.cjs` desde la raíz. Comprueba los flujos principales con DOM, voz y almacenamiento simulados; no sustituye la prueba en tablet real.

La prueba de navegador ejecuta Piper de verdad: con Playwright instalado, sirve la raíz en el puerto 8765 y ejecuta `node tests/piper-browser.cjs`. Se puede usar `CHROMIUM_PATH` y `PIPER_FIXTURES` (archivos originales con nombres del manifiesto). La prueba usa una pantalla táctil emulada, prueba la síntesis offline y vuelve al motor del dispositivo. No sustituye una prueba física en Android/iPadOS.

Para verificar la biblioteca 0.3 y su migración, con el mismo servidor y Playwright, ejecuta `node tests/vocabulary-browser.cjs`. Comprueba navegación de varios niveles, pictogramas y recarga sin conexión, conservación de tableros y ajustes previos y ruta offline de la caché de Piper. No vuelve a sintetizar audio: para ello usa la prueba específica de Piper.
