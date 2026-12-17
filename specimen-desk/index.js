const loop=(i,n)=>((i%n)+n)%n;
export class SpecimenDesk extends (globalThis.HTMLElement??class {}){
 #buttons=[];#current=0;#abort;#stage;#viewer;#opener;#zoom=1;#pan={x:0,y:0};#pointer;#observer;#timer;#visible=false;#playing=true;
 get selectedIndex(){return this.#current}
 set selectedIndex(index){if(Number.isInteger(index)&&index>=0&&index<this.#buttons.length)this.#show(index,'api')}
 connectedCallback(){
   if(this.#abort)return;
   this.#buttons=[...this.querySelectorAll('[data-thumbnail]')]; this.#stage=this.querySelector('[data-photo]');this.#viewer=this.querySelector('dialog');
   if(!this.#buttons.length||!this.#stage||!this.#viewer)return;
   this.#abort=new AbortController();const {signal}=this.#abort;
   const on=(element,type,fn)=>element.addEventListener(type,fn,{signal});
   this.#buttons.forEach((b,i)=>on(b,'click',()=>{this.#setTour(false);this.#show(i,'thumbnail')}));
   this.querySelectorAll('[data-desk-action]').forEach(b=>on(b,'click',()=>{
     const action=b.dataset.deskAction;
     if(action==='pause'){this.#setTour(!this.#playing);return}
     this.#setTour(false);
     if(action==='view'){this.#opener=b;this.#renderViewer();this.#viewer.showModal();}
     if(action==='dismiss')this.#viewer.close();
     if(action==='next'||action==='prev')this.#step(action==='next'?1:-1,'control');
     if(action==='zoom')this.#setZoom(this.#zoom===1?1.85:1);
   }));
   on(this,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      let next;
      if(e.key==='ArrowLeft')next=loop(this.#current-1,this.#buttons.length);
      if(e.key==='ArrowRight')next=loop(this.#current+1,this.#buttons.length);
      if(e.key==='Home')next=0;
      if(e.key==='End')next=this.#buttons.length-1;
      if(next===undefined)return;
      e.preventDefault();this.#setTour(false);this.#show(next,'keyboard');
      if(this.#buttons.includes(e.target))this.#buttons[next].focus();
   });
   const dragArea=this.#viewer.querySelector('[data-zoom-stage]');
   on(dragArea,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      this.#pointer={id:e.pointerId,x:e.clientX,y:e.clientY,pan:{...this.#pan}};
      if(this.#zoom>1)dragArea.setPointerCapture(e.pointerId);
   });
   on(dragArea,'pointermove',e=>{
      if(this.#pointer?.id!==e.pointerId||this.#zoom===1)return;
      const maxX=dragArea.clientWidth*.37,maxY=dragArea.clientHeight*.37;
      this.#pan={x:Math.max(-maxX,Math.min(maxX,this.#pointer.pan.x+e.clientX-this.#pointer.x)),y:Math.max(-maxY,Math.min(maxY,this.#pointer.pan.y+e.clientY-this.#pointer.y))};this.#drawZoom();
   });
   on(dragArea,'pointerup',e=>{
      if(this.#pointer?.id!==e.pointerId)return;
      const dx=e.clientX-this.#pointer.x;this.#pointer=null;
      if(this.#zoom===1&&Math.abs(dx)>55)this.#step(dx<0?1:-1,'swipe');
   });
   on(dragArea,'pointercancel',()=>{this.#pointer=null});
   on(dragArea,'dragstart',e=>e.preventDefault());
   on(this.#viewer,'close',()=>{this.#setZoom(1);this.#opener?.focus()});
   on(this,'focusin',e=>{if(!e.target.closest('[data-desk-action=pause]'))this.#setTour(false)});
   on(document,'visibilitychange',()=>this.#queue());
   this.#observer=new IntersectionObserver(([entry])=>{this.#visible=entry.isIntersecting;this.#queue()},{threshold:.6});
   this.#observer.observe(this.#stage);
   this.#show(0,'initial');this.#syncPause();
 }
 disconnectedCallback(){this.#observer?.disconnect();this.#abort?.abort();this.#abort=undefined;clearTimeout(this.#timer)}
 #syncPause(){const b=this.querySelector('[data-desk-action=pause]');if(b){b.hidden=matchMedia('(prefers-reduced-motion: reduce)').matches;b.textContent=this.#playing?'Pause autoplay':'Resume autoplay'}}
 #setTour(value){this.#playing=value;this.#syncPause();this.#queue()}
 #queue(){
    clearTimeout(this.#timer);
    if(!this.#visible||!this.#playing||!this.hasAttribute('autoplay')||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||this.#viewer.open)return;
    this.#timer=setTimeout(()=>{this.#step(1,'tour');this.#queue()},4950)
 }
 #step(d,source){this.#show(loop(this.#current+d,this.#buttons.length),source)}
 #show(i,source){
   if(i===this.#current&&source!=='initial')return;
   this.#current=i;const b=this.#buttons[i], image=b.querySelector('img');
   this.#stage.src=b.dataset.stage||image.currentSrc||image.src;this.#stage.alt=image.alt;this.#stage.toggleAttribute('data-wide',Boolean(b.dataset.stage));
   this.#buttons.forEach((node,index)=>node.setAttribute('aria-current',String(i===index)));
   this.querySelector('[data-desk-counter]').textContent=this.#number();
   if(this.#viewer.open)this.#renderViewer();
   if(source!=='initial')this.dispatchEvent(new CustomEvent('specimendeskchange',{bubbles:true,composed:true,detail:Object.freeze({index:i,source})}));
 }
 #number(){return String(this.#current+1).padStart(2,'0')+' / '+String(this.#buttons.length).padStart(2,'0')}
 #renderViewer(){
   const b=this.#buttons[this.#current],img=b.querySelector('img'),target=this.#viewer.querySelector('[data-zoom-photo]');
   target.src=img.currentSrc||img.src;target.alt=img.alt;
   this.#viewer.querySelector('[data-view-counter]').textContent=this.#number();
   this.#viewer.querySelector('[data-view-title]').textContent=b.dataset.name??img.alt;
   this.#setZoom(1);
 }
 #setZoom(value){
   this.#zoom=value;this.#pan={x:0,y:0};this.#drawZoom();
   this.#viewer.querySelector('[data-desk-action=zoom]').textContent=value>1?'Zoom out':'Zoom in';
 }
 #drawZoom(){
   const node=this.#viewer.querySelector('[data-zoom-photo]');
   node.style.transform='translate('+this.#pan.x+'px,'+this.#pan.y+'px) scale('+this.#zoom+')';
   node.parentElement.toggleAttribute('data-zoomed',this.#zoom>1);
 }
}
if(globalThis.customElements&&!customElements.get('specimen-desk'))customElements.define('specimen-desk',SpecimenDesk);
