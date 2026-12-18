// Run from the repository root with a local HTTP server running on port 8765.
// Requires Playwright and Chromium. Optional PIPER_FIXTURES directory contains
// unmodified downloaded upstream files named with the keys in piper-assets.json.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const manifest=JSON.parse(fs.readFileSync('piper-assets.json'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const context=await browser.newContext({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await context.newPage();let requestsAfterOffline=0,offline=false;
  context.on('request',r=>{if(offline&&!r.url().startsWith('http://127.0.0.1:8765/'))requestsAfterOffline++});
  if(process.env.PIPER_FIXTURES)for(const [name,v] of Object.entries(manifest))await context.route(v.url,route=>route.fulfill({path:path.join(process.env.PIPER_FIXTURES,name),contentType:v.type,headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.goto('http://127.0.0.1:8765/');await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.locator('#voiceMode').click();await page.getByRole('button',{name:'Descargar voz masculina'}).click();
  await page.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Usar voz masculina').disabled,{},{timeout:240000});
  await page.getByRole('button',{name:'Probar voz masculina'}).click();
  await page.waitForFunction(()=>document.querySelector('#dialogBody').innerText.includes('s de síntesis'),{},{timeout:65000});
  console.log('Preview:',await page.locator('#dialogBody p[role=status]').innerText());
  await page.getByRole('button',{name:'Usar voz masculina'}).click();
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Cambios guardados'));
  offline=true;await context.setOffline(true);await page.reload();await page.waitForSelector('.tile');assert.equal(await page.locator('.tile').count(),66);
  const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.getByRole('button',{name:'Yo',exact:true}).click();
  await page.getByRole('button',{name:'Quiero',exact:true}).click();
  await page.getByRole('button',{name:'Carpeta: Bebidas',exact:true}).click();
  await page.getByRole('button',{name:'Agua',exact:true}).click();
  const start=Date.now();await page.locator('#speak').click();
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('s de síntesis'),{},{timeout:65000});
  console.log('Offline:',await page.locator('#status').innerText(),'cold wall time',Date.now()-start,'ms');
  await page.locator('#speak').click();
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('s de síntesis'),{},{timeout:65000});
  await page.waitForTimeout(1000);
  assert.match(await page.locator('#status').innerText(),/Voz masculina Piper.*s de síntesis/);
  console.log('Warm:',await page.locator('#status').innerText());assert.equal(requestsAfterOffline,0);
  await page.locator('#voiceMode').click();await page.getByRole('button',{name:'Usar voz del dispositivo'}).click();
  await page.locator('#voiceMode').click();await page.waitForFunction(()=>document.querySelector('#dialogBody').innerText.includes('Motor actual: dispositivo'));
  console.log('PASS actual neural synthesis, offline reload, persisted voice choice, no external requests and device fallback selection.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
