import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';

const gallery = {'vertical-gallery':7,'specimen-desk':6,'outcrop-layout':8,'core-orbit':12,'drift-atlas':9,'contact-grid':1};
const fingerprints = new Set();
let count=0;
for(const [slug,quantity] of Object.entries(gallery)){
 const files=(await readdir(slug+'/assets')).sort();
 const html=await readFile(slug+'/full.html','utf8');
 assert.equal(files.length,quantity, slug+' asset count');
 for(const file of files){
   assert.match(file,/^[a-z0-9-]+\.webp$/,slug+' non-photographic fallback');
   assert.ok(html.includes('assets/'+file),slug+' unreferenced asset '+file);
   const data=await readFile(slug+'/assets/'+file);
   assert.equal(data.toString('ascii',0,4),'RIFF');
   assert.equal(data.toString('ascii',8,12),'WEBP');
   assert.ok(data.length>2200,slug+' invalid or empty photograph '+file);
   const fingerprint=createHash('sha256').update(data).digest('hex');
   assert.ok(!fingerprints.has(fingerprint),slug+' duplicate asset bytes');
   fingerprints.add(fingerprint);count++;
 }
 const pack=JSON.parse(await readFile(slug+'/package.json','utf8'));
 assert.ok(pack.files.includes('assets'),slug+' excludes original art from its package');
 assert.equal(pack.exports['./assets/*'],'./assets/*',slug+' inaccessible artwork');
}
console.log('Verified the format, references, uniqueness and package export for '+count+' original photographs.');
