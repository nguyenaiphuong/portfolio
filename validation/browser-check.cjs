const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root=path.resolve(__dirname,'..');
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8000/portfolio/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:1000},ignoreHTTPSErrors:true});
 const errors=[],missing=[],checks=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url())});
 await page.goto(base);
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:width===390?844:1000});
  for(const [category,count] of [['All work',5],['Websites',2],['Blogs',2],['Posters & slides',1]]){
   await page.getByRole('button',{name:category,exact:true}).click();assert.equal(await page.locator('.project').count(),count);
   assert.equal(await page.getByRole('button',{name:category,exact:true}).getAttribute('aria-pressed'),'true');
  }
  await page.getByRole('button',{name:'All work',exact:true}).click();
  await page.locator('.project:last-child img').scrollIntoViewIfNeeded();await page.waitForTimeout(200);
  assert(await page.locator('.project img').evaluateAll(ns=>ns.every(n=>n.complete&&n.naturalWidth>0)),'all cover assets loaded');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no page overflow');
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(__dirname,`after-${width}.png`),fullPage:true});
  for(let i=0;i<5;i++){
   const view=page.locator('.view').nth(i);await view.click();assert(await page.locator('#detail').evaluate(n=>n.open));
   assert(await page.locator('#detail').evaluate(n=>n.scrollWidth<=n.clientWidth),'no modal overflow');
   for(const link of await page.locator('#detail .detail-links a').all()){assert.equal(await link.getAttribute('target'),'_blank');assert.match(await link.getAttribute('rel'),/noopener/);}
   await page.keyboard.press('Escape');assert.equal(await page.locator('#detail').evaluate(n=>n.open),false);assert(await view.evaluate(n=>n===document.activeElement));
  }
  checks.push(`${width}px: filter counts 5/2/2/1; all 5 modals; covers; safe links; no overflow; Escape and focus restoration`);
 }
 await page.setViewportSize({width:1440,height:1000});
 await page.getByRole('button',{name:'View project: Scientific Posters',exact:true}).click();
 await page.getByRole('button',{name:/Enlarge RExU/}).click();
 assert.match(await page.locator('#poster-title').textContent(),/RExU/);
 for(let i=0;i<8;i++){await page.keyboard.press('Tab');assert(await page.locator('#poster-lightbox').evaluate(n=>n.contains(document.activeElement)),'focus trapped');}
 await page.keyboard.press('ArrowRight');assert.match(await page.locator('#poster-title').textContent(),/S-Think/);
 await page.locator('.lightbox-image').evaluate(n=>n.decode());
 await page.screenshot({path:path.join(__dirname,'poster-viewer.png')});
 await page.keyboard.press('ArrowLeft');assert.match(await page.locator('#poster-title').textContent(),/RExU/);
 await page.keyboard.press('Escape');assert.equal(await page.locator('#poster-lightbox').evaluate(n=>n.open),false);assert(await page.locator('#detail').evaluate(n=>n.open));
 await page.keyboard.press('Escape');checks.push('Poster viewer: both originals, arrows, focus trap, Escape closes only viewer');
 await page.getByRole('button',{name:/View project: How Language Models/}).click();
 assert.equal(await page.locator('#article-frame').getAttribute('src'),null);
 assert.equal(await page.locator('#article-frame').getAttribute('sandbox'),'allow-scripts');
 await page.getByRole('button',{name:'Explore interactive article',exact:true}).click();
 const frame=page.frameLocator('#article-frame');await frame.locator('#steps button').first().waitFor();
 assert.equal(await frame.locator('#steps button').count(),6);
 for(let i=0;i<6;i++){await frame.locator('#steps button').nth(i).click();assert.match(await frame.locator('#step-text').textContent(),new RegExp(`Step ${i+1} of 6`));}
 assert.match(await frame.locator('#step-text').textContent(),/−0.075/);
 assert(await frame.locator('svg').evaluateAll(ns=>ns.every(n=>n.childElementCount>0)),'all SVG charts populated');
 const before=await frame.locator('#fig-collider').textContent();await frame.getByRole('button',{name:'Admitted only',exact:true}).click();
 assert.notEqual(await frame.locator('#fig-collider').textContent(),before);assert.match(await frame.locator('#fig-collider').textContent(),/negative link appears/);
 await frame.getByRole('button',{name:'All applicants',exact:true}).click();assert.equal(await frame.locator('#fig-collider').textContent(),before);
 for(const replay of await frame.locator('.replay').all()){await replay.click();await page.waitForTimeout(250);const id=await replay.getAttribute('data-for');assert(await frame.locator('#'+id).evaluate(n=>n.childElementCount>0));}
 await frame.locator('#steps button').nth(5).scrollIntoViewIfNeeded();
 await page.screenshot({path:path.join(__dirname,'interactive-preview.png')});
 const [full]=await Promise.all([page.waitForEvent('popup'),page.getByRole('link',{name:'Open full-page article',exact:false}).click()]);
 await full.waitForLoadState('domcontentloaded');assert(full.url().startsWith(base+'demos/causal-llm/'));
 await full.setViewportSize({width:1440,height:1000});
 await full.locator('#toc a[href="#references"]').click();await full.waitForTimeout(200);assert(full.url().endsWith('#references'));
 await full.close();
 const pixel=frame.locator('#fig-waffle [data-tip]').first();await pixel.hover();await page.waitForTimeout(150);assert.equal(await frame.locator('#tip').evaluate(n=>getComputedStyle(n).opacity),'1');
 const replay=frame.locator('.replay[data-for="fig-ladder"]');await replay.click();
 const animationStart=await frame.locator('#fig-ladder').innerHTML();await page.waitForTimeout(1000);assert.notEqual(await frame.locator('#fig-ladder').innerHTML(),animationStart,'ladder animation advances');
 for(const width of [768,390]){
  await page.setViewportSize({width,height:900});
  await frame.locator('#steps button').nth(2).click();assert.match(await frame.locator('#step-text').textContent(),/Step 3 of 6/);
  await frame.getByRole('button',{name:'Admitted only',exact:true}).click();assert.match(await frame.locator('#fig-collider').textContent(),/negative link appears/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 await page.locator('#close-detail').click();await page.locator('#article-frame').waitFor({state:'detached'});
 for(const width of [768,390]){
  await page.setViewportSize({width,height:900});await page.getByRole('button',{name:'View project: Scientific Posters',exact:true}).click();
  await page.getByRole('button',{name:/Enlarge S-Think/}).click();assert(await page.locator('#poster-lightbox').evaluate(n=>n.scrollWidth<=n.clientWidth));
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
 }
 await page.setViewportSize({width:1440,height:1000});
 for(const [name,url] of [['PruneGround','https://leduckhai.github.io/PruneGround/'],['SwarmHarm','https://swarmharm.com/'],['On the Threats and Prospects of AI Agent Swarms','https://swarmsafe.org/swarm-review/']]){
  await page.getByRole('button',{name:'View project: '+name,exact:true}).click();
  const link=page.locator('#detail .detail-links a').first();assert.equal(await link.getAttribute('href'),url);
  const [external]=await Promise.all([page.waitForEvent('popup'),link.click()]);await external.waitForLoadState('domcontentloaded');assert.equal(external.url(),url);await external.close();await page.keyboard.press('Escape');
 }
 checks.push('Additional checks: tooltips, advancing animation, article navigation, mobile/tablet stepper and collider controls, responsive poster viewer, iframe teardown, all three external project actions');
 checks.push('Causal article: lazy loading, sandbox isolation, all SVG charts, six CausalCoT steps, collider simulation, both replay controls, full-page local link');
 assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);
 const report={base,checks,errors,missing};fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
