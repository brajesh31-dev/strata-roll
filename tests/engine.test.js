import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wrap,offset,dragStep} from '../vertical-gallery/index.js';
test('wrapping uses the first and last real frames',()=>{
 assert.equal(wrap(-1,7),6);
 assert.equal(wrap(7,7),0);
 assert.equal(wrap(1,0),-1);
 assert.equal(wrap(0.4,7),-1);
});
test('offsets keep adjacent frames around the center across the seam',()=>{
 assert.equal(offset(6,0,7),-1);
 assert.equal(offset(0,6,7),1);
 assert.equal(offset(3,3,7),0);
});
test('a short drag does not change selection',()=>{
 assert.equal(dragStep(47),0);
 assert.equal(dragStep(-70),1);
 assert.equal(dragStep(55),-1);
});
import {matchingCategory} from '../outcrop-layout/index.js';
test('category filtering preserves explicit matching',()=>{
 assert.equal(matchingCategory('all','fold'),true);
 assert.equal(matchingCategory('fault','fold'),false);
 assert.equal(matchingCategory('fault','fault'),true);
});
import {projectPlate} from '../core-orbit/index.js';
test('depth projection returns bounded finite scale and alpha',()=>{
 const a=projectPlate(7,1.5,1000,450,12);
 assert.ok([a.x,a.y,a.angle,a.scale].every(Number.isFinite));
 assert.ok(a.alpha>=0&&a.alpha<=1);
 assert.notEqual(a.x,projectPlate(7,1.61,1000,450,12).x);
});
import {atlasTile} from '../drift-atlas/index.js';
test('negative grid coordinates wrap to real atlas plates',()=>{
 assert.equal(atlasTile(-1,0,9),8);
 assert.equal(atlasTile(8,-3,9),8);
 assert.notEqual(atlasTile(1,1,9),atlasTile(1,2,9));
});
import {anchoredZoom} from '../contact-grid/index.js';
test('contact zoom keeps the world position under the pointer',()=>{
 const anchor=320,fromScale=1.2,toScale=2.05,oldPan=-40;
 const next=anchoredZoom(oldPan,anchor,fromScale,toScale);
 assert.ok(Math.abs((anchor-next)/toScale-(anchor-oldPan)/fromScale)<1e-10);
});
