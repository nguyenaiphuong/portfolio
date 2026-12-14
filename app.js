(() => {
  'use strict';
  const projects = (window.PORTFOLIO_PROJECTS || []).filter(p => p.published);
  const categories = ['All work', ...new Set(projects.map(p => p.category))];
  const $ = id => document.getElementById(id);
  const element = (tag, cls, text) => { const n = document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n; };
  const themes = ['sage','lavender','peach','cream'];
  const safeUrl = url => { if(typeof url!=='string'||!url.trim())return null; try {const u=new URL(url,document.baseURI); if(['https:','http:','file:'].includes(u.protocol))return url;}catch{} return null; };
  function cover(p){
    const n=element('div','cover '+(themes.includes(p.theme)?p.theme:'sage'));
    if(p.coverImages?.length){
      n.classList.add('cover-posters');
      p.coverImages.filter(i=>safeUrl(i.src)).forEach(i=>{const im=element('img');im.src=i.src;im.alt=i.alt;im.loading='lazy';n.append(im);});
    }else if(safeUrl(p.cover)){
      const im=element('img');im.src=p.cover;im.alt=p.coverAlt||p.title+' project cover';im.loading='lazy';n.append(im);
    }
    return n;
  }
  function tags(items){const n=element('div','tags');(items||[]).forEach(t=>n.append(element('span','',t)));return n;}
  let current='All work', lastFocus=null;
  function render(){
    const grid=$('projects');grid.replaceChildren();
    const visible=projects.filter(p=>current==='All work'||p.category===current);
    if(!visible.length){grid.append(element('div','empty','More work coming soon.'));return;}
    visible.forEach(p=>{
      const card=element('article','project'),body=element('div','project-body'),meta=element('div','project-meta');
      card.dataset.project=p.id;
      meta.append(element('span','',p.category),element('span','',p.year||''));
      const destination=safeUrl(p.href);
      const view=element(destination?'a':'button','view',p.demo?'Read article':p.view==='posters'?'View posters':'View project');
      view.setAttribute('aria-label','View project: '+p.title);
      if(destination){
        view.href=destination;
        if(/^https?:\/\//i.test(destination)){view.target='_blank';view.rel='noopener noreferrer';}
      }else{view.type='button';view.addEventListener('click',()=>openProject(p,view));}
      view.append(element('span','','↗'));
      body.append(meta,element('h3','',p.title),element('p','project-subtitle',p.subtitle),element('p','',p.description),tags(p.tags),view);
      card.append(cover(p),body);grid.append(card);
    });
  }
  categories.forEach(c=>{const b=element('button','',c);b.type='button';b.setAttribute('aria-pressed',String(c===current));b.addEventListener('click',()=>{current=c;[...$('filters').children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();});$('filters').append(b);});
  function section(title,content){const n=element('section','detail-section');n.append(element('h3','',title),element('p','',content));return n;}
  function openProject(p,trigger){
    lastFocus=trigger;
    const posterCanvas=p.view==='posters';
    $('detail').classList.toggle('poster-canvas',posterCanvas);
    const n=$('detail-content');n.replaceChildren();
    n.append(element('p','eyebrow',p.category+' / '+(p.year||'')));
    const h=element('h2','detail-heading',p.title);h.id='detail-title';
    n.append(h,element('p','detail-intro',p.subtitle||p.description));
    if(!posterCanvas)n.append(cover(p),element('p','detail-description',p.description));
    [['My role',p.role],['The challenge',p.challenge],['My contribution',p.contribution]].forEach(([title,content])=>{if(content)n.append(section(title,content));});
    if(p.deliverables?.length)n.append(section('Deliverables',p.deliverables.join(' · ')));
    const images=(p.gallery||[]).filter(g=>safeUrl(g.src));
    if(images.length){
      const g=element('div','gallery'+(images.some(i=>i.expandable)?' gallery-posters':''));
      images.forEach((i,index)=>{
        const f=element('figure',posterCanvas?'poster-print':''),im=element('img');im.src=i.src;im.alt=i.alt||i.caption||p.title+' work sample';im.loading='lazy';
        if(i.title)f.append(element('h4','',i.title));
        if(i.expandable){const button=element('button','poster-expand');button.type='button';button.setAttribute('aria-label','Enlarge '+i.title);button.append(im,element('span','','Inspect full-resolution poster ↗'));button.addEventListener('click',()=>openPoster(images,index,button));f.append(button);}else f.append(im);
        if(i.caption)f.append(element('figcaption','',i.caption));g.append(f);
      });
      const s=element('section',posterCanvas?'poster-collection':'detail-section');if(!posterCanvas)s.append(element('h3','','Selected visuals'));s.append(g);n.append(s);
    }
    if(p.demo&&safeUrl(p.demo.src)){
      const s=element('section','detail-section article-preview');
      const explore=element('button','primary','Explore interactive article');explore.type='button';
      const iframe=element('iframe');iframe.title=p.demo.title;iframe.loading='lazy';iframe.setAttribute('sandbox','allow-scripts');iframe.referrerPolicy='no-referrer';
      iframe.dataset.src=p.demo.src;
      explore.addEventListener('click',()=>{if(!iframe.src)iframe.src=iframe.dataset.src;iframe.hidden=false;explore.setAttribute('aria-expanded','true');iframe.scrollIntoView({block:'nearest'});iframe.focus();});
      iframe.hidden=true;iframe.id='article-frame';explore.setAttribute('aria-controls',iframe.id);explore.setAttribute('aria-expanded','false');
      s.append(element('h3','','Interactive article'),element('p','','Portfolio-hosted preview · Official blog not yet published.'),explore,iframe);n.append(s);
    }
    const links=(p.links||[]).filter(l=>safeUrl(l.url));
    if(p.demo&&safeUrl(p.demo.src))links.push({label:'Open full-page article',url:p.demo.src});
    if(links.length){const d=element('div','detail-links');links.forEach(l=>{const link=element('a','primary',l.label+' ↗');link.href=l.url;link.target='_blank';link.rel='noopener noreferrer';d.append(link);});n.append(d);}
    $('detail').showModal();$('detail').scrollTop=0;$('close-detail').focus();
  }
  // A native nested dialog keeps focus inside the image viewer and restores it on close.
  const lightbox=element('dialog','lightbox');lightbox.id='poster-lightbox';lightbox.setAttribute('aria-labelledby','poster-title');
  const bar=element('div','lightbox-bar'),posterTitle=element('h2');posterTitle.id='poster-title';
  const previous=element('button','','← Previous'),next=element('button','','Next →'),close=element('button','','Close ×');
  [previous,next,close].forEach(b=>b.type='button');bar.append(posterTitle,previous,next,close);
  const full=element('a','poster-original','Open original image ↗');full.target='_blank';full.rel='noopener noreferrer';
  const image=element('img','lightbox-image');lightbox.append(bar,full,image);document.body.append(lightbox);
  function trapFocus(dialog){
    dialog.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const controls=[...dialog.querySelectorAll('button, a[href], iframe, [tabindex="0"]')].filter(n=>!n.disabled&&n.getClientRects().length);
      const first=controls[0],last=controls[controls.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    });
  }
  trapFocus(lightbox);trapFocus($('detail'));
  let posterImages=[],posterIndex=0,posterTrigger=null;
  function showPoster(index){posterIndex=(index+posterImages.length)%posterImages.length;const item=posterImages[posterIndex];image.src=item.src;image.alt=item.alt;posterTitle.textContent=item.title;full.href=item.src;lightbox.scrollTop=0;}
  function openPoster(images,index,trigger){posterImages=images;posterTrigger=trigger;showPoster(index);lightbox.showModal();close.focus();}
  previous.addEventListener('click',()=>showPoster(posterIndex-1));next.addEventListener('click',()=>showPoster(posterIndex+1));close.addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();showPoster(posterIndex-1);}if(e.key==='ArrowRight'){e.preventDefault();showPoster(posterIndex+1);}});
  lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
  lightbox.addEventListener('close',()=>posterTrigger?.focus());
  $('close-detail').addEventListener('click',()=>$('detail').close());$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close();});$('detail').addEventListener('close',()=>{$('detail-content').replaceChildren();lastFocus?.focus();});$('year').textContent=String(new Date().getFullYear());render();
})();
