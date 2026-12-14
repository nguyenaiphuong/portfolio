const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:1000},ignoreHTTPSErrors:true});
 const errors=[],missing=[],checks=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url())});
 async function clickCover(id){const cover=page.locator(`[data-project="${id}"] .cover`);await cover.scrollIntoViewIfNeeded();const box=await cover.boundingBox();await page.mouse.click(box.x+box.width/2,box.y+box.height/2);}
 const destinations={pruneground:'https://leduckhai.github.io/PruneGround/',swarmharm:'https://swarmharm.com/','swarm-review':'https://swarmsafe.org/swarm-review/','causal-llm':'demos/causal-llm/index.html'};
 await page.goto(base);
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:width===390?844:1000});
  for(const [category,count] of [['All work',5],['Websites',2],['Blogs',2],['Posters & slides',1]]){await page.getByRole('button',{name:category,exact:true}).click();assert.equal(await page.locator('.project').count(),count);}
  await page.getByRole('button',{name:'All work',exact:true}).click();
  for(const [id,url]of Object.entries(destinations)){const link=page.locator(`[data-project="${id}"] .view`);assert.equal(await link.getAttribute('href'),url);assert.equal(await link.evaluate(n=>n.tagName),'A');}
  await page.locator('.project:last-child img').scrollIntoViewIfNeeded();for(const img of await page.locator('.project img').all())await img.evaluate(n=>n.decode());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(__dirname,`after-${width}.png`),fullPage:true});
  await clickCover('scientific-posters');
  assert(await page.locator('#detail.poster-canvas').evaluate(n=>n.open));
  const titles=await page.locator('.poster-print h4').allTextContents();assert.match(titles[0],/^S-Think/);assert.match(titles[1],/^RExU/);
  assert.equal(await page.locator('.poster-print figcaption').count(),2);
  assert.equal(await page.locator('#detail > .dialog-inner > #detail-content > .cover').count(),0);
  for(const img of await page.locator('.poster-print img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(n=>n.decode());}
  assert(await page.locator('#detail').evaluate(n=>n.scrollWidth<=n.clientWidth));
  await page.locator('#detail').evaluate(n=>n.scrollTop=0);await page.screenshot({path:path.join(__dirname,`poster-canvas-${width}.png`)});
  await page.getByRole('button',{name:/Enlarge S-Think/}).click();
  assert.match(await page.locator('#poster-title').textContent(),/^S-Think/);
  await page.keyboard.press('ArrowRight');assert.match(await page.locator('#poster-title').textContent(),/^RExU/);
  await page.keyboard.press('Escape');assert(await page.locator('#detail').evaluate(n=>n.open));await page.keyboard.press('Escape');
  checks.push(`${width}px: 5/2/2/1 filters; direct card destinations; full-card poster click; floating canvas cards S-Think then RExU with captions; image viewer; Escape; no overflow`);
 }
 await page.setViewportSize({width:1440,height:1000});
 for(const [id,url]of Object.entries(destinations).filter(([id])=>id!=='causal-llm')){
  const action=page.locator(`[data-project="${id}"] .view`);assert.equal(await action.getAttribute('target'),'_blank');assert.match(await action.getAttribute('rel'),/noopener/);
  const [external]=await Promise.all([page.waitForEvent('popup'),clickCover(id)]);await external.waitForLoadState('domcontentloaded');assert.equal(external.url(),url);await external.close();assert.equal(await page.locator('#detail').evaluate(n=>n.open),false);
 }
 checks.push('Clicking all three external thumbnails opens exact supplied websites directly without a project modal');
 await clickCover('causal-llm');await page.waitForURL(base+'demos/causal-llm/index.html');
 assert.equal(await page.locator('iframe').count(),0);assert.match(await page.title(),/How Language Models Perform/);
 assert(await page.locator('svg').evaluateAll(ns=>ns.every(n=>n.childElementCount>0)));
 for(let i=0;i<6;i++){await page.locator('#steps button').nth(i).click();assert.match(await page.locator('#step-text').textContent(),new RegExp(`Step ${i+1} of 6`));}
 await page.getByRole('button',{name:'Admitted only',exact:true}).click();assert.match(await page.locator('#fig-collider').textContent(),/negative link appears/);
 await page.getByRole('button',{name:'All applicants',exact:true}).click();assert.match(await page.locator('#fig-collider').textContent(),/≈ no link/);
 await page.locator('#fig-waffle [data-tip]').first().hover();await page.waitForTimeout(150);assert.equal(await page.locator('#tip').evaluate(n=>getComputedStyle(n).opacity),'1');
 for(const replay of await page.locator('.replay').all())await replay.click();
 await page.locator('.replay[data-for="fig-ladder"]').click();await page.locator('#fig-ladder').scrollIntoViewIfNeeded();await page.waitForTimeout(200);const before=await page.locator('#fig-ladder').innerHTML();await page.waitForTimeout(1000);assert((await page.locator('#fig-ladder').innerHTML())!==before,'visible ladder animation advances');
 await page.screenshot({path:path.join(__dirname,'causal-full-page.png')});
 for(const width of [768,390]){await page.setViewportSize({width,height:900});await page.locator('#steps button').nth(2).click();assert.match(await page.locator('#step-text').textContent(),/Step 3 of 6/);}
 checks.push('Causal thumbnail opens original local HTML directly; no iframe or modal; SVGs, stepper, collider controls, tooltips, animation, replay and responsive interactions pass');
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 const results={base,checks,errors,missing};fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
