const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const c=await browser.newContext({viewport:{width:1280,height:800}});
  const page=await c.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const base=process.env.APP_URL||'http://127.0.0.1:8765/';
  await page.goto(base);await page.waitForFunction(()=>ready&&navigator.serviceWorker.controller);
  const tile=name=>page.getByRole('button',{name,exact:true});
  const folder=name=>tile('Carpeta: '+name);
  async function check(name){assert.equal(await page.locator('#boardName').textContent(),name);assert.equal(await page.locator('#grid .tile').count(),66)}
  await check('Básicos');
  // Simulate an existing voice cache; the new shell must not clear it.
  await page.evaluate(async()=>{const cache=await caches.open('comunicador-piper-davefx-v1');await cache.put('./piper-assets/test',new Response('retained'))});
  await c.setOffline(true);await page.reload();await page.waitForFunction(()=>ready);
  await check('Básicos');await tile('Yo').click();await tile('Quiero').click();
  await folder('Tiempo').click();await folder('Meses').click();await check('Meses');
  assert.equal(await tile('Enero').locator('img').evaluate(i=>i.complete&&i.naturalWidth>0),true);
  await tile('Enero').click();assert.equal(await page.evaluate(()=>phrase.map(t=>t.label).join(' ')),'Yo Quiero Enero');
  await page.locator('#home').click();await folder('Animales').click();await folder('Invertebrados').click();await folder('Insectos').click();await check('Insectos');
  assert.equal(await tile('Mariposa').locator('img').evaluate(i=>i.complete&&i.naturalWidth>0),true);
  await page.locator('#back').click();await folder('Arácnidos').click();await check('Arácnidos');
  await page.locator('#home').click();await folder('Comida').click();await folder('Verduras').click();await check('Verduras');await tile('Tomate').click();
  await page.locator('#home').click();await folder('Emocionario').click();await check('Emocionario');await tile('Contento').click();
  assert.equal(await tile('Contento').locator('img').evaluate(i=>i.complete&&i.naturalWidth>0),true);
  await page.locator('#home').click();await folder('Acciones básicas').click();await check('Acciones básicas');await tile('Saltar').click();
  assert.equal(await tile('Saltar').locator('img').evaluate(i=>i.complete&&i.naturalWidth>0),true);
  await page.locator('#home').click();await folder('Personas').click();await folder('Colegio').click();await check('Colegio');
  assert.equal(await page.evaluate(async()=>await (await fetch('./piper-assets/test')).text()),'retained');
  // Saved legacy customization must survive, then the separate library is editable and persists offline.
  await page.evaluate(async()=>{data=legacyStarter();data.boards.root.cells[0].label='Personalizado';data.settings.engine='piper';await save()});
  await page.reload();await page.waitForFunction(()=>ready);
  await check('Inicio');await tile('Personalizado').waitFor();
  await page.locator('#catalog').click();await check('Básicos');await folder('Cocina').click();await folder('Utensilios').click();await check('Utensilios');
  await page.evaluate(()=>saveQueue);await page.reload();await page.waitForFunction(()=>ready);
  await tile('Personalizado').waitFor();await page.locator('#catalog').click();await check('Básicos');
  assert.equal(await page.evaluate(()=>data.settings.engine),'piper');
  assert.deepEqual(errors,[]);
  console.log('PASS: real Chromium 1280×800; offline reload, embedded images, nested navigation, phrase, personal legacy migration, persistent separate catalogue and Piper cache route');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
