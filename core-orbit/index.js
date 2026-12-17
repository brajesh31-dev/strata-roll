const unit=x=>((x%1)+1)%1;
export function projectPlate(i,travel,width,height,len){
 const d=unit(i/len+travel),theta=i*2.3999632+travel*.34;
 const radius=(.22+.64*(1-d))*Math.min(width,height)*.64;
 return {x:Math.cos(theta)*radius*(width/Math.max(width*.64,height)),y:Math.sin(theta)*radius,scale:.32+(1-d)*1.36,angle:theta*18,alpha:Math.min(1,d*11,(1-d)*8),layer:Math.round((1-d)*100)};
}
export class CoreOrbit extends (globalThis.HTMLElement??class {}){
 #plates=[];#stage;#dialog;#abort;#obs;#raf=0;#visible=false;#playing=true;#drag;#suppress=0;#travel=.13;#time=0;#returnFocus;#resize;#motion;
 get position(){return this.#travel}
 set position(next){if(Number.isFinite(next)){this.#travel=next;this.#draw()}}
 connectedCallback(){
  if(this.#abort)return;
  this.#stage=this.querySelector('[data-orbit-stage]');this.#dialog=this.querySelector('dialog');
  this.#plates=[...(this.#stage?.querySelectorAll('[data-plate]')??[])];
  if(!this.#plates.length||!this.#dialog)return;
  this.#abort=new AbortController();const {signal}=this.#abort;
  if(this.#plates.length===12){
    this.#plates.forEach(original=>{
      const copy=original.cloneNode(true);
      copy.dataset.repeatedPlate='';
      this.#stage.append(copy);
    });
    this.#plates=[...this.#stage.querySelectorAll('[data-plate]')];
  }
  const on=(el,t,f,o={})=>el.addEventListener(t,f,{signal,...o});
  this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  this.#plates.forEach((b,i)=>on(b,'click',()=>{if(performance.now()>=this.#suppress)this.#inspect(i,b)}));
  this.querySelectorAll('[data-core-index]').forEach((b,i)=>on(b,'click',()=>this.#inspect(i,b)));
  for(const b of this.querySelectorAll('[data-core-action]'))on(b,'click',()=>{
    if(b.dataset.coreAction==='close')this.#dialog.close();
    else if(b.dataset.coreAction==='pause')this.#setPlaying(!this.#playing);
    else {this.#setPlaying(false);this.position+=b.dataset.coreAction==='forward'?.14:-.14;}
  });
  on(this.#stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    this.#setPlaying(false);this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:this.#travel,active:false}
  });
  on(this.#stage,'pointermove',e=>{
    if(e.pointerId!==this.#drag?.id)return;
    const dx=e.clientX-this.#drag.x,dy=e.clientY-this.#drag.y;
    if(!this.#drag.active&&Math.hypot(dx,dy)>9){this.#drag.active=true;this.#stage.setPointerCapture(e.pointerId)}
    if(this.#drag.active)this.position=this.#drag.start+(dx+dy*.45)/570;
  });
  on(this.#stage,'pointerup',e=>{if(e.pointerId!==this.#drag?.id)return;if(this.#drag.active)this.#suppress=performance.now()+330;this.#drag=null});
  on(this.#stage,'pointercancel',()=>{this.#drag=null});
  on(this.#stage,'dragstart',e=>e.preventDefault());
  on(this.#stage,'keydown',e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();this.#setPlaying(false);this.position+=['ArrowRight','ArrowDown'].includes(e.key)?.1:-.1;
  });
  on(this.#dialog,'close',()=>this.#returnFocus?.focus());
  on(this.#motion,'change',()=>{this.#sync();this.#queue()});
  on(document,'visibilitychange',()=>this.#queue());
  this.#obs=new IntersectionObserver(([e])=>{this.#visible=e.isIntersecting;this.#queue()},{threshold:.5});this.#obs.observe(this.#stage);
  this.#resize=new ResizeObserver(()=>this.#draw());this.#resize.observe(this.#stage);
  this.#sync();this.#draw();
 }
 disconnectedCallback(){this.#stage?.querySelectorAll('[data-repeated-plate]').forEach(node=>node.remove());this.#obs?.disconnect();this.#resize?.disconnect();this.#abort?.abort();this.#abort=undefined;cancelAnimationFrame(this.#raf);this.#raf=0}
 #sync(){const b=this.querySelector('[data-core-action=pause]');b.hidden=this.#motion.matches;b.textContent=this.#playing?'Pause drift':'Resume drift'}
 #setPlaying(on){this.#playing=on;this.#sync();this.#queue()}
 #queue(){cancelAnimationFrame(this.#raf);this.#raf=0;this.#time=0;if(this.hasAttribute('autoplay')&&this.#playing&&this.#visible&&!document.hidden&&!this.#motion.matches){this.#raf=requestAnimationFrame(this.#frame)}}
 #frame=(t)=>{if(this.#time)this.#travel+=Math.min(40,t-this.#time)*.000039;this.#time=t;this.#draw();this.#raf=requestAnimationFrame(this.#frame)}
 #draw(){
  if(!this.#stage||!this.#plates.length)return;
  const w=this.#stage.clientWidth,h=this.#stage.clientHeight;
  this.#plates.forEach((b,i)=>{
    const p=projectPlate(i,this.#travel,w,h,this.#plates.length);
    b.style.transform='translate(-50%,-50%) translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0) scale('+p.scale.toFixed(3)+') rotate('+p.angle.toFixed(1)+'deg)';
    b.style.opacity=p.alpha.toFixed(3);b.style.zIndex=p.layer;
    b.style.pointerEvents=p.alpha<.21?'none':'auto';
  });
 }
 #inspect(i,source){
   if(!this.#plates[i])return;
   this.#setPlaying(false);this.#returnFocus=source;
   const card=this.#plates[i],art=card.querySelector('[data-art]').cloneNode(true);
   this.#dialog.querySelector('[data-core-art]').replaceChildren(art);
   this.#dialog.querySelector('[data-core-title]').textContent=card.dataset.name;
   this.#dialog.querySelector('[data-core-note]').textContent=card.dataset.note;
   this.#dialog.showModal();
 }
}
if(globalThis.customElements&&!customElements.get('core-orbit'))customElements.define('core-orbit',CoreOrbit);
