export function wrap(value,length){return length>0&&Number.isInteger(value)?((value%length)+length)%length:-1}
export function offset(index,active,length){
 const forward=wrap(index-active,length);
 return forward>length/2?forward-length:forward;
}
export function dragStep(deltaY,threshold=48){return Math.abs(deltaY)>=threshold?(deltaY<0?1:-1):0}
export class VerticalGallery extends (globalThis.HTMLElement??class {}){
 #entries=[];#buttons=[];#viewport;#dialog;#active=0;#abort;#intersection;#timer;#touch;#moved=false;#blockedClick=0;#wheel=0;#wheelUntil=0;#opener;#tour=true;#visible=false;
 get selectedIndex(){return this.#active}
 set selectedIndex(index){if(Number.isInteger(index)&&index>=0&&index<this.#entries.length)this.#select(index,'api')}
 connectedCallback(){
   if(this.#abort)return;
   this.#viewport=this.querySelector('[data-viewport]');
   this.#dialog=this.querySelector('dialog');
   this.#entries=[...(this.#viewport?.querySelectorAll('figure[data-frame]')??[])];
   this.#buttons=[...this.querySelectorAll('[data-index]')];
   if(!this.#entries.length||this.#buttons.length!==this.#entries.length||!this.#dialog)return;
   this.#abort=new AbortController();const {signal}=this.#abort;
   const on=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal});
   this.#active=wrap(Number(this.getAttribute('start')??0),this.#entries.length);
   if(this.#active===-1)this.#active=0;
   this.#buttons.forEach((b,i)=>{
      on(b,'click',()=>{this.setTour(false);this.#select(i,'index')});
   });
   this.#entries.forEach((f,i)=>on(f.querySelector('button'),'click',e=>{
      if(performance.now()<this.#blockedClick)return;
      this.setTour(false); this.#select(i,'frame'); this.#open(e.currentTarget);
   }));
   on(this.#viewport,'wheel',e=>{
     if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;
     e.preventDefault();this.setTour(false);
     const t=performance.now();if(t<this.#wheelUntil)return;
     const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?100:1);
     this.#wheel=Math.sign(d)===Math.sign(this.#wheel)?this.#wheel+d:d;
     if(Math.abs(this.#wheel)>=26){this.#step(Math.sign(this.#wheel),'wheel');this.#wheel=0;this.#wheelUntil=t+500;}
   },{passive:false});
   on(this.#viewport,'dragstart',e=>e.preventDefault());
   on(this.#viewport,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return;
     this.#touch={id:e.pointerId,y:e.clientY};this.#moved=false;this.setTour(false)
   });
   on(this.#viewport,'pointermove',e=>{
     if(!this.#touch||this.#touch.id!==e.pointerId)return;
     const change=e.clientY-this.#touch.y;
     if(Math.abs(change)>8&&!this.#moved){this.#moved=true;this.#viewport.setPointerCapture(e.pointerId)}
     if(this.#moved)this.#viewport.style.setProperty('--drag',Math.min(55,Math.max(-55,change*.36))+'px')
   });
   on(this.#viewport,'pointerup',e=>{
     if(this.#touch?.id!==e.pointerId)return;
     if(this.#moved){this.#blockedClick=performance.now()+350;const step=dragStep(e.clientY-this.#touch.y);if(step)this.#step(step,'drag')}
     this.#touch=null;this.#viewport.style.removeProperty('--drag');
   });
   on(this.#viewport,'pointercancel',()=>{this.#touch=null;this.#viewport.style.removeProperty('--drag')});
   on(this,'keydown',e=>{
     if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
     let next;
     if(e.key==='Home')next=0;
     else if(e.key==='End')next=this.#entries.length-1;
     else if(['ArrowDown','ArrowRight','PageDown'].includes(e.key))next=wrap(this.#active+1,this.#entries.length);
     else if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))next=wrap(this.#active-1,this.#entries.length);
     if(next===undefined)return;
     e.preventDefault();this.setTour(false);this.#select(next,'keyboard');
     if(this.#buttons.includes(e.target))this.#buttons[next].focus();
   });
   on(this,'focusin',e=>{if(!e.target.closest('[data-gallery-action=pause]'))this.setTour(false)});
   for(const el of this.querySelectorAll('[data-gallery-action]')){
      on(el,'click',()=>{
        const action=el.dataset.galleryAction;
        if(action==='close')this.#dialog.close()
        else if(action==='pause')this.setTour(!this.#tour)
        else if(action==='next'||action==='previous'){this.setTour(false);this.#step(action==='next'?1:-1,'control')}
      });
   }
   on(this.#dialog,'close',()=>{
      this.#dialog.querySelector('[data-dialog-media]').replaceChildren();
      if(this.#opener?.isConnected&&document.activeElement!==this.#opener){
        const fresh=this.#entries[this.#active]?.querySelector('button');
        (this.#opener.inert?fresh:this.#opener)?.focus()
      }
   });
   on(this.ownerDocument,'visibilitychange',()=>this.#queue());
   on(matchMedia('(prefers-reduced-motion: reduce)'),'change',()=>{this.#syncControl();this.#queue()});
   this.#intersection=new IntersectionObserver(([entry])=>{this.#visible=entry.isIntersecting;this.#queue()},{threshold:.55});
   this.#intersection.observe(this.#viewport);
   this.#select(this.#active,'initial');this.#syncControl();
   requestAnimationFrame(()=>{if(this.isConnected)this.setAttribute('data-ready','')});
 }
 disconnectedCallback(){this.removeAttribute('data-ready');clearTimeout(this.#timer);this.#intersection?.disconnect();this.#abort?.abort();this.#abort=undefined}
 setTour(running){this.#tour=Boolean(running);this.#syncControl();this.#queue()}
 #syncControl(){
   const b=this.querySelector('[data-gallery-action=pause]');
   if(!b)return;
   b.hidden=matchMedia('(prefers-reduced-motion: reduce)').matches;
   b.textContent=this.#tour?'Pause autoplay':'Resume autoplay';
 }
 #queue(){
   clearTimeout(this.#timer);
   if(!this.#visible||!this.#tour||!this.hasAttribute('autoplay')||this.ownerDocument.hidden||this.#dialog.open||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   this.#timer=setTimeout(()=>{this.#step(1,'tour');this.#queue()},5400);
 }
 #step(delta,source){this.#select(wrap(this.#active+delta,this.#entries.length),source)}
 #select(index,source){
   if(index===this.#active&&source!=='initial')return;
   this.#active=index;
   this.#entries.forEach((entry,i)=>{
      const rank=offset(i,index,this.#entries.length);
      entry.style.setProperty('--rank',rank);
      entry.dataset.distance=Math.abs(rank);
      entry.toggleAttribute('data-active',i===index);
      const trigger=entry.querySelector('button');trigger.inert=rank!==0;
      trigger.setAttribute('aria-hidden',String(rank!==0));
   });
   this.#buttons.forEach((b,i)=>b.setAttribute('aria-current',i===index?'true':'false'));
   const current=this.querySelector('[data-current]');
   if(current)current.textContent=String(index+1).padStart(2,'0')+' / '+String(this.#entries.length).padStart(2,'0');
   if(this.#dialog.open)this.#showMedia();
   if(source!=='initial')this.dispatchEvent(new CustomEvent('verticalgallerychange',{bubbles:true,composed:true,detail:Object.freeze({index,source})}));
 }
 #open(opener){this.#opener=opener;this.#showMedia();this.#dialog.showModal()}
 #showMedia(){
   const figure=this.#entries[this.#active];
   const media=figure.querySelector('video[data-viewer]')??figure.querySelector('img');
   const target=this.#dialog.querySelector('[data-dialog-media]');
   if(media){const clone=media.cloneNode(true);clone.hidden=false;clone.removeAttribute('loading');if(clone.tagName==='VIDEO')clone.controls=true;target.replaceChildren(clone)}
   this.#dialog.querySelector('[data-dialog-title]').textContent=figure.dataset.title??'';
   this.#dialog.querySelector('[data-dialog-description]').textContent=figure.dataset.description??'';
   this.#dialog.querySelector('[data-dialog-counter]').textContent=String(this.#active+1).padStart(2,'0')+' / '+String(this.#entries.length).padStart(2,'0');
 }
}
if(globalThis.customElements&&!customElements.get('vertical-gallery'))customElements.define('vertical-gallery',VerticalGallery);
