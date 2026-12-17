const wrap=(x,n)=>((x%n)+n)%n;
export function anchoredZoom(scroll,anchor,oldScale,newScale){return anchor-(anchor-scroll)*newScale/oldScale}
function plate(ctx,c,r,x,y,cell,highlight,media){
 const source=media[wrap(c*3+r*5,media.length)];
 if(!source||!source.complete||!source.naturalWidth)return;
 const side=cell*.37*(highlight?1.105:1),b=x+cell*.05,d=y+cell*.05;
 const crop=Math.min(source.naturalWidth,source.naturalHeight);
 ctx.drawImage(source,(source.naturalWidth-crop)/2,(source.naturalHeight-crop)/2,crop,crop,b,d,side,side);
}
export class ContactGrid extends (globalThis.HTMLElement??class {}){
 #canvas;#context;#media=[];#abort;#resize;#observer;#visible=false;#auto=true;#frame=0;#last=0;#width=0;#height=0;#x=0;#y=0;#scale=1;#drag;#hood;#motion;#steer={x:0,y:0};
 get scale(){return this.#scale}
 get pan(){return Object.freeze({x:this.#x,y:this.#y})}
 connectedCallback(){
  if(this.#abort)return;
  this.#canvas=this.querySelector('canvas');this.#context=this.#canvas?.getContext('2d');
  if(!this.#context)return;
  this.#abort=new AbortController();const {signal}=this.#abort;const on=(el,e,f,o={})=>el.addEventListener(e,f,{signal,...o});
  this.#motion=matchMedia('(prefers-reduced-motion: reduce)');
  const artwork=[...(this.querySelector('template[data-contact-media]')?.content.querySelectorAll('img')??[])];
  this.#media=artwork.map(template=>{
    const img=new Image();
    on(img,'load',()=>{
      this.dataset.photosReady=String(this.#media.filter(item=>item.complete&&item.naturalWidth).length);
      this.#draw();
    });
    img.src=template.src;
    return img;
  });
  for(const b of this.querySelectorAll('[data-contact-action]'))on(b,'click',()=>{
    const action=b.dataset.contactAction;
    if(action==='pause'){this.#auto=!this.#auto;this.#sync();this.#queue();return}
    this.#stop();
    if(action==='reset'){this.#x=0;this.#y=0;this.#scale=1;this.#measure()}
    else this.#zoom(action==='in'?1.18:1/1.18,this.#width/2,this.#height/2)
  });
  on(this.#canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    this.#stop();this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY,baseX:this.#x,baseY:this.#y,active:false};
  });
  on(this.#canvas,'pointermove',e=>{
    const r=this.#canvas.getBoundingClientRect(), d=this.#drag;
    this.#hood={x:e.clientX-r.left,y:e.clientY-r.top};
    if(!d)this.#steer={x:(.5-this.#hood.x/Math.max(1,r.width))*.085,y:(.5-this.#hood.y/Math.max(1,r.height))*.085};
    if(d?.id===e.pointerId){
      const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.active&&Math.hypot(dx,dy)>7){d.active=true;this.#canvas.setPointerCapture(e.pointerId)}
      if(d.active){this.#x=d.baseX+dx;this.#y=d.baseY+dy}
    }
    this.#draw();
  });
  on(this.#canvas,'pointerleave',()=>{this.#hood=null;this.#steer={x:0,y:0};this.#draw()});
  on(this.#canvas,'pointerup',e=>{if(this.#drag?.id===e.pointerId)this.#drag=null});
  on(this.#canvas,'pointercancel',()=>{this.#drag=null});
  on(this.#canvas,'wheel',e=>{
    if(e.ctrlKey||document.activeElement!==this.#canvas)return;
    e.preventDefault();this.#stop();const r=this.#canvas.getBoundingClientRect();
    this.#zoom(Math.exp(Math.max(-100,Math.min(100,-e.deltaY))*.0022),e.clientX-r.left,e.clientY-r.top);
  },{passive:false});
  on(this.#canvas,'keydown',e=>{
    const offsets={ArrowRight:[-60,0],ArrowLeft:[60,0],ArrowDown:[0,-60],ArrowUp:[0,60]};
    if(Object.hasOwn(offsets,e.key)){e.preventDefault();this.#stop();this.#x+=offsets[e.key][0];this.#y+=offsets[e.key][1];this.#draw()}
    if(['+','=','-'].includes(e.key)){e.preventDefault();this.#stop();this.#zoom(e.key==='-'?1/1.18:1.18,this.#width/2,this.#height/2)}
  });
  on(this.#motion,'change',()=>{this.#sync();this.#queue()});on(document,'visibilitychange',()=>this.#queue());
  this.#observer=new IntersectionObserver(([e])=>{this.#visible=e.isIntersecting;this.#queue()},{threshold:.52});this.#observer.observe(this.#canvas);
  this.#resize=new ResizeObserver(()=>this.#measure());this.#resize.observe(this.#canvas);
  this.#measure();this.#sync();
 }
 disconnectedCallback(){cancelAnimationFrame(this.#frame);this.#frame=0;this.#observer?.disconnect();this.#resize?.disconnect();this.#abort?.abort();this.#abort=undefined}
 #stop(){this.#auto=false;this.#sync();this.#queue()}
 #sync(){const b=this.querySelector('[data-contact-action=pause]');b.hidden=this.#motion.matches;b.textContent=this.#auto?'Pause drift':'Resume drift'}
 #queue(){cancelAnimationFrame(this.#frame);this.#frame=0;this.#last=0;if(this.hasAttribute('autoplay')&&this.#auto&&!this.#motion.matches&&this.#visible&&!document.hidden)this.#frame=requestAnimationFrame(this.#tick)}
 #tick=(time)=>{const d=this.#last?Math.min(34,time-this.#last):0;this.#last=time;this.#x+=d*(.019+this.#steer.x);this.#y+=d*(-.008+this.#steer.y);this.#draw();this.#frame=requestAnimationFrame(this.#tick)}
 #measure(){
   const r=this.#canvas.getBoundingClientRect();this.#width=r.width;this.#height=r.height;
   const px=Math.min(devicePixelRatio||1,2);this.#canvas.width=Math.max(1,Math.round(r.width*px));this.#canvas.height=Math.max(1,Math.round(r.height*px));this.#context.setTransform(px,0,0,px,0,0);this.#draw();
 }
 #zoom(f,x,y){
   const next=Math.min(3.2,Math.max(.62,this.#scale*f));
   this.#x=anchoredZoom(this.#x,x,this.#scale,next);this.#y=anchoredZoom(this.#y,y,this.#scale,next);this.#scale=next;this.#draw();
 }
 #draw(){
   const ctx=this.#context;if(!ctx||this.#width<1||this.#height<1)return;
   ctx.fillStyle='#050505';ctx.fillRect(0,0,this.#width,this.#height);
   const cell=171*this.#scale,firstCol=Math.floor(-this.#x/cell)-1,firstRow=Math.floor(-this.#y/cell)-1;
   const lastCol=firstCol+Math.ceil(this.#width/cell)+3,lastRow=firstRow+Math.ceil(this.#height/cell)+3;
   const point=this.#motion.matches?null:this.#hood;
   for(let r=firstRow;r<lastRow;r++)for(let c=firstCol;c<lastCol;c++){
     const x=c*cell+this.#x,y=r*cell+this.#y;
     plate(ctx,c,r,x,y,cell,!!point&&point.x>=x&&point.x<x+cell&&point.y>=y&&point.y<y+cell,this.#media);
   }
   const out=this.querySelector('[data-contact-scale]'),value=Math.round(this.#scale*100)+'%';
   if(out.textContent!==value)out.textContent=value;
 }
}
if(globalThis.customElements&&!customElements.get('contact-grid'))customElements.define('contact-grid',ContactGrid);
