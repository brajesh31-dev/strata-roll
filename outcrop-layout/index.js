export function matchingCategory(request,actual){return request==='all'||request===actual}
export class OutcropLayout extends (globalThis.HTMLElement??class {}){
 #tiles=[];#filters=[];#visible=[];#dialog;#stage;#current=-1;#abort;#observer;#timer;#intersect=false;#tour=true;#opener;
 connectedCallback(){
  if(this.#abort)return;
  this.#tiles=[...this.querySelectorAll('[data-piece]')];this.#filters=[...this.querySelectorAll('[data-filter]')];
  this.#dialog=this.querySelector('dialog');this.#stage=this.querySelector('[data-outcrop-grid]');
  if(!this.#dialog||!this.#tiles.length||!this.#filters.length||!this.#stage)return;
  this.#abort=new AbortController();const {signal}=this.#abort;
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal});
  this.#filters.forEach(b=>on(b,'click',()=>{this.#setTour(false);this.filter(b.dataset.filter)}));
  this.#tiles.forEach((tile,i)=>{
    const b=tile.querySelector('button');
    on(b,'click',()=>{this.#setTour(false);this.#opener=b;this.#current=i;this.#paint();this.#dialog.showModal()});
    on(b,'pointermove',e=>{
      if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const rect=b.getBoundingClientRect();
      b.style.setProperty('--pan-x',((e.clientX-rect.left)/rect.width-.5)*9+'px');
      b.style.setProperty('--pan-y',((e.clientY-rect.top)/rect.height-.5)*9+'px');
    });
    on(b,'pointerleave',()=>{b.style.removeProperty('--pan-x');b.style.removeProperty('--pan-y')});
  });
  for(const b of this.querySelectorAll('[data-outcrop-action]'))on(b,'click',()=>{
    const action=b.dataset.outcropAction;
    if(action==='pause')this.#setTour(!this.#tour);
    else if(action==='close')this.#dialog.close();
    else this.#navigate(action==='next'?1:-1);
  });
  on(this.#dialog,'keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();this.#navigate(e.key==='ArrowRight'?1:-1)
  });
  on(this.#dialog,'close',()=>this.#opener?.focus());
  on(this,'focusin',e=>{if(!e.target.closest('[data-outcrop-action=pause]'))this.#setTour(false)});
  on(document,'visibilitychange',()=>this.#queue());
  this.#observer=new IntersectionObserver(([e])=>{this.#intersect=e.isIntersecting;this.#queue()},{threshold:.48});
  this.#observer.observe(this.#stage);this.filter('all');this.#syncPause();
 }
 disconnectedCallback(){this.#abort?.abort();this.#abort=undefined;this.#observer?.disconnect();clearTimeout(this.#timer)}
 filter(category){
  const selected=this.#filters.find(b=>b.dataset.filter===category);
  if(!selected)return;
  this.#filters.forEach(b=>b.setAttribute('aria-pressed',String(b===selected)));
  this.#visible=[];
  this.#tiles.forEach((tile,i)=>{const found=matchingCategory(category,tile.dataset.category);tile.hidden=!found;if(found)this.#visible.push(i)});
  this.querySelector('[data-outcrop-count]').textContent=this.#visible.length+' plates';
  this.dispatchEvent(new CustomEvent('outcropfilter',{bubbles:true,composed:true,detail:Object.freeze({category,count:this.#visible.length})}));
 }
 #syncPause(){const b=this.querySelector('[data-outcrop-action=pause]');b.hidden=matchMedia('(prefers-reduced-motion: reduce)').matches;b.textContent=this.#tour?'Pause autoplay':'Resume autoplay'}
 #setTour(on){this.#tour=on;this.#syncPause();this.#queue()}
 #queue(){
   clearTimeout(this.#timer);
   if(!this.#intersect||!this.#tour||!this.hasAttribute('autoplay')||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   this.#timer=setTimeout(()=>{const i=this.#filters.findIndex(b=>b.getAttribute('aria-pressed')==='true');this.filter(this.#filters[(i+1)%this.#filters.length].dataset.filter);this.#queue()},5700)
 }
 #navigate(delta){
  if(!this.#visible.length)return;
  this.#current=this.#visible[(this.#visible.indexOf(this.#current)+delta+this.#visible.length)%this.#visible.length];this.#paint();
 }
 #paint(){
    const tile=this.#tiles[this.#current],source=tile.querySelector('img'), photo=this.#dialog.querySelector('[data-outcrop-photo]');
    photo.src=source.currentSrc||source.src;photo.alt=source.alt;
    this.#dialog.querySelector('[data-outcrop-title]').textContent=tile.dataset.title;
    this.#dialog.querySelector('[data-outcrop-note]').textContent=tile.dataset.note;
    const rail=this.#dialog.querySelector('[data-outcrop-thumbnails]');rail.replaceChildren();
    for(const i of this.#visible){const source=this.#tiles[i].querySelector('img'),b=document.createElement('button');b.type='button';b.setAttribute('aria-label',source.alt);b.setAttribute('aria-current',String(i===this.#current));b.append(source.cloneNode());b.addEventListener('click',()=>{this.#current=i;this.#paint();this.#dialog.querySelector('[data-outcrop-thumbnails] [aria-current=true]')?.focus()});rail.append(b);}
 }
}
if(globalThis.customElements&&!customElements.get('outcrop-layout'))customElements.define('outcrop-layout',OutcropLayout);
