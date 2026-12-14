const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const base=process.env.PORTFOLIO_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({ignoreHTTPSErrors:true});const errors=[],missing=[],checks=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url())});
 async function clickCard(id){const c=page.locator(`[data-project="${id}"] .cover`);await c.scrollIntoViewIfNeeded();const box=await c.boundingBox();await page.mouse.click(box.x+box.width/2,box.y+box.height/2);}
 await page.goto(base);
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:width===390?844:1000});
  for(const [category,count]of [['All work',5],['Websites',2],['Blogs',2],['Posters & slides',1]]){await page.getByRole('button',{name:category,exact:true}).click();assert.equal(await page.locator('.project').count(),count);}
  await page.getByRole('button',{name:'All work',exact:true}).click();
  for(const img of await page.locator('.project img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(n=>n.decode());}
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  for(const selector of ['.project p','.project-subtitle','.project-meta','.tags span','.filterbar button','nav','.view'])assert(await page.locator(selector).first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=15),selector+' font >=15px');
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(__dirname,`after-${width}.png`),fullPage:true});
  for(const id of ['pruneground','swarmharm','swarm-review','causal-llm']){
   await clickCard(id);assert(await page.locator('#detail').evaluate(n=>n.open));assert.equal(await page.locator('#detail iframe').count(),0);assert.equal(await page.locator('#detail .gallery').count(),0);assert(!(await page.locator('#detail').textContent()).includes('Selected visuals'));
   for(const title of ['My role','The challenge','My contribution','Deliverables'])assert.equal(await page.locator('#detail').getByRole('heading',{name:title,exact:true}).count(),1);
   assert(await page.locator('#detail').evaluate(n=>n.scrollWidth<=n.clientWidth));assert.equal(await page.locator('#detail .detail-links a').count(),1);
   if(id==='pruneground'||id==='swarmharm'){const link=page.getByRole('link',{name:'Visit website',exact:false});assert.equal(await link.getAttribute('href'),id==='pruneground'?'https://leduckhai.github.io/PruneGround/':'https://swarmharm.com/');assert.equal(await link.getAttribute('target'),'_blank');if(id==='pruneground')assert.match(await page.locator('#detail').textContent(),/oral presentation at EMNLP \(A\*\)/);}
   if(id==='causal-llm'){const a=page.getByRole('link',{name:'Open full page article',exact:false});assert.equal(await a.getAttribute('href'),'demos/causal-llm/index.html');}
   await page.screenshot({path:path.join(__dirname,`${id}-details-${width}.png`)});await page.keyboard.press('Escape');await page.locator('#detail-content').waitFor({state:'hidden'});
  }
  await clickCard('scientific-posters');assert.equal(await page.locator('#detail.poster-canvas').count(),0);assert.equal(await page.locator('.poster-print').count(),2);assert.match(await page.locator('#detail-title').textContent(),/^RExU/);assert.equal(await page.locator('#detail img').count(),2);assert.equal(await page.locator('#detail figcaption').count(),2);
  assert.deepEqual(await page.locator('.poster-print .detail-heading').allTextContents(),['RExU — Recovery-Expert Unlearning for Mixture-of-Experts LLMs','S-Think — Reasoning-Aware Medical Image Segmentation']);assert.equal(await page.locator('#detail-title').count(),1);for(const img of await page.locator('#detail img').all())await img.evaluate(n=>n.decode());await page.screenshot({path:path.join(__dirname,`rexu-details-${width}.png`)});
  await page.getByRole('button',{name:/Enlarge RExU/}).click();assert(await page.locator('#poster-lightbox').evaluate(n=>n.open));await page.keyboard.press('ArrowRight');assert.match(await page.locator('#poster-title').textContent(),/^S-Think/);await page.keyboard.press('ArrowLeft');assert.match(await page.locator('#poster-title').textContent(),/^RExU/);await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  checks.push(`${width}px: 5/2/2/1 filters; text >=15px; all 4 website/blog detail modals with role, challenge, contribution, deliverables; PruneGround EMNLP oral and correct Visit website links; no Selected visuals or iframe; one full-page Causal action; RExU then S-Think, both captions, enlargement and keyboard navigation; no overflow`);
 }
 await clickCard('causal-llm');const [article]=await Promise.all([page.waitForEvent('popup'),page.getByRole('link',{name:'Open full page article',exact:false}).click()]);await article.waitForLoadState('domcontentloaded');assert.equal(article.url(),base+'demos/causal-llm/index.html');await article.locator('#steps button').nth(5).click();assert.match(await article.locator('#step-text').textContent(),/Step 6 of 6/);await article.getByRole('button',{name:'Admitted only',exact:true}).click();assert.match(await article.locator('#fig-collider').textContent(),/negative link appears/);await article.close();
 checks.push('Website contribution details restored; full-page article action opens original local HTML with working stepper and collider controls');
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);const report={base,checks,errors,missing};fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
