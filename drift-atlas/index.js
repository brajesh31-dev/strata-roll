export const mod=(n,span)=>((n%span)+span)%span;
export function atlasTile(column,row,len){return mod(column+row*3,len)}
export class DriftAtlas extends (globalThis.HTMLElement??class {}){
 #stage;#data=[];#tiles=[];#dialog;#abort;#resize;#observer;#focus;#visible=false;#auto=true;#raf=0;#time=0;#drag;#preventUntil=0;#edge={x:0,y:0};#v={x:0,y:0};#motion;
 #x=0;#y=0;#cell=124;#cols=0;
 get pan(){return Object.freeze({x:this.#x,y:this.#y})}
 connectedCallback(){
  if(this.#abort)return;
  this.#stage=this.querySelector('[data-atlas-stage]');this.#dialog=this.querySelector('dialog');
  const source=this.querySelector('template[data-atlas-data]');
  this.#data=[...(source?.content.querySelectorAll('img')??[])];
  if(!this.#stage||!this.#dialog||!this.#data.length)return;
  this.#abort=new AbortController();const {signal}=this.#abort;
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal});
  this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  on(this.#stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    this.#auto=false;this.#sync();this.#v={x:0,y:0};this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,lastX:e.clientX,lastY:e.clientY,active:false};
  });
  on(this.#stage,'pointermove',e=>{
    const d=this.#drag;
    if(!d||d.id!==e.pointerId){
      if(e.pointerType==='mouse'&&!this.#motion.matches){const r=this.#stage.getBoundingClientRect(),x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height;
        this.#edge={x:x<.12?.14:x>.88?-.14:0,y:y<.13?.12:y>.87?-.12:0};this.#queue();}
      return;
    }
    if(!d.active&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){d.active=true;this.#stage.setPointerCapture(e.pointerId);}
    if(d.active){
      const dx=e.clientX-d.lastX,dy=e.clientY-d.lastY,dt=Math.max(12,e.timeStamp-d.t);
      this.#x+=dx;this.#y+=dy;this.#v={x:Math.max(-1.5,Math.min(1.5,dx/dt)),y:Math.max(-1.5,Math.min(1.5,dy/dt))};this.#paint();
    }
    d.t=e.timeStamp;d.lastX=e.clientX;d.lastY=e.clientY;
  });
  on(this.#stage,'pointerup',e=>{if(this.#drag?.id!==e.pointerId)return;if(this.#drag.active)this.#preventUntil=performance.now()+300;this.#drag=null;this.#queue()});
  on(this.#stage,'pointercancel',()=>{this.#drag=null;this.#v={x:0,y:0}});
  on(this.#stage,'pointerleave',()=>{this.#edge={x:0,y:0}});
  on(this.#stage,'dragstart',e=>e.preventDefault());
  on(this.#stage,'click',e=>{const tile=e.target.closest('[data-atlas-tile]');if(tile&&performance.now()>=this.#preventUntil)this.#inspect(+tile.dataset.item,this.#stage)});
  on(this.#stage,'keydown',e=>{
   const steps={ArrowRight:[-95,0],ArrowLeft:[95,0],ArrowDown:[0,-95],ArrowUp:[0,95]};
   if(!Object.hasOwn(steps,e.key))return;
   e.preventDefault();this.#auto=false;this.#sync();this.#x+=steps[e.key][0];this.#y+=steps[e.key][1];this.#paint();this.#queue();
  });
  this.querySelectorAll('[data-atlas-index]').forEach((b,i)=>on(b,'click',()=>this.#inspect(i,b)));
  on(this.querySelector('[data-atlas-close]'),'click',()=>this.#dialog.close());
  on(this.#dialog,'close',()=>this.#focus?.focus());
  on(this.querySelector('[data-atlas-pause]'),'click',()=>{this.#auto=!this.#auto;this.#sync();this.#queue()});
  on(this.#motion,'change',()=>{this.#sync();this.#queue()});on(document,'visibilitychange',()=>this.#queue());
  this.#observer=new IntersectionObserver(([e])=>{this.#visible=e.isIntersecting;this.#queue()},{threshold:.45});this.#observer.observe(this.#stage);
  this.#resize=new ResizeObserver(()=>this.#layout());this.#resize.observe(this.#stage);this.#layout();this.#sync();
 }
 disconnectedCallback(){this.#abort?.abort();this.#abort=undefined;this.#resize?.disconnect();this.#observer?.disconnect();cancelAnimationFrame(this.#raf);this.#raf=0;}
 #sync(){const b=this.querySelector('[data-atlas-pause]');b.hidden=this.#motion.matches;b.textContent=this.#auto?'Pause drift':'Resume drift'}
 #queue(){
  if(this.#raf||this.#motion.matches||!this.#visible||document.hidden||this.#dialog.open)return;
  if(this.#auto&&this.hasAttribute('autoplay')||this.#edge.x||this.#edge.y||Math.abs(this.#v.x)+Math.abs(this.#v.y)>.018){this.#time=0;this.#raf=requestAnimationFrame(this.#tick)}
 }
 #tick=(t)=>{
   this.#raf=0;
   if(this.#motion.matches||!this.#visible||document.hidden||this.#dialog.open||this.#drag)return;
   const dt=this.#time?Math.min(35,t-this.#time):0;this.#time=t;
   const auto=this.#auto&&this.hasAttribute('autoplay');
   this.#x+=(this.#v.x+this.#edge.x+(auto?.022:0))*dt;
   this.#y+=(this.#v.y+this.#edge.y+(auto?.014:0))*dt;
   this.#v.x*=.91;this.#v.y*=.91;this.#paint();
   if(auto||this.#edge.x||this.#edge.y||Math.abs(this.#v.x)+Math.abs(this.#v.y)>.018)this.#raf=requestAnimationFrame(this.#tick);
 };
 #layout(){
   this.#cell=this.#stage.clientWidth<520?106:147;
   this.#cols=Math.ceil(this.#stage.clientWidth/this.#cell)+3;
   const rows=Math.ceil(this.#stage.clientHeight/this.#cell)+3,n=this.#cols*rows;
   while(this.#tiles.length<n){const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.dataset.atlasTile='';const img=document.createElement('img');img.alt='';img.draggable=false;b.append(img);this.#stage.append(b);this.#tiles.push(b)}
   while(this.#tiles.length>n)this.#tiles.pop().remove();
   this.#paint()
 }
 #paint(){
   const qx=Math.floor(this.#x/this.#cell),qy=Math.floor(this.#y/this.#cell);
   const ax=mod(this.#x,this.#cell),ay=mod(this.#y,this.#cell);
   this.#tiles.forEach((b,i)=>{
     const col=i%this.#cols-1,row=Math.floor(i/this.#cols)-1,item=atlasTile(col-qx,row-qy,this.#data.length);
     if(b.dataset.item!==String(item)){b.dataset.item=item;b.setAttribute('aria-label',this.#data[item].alt);b.firstChild.src=this.#data[item].src;}
     b.style.transform='translate3d('+((col*this.#cell)+ax)+'px,'+((row*this.#cell)+ay)+'px,0)';
     b.style.width=this.#cell+'px';b.style.height=this.#cell+'px';
   });
 }
 #inspect(i,source){
    const item=this.#data[i];if(!item)return;
    this.#auto=false;this.#edge={x:0,y:0};this.#v={x:0,y:0};this.#sync();this.#focus=source;
    const photo=this.#dialog.querySelector('img');photo.src=item.src;photo.alt=item.alt;
    this.#dialog.querySelector('[data-atlas-title]').textContent=item.alt;
    this.#dialog.querySelector('[data-atlas-note]').textContent=item.dataset.note??'';
    this.#dialog.showModal();
 }
}
if(globalThis.customElements&&!customElements.get('drift-atlas'))customElements.define('drift-atlas',DriftAtlas);
