import {createHash} from 'node:crypto';
import {copyFile,cp,mkdir,mkdtemp,readFile,readdir,writeFile,rm} from 'node:fs/promises';
import {join,resolve,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';

const root=process.cwd(), dest=resolve(process.argv[2]??'release-artifacts');
const owner='brajesh31-dev',version='1.0.0',registry='https://npm.pkg.github.com';
const repo='git+https://github.com/brajesh31-dev/strata-roll.git';
const slugs=['vertical-gallery','specimen-desk','outcrop-layout','core-orbit','drift-atlas','contact-grid'];
const json=x=>JSON.stringify(x,null,2)+'\n';
const image=await mkdtemp(join(tmpdir(),'strata-roll-registry-'));
const report=[];
await mkdir(dest,{recursive:true});
const published={
 repository:{type:'git',url:repo},publishConfig:{registry},
 license:'MIT',type:'module',
};
async function pack(dir,name,v){
 const std=execFileSync('npm',['pack',dir,'--ignore-scripts','--json','--pack-destination',dest],{cwd:root,encoding:'utf8'});
 const [out]=JSON.parse(std);
 if(!out?.filename||out.name!==name||out.version!==v)throw new Error('Unexpected archive identity: '+name);
 const path=join(dest,basename(out.filename));
 const bytes=await readFile(path);
 report.push({name,version:v,archive:basename(path),sha256:createHash('sha256').update(bytes).digest('hex'),integrity:'sha512-'+createHash('sha512').update(bytes).digest('base64')});
}
try{
 const umbrella=join(image,'collection');await mkdir(umbrella);
 const exports={'.':'./index.js'}, modules=[];
 for(const slug of slugs){
  const origin=join(root,slug), source=JSON.parse(await readFile(join(origin,'package.json'),'utf8'));
  const standalone=join(image,slug), bundled=join(umbrella,slug);
  await Promise.all([mkdir(standalone),mkdir(bundled)]);
  const entry=typeof source.exports==='string'?{'.':source.exports}:source.exports;
  if(!entry['.']||!Array.isArray(source.files)||source.files.some(f=>basename(f)!==f))throw Error('Invalid component manifest: '+slug);
  for(const file of source.files) await Promise.all([cp(join(origin,file),join(standalone,file),{recursive:file==='assets'}),cp(join(origin,file),join(bundled,file),{recursive:file==='assets'})]);
  const name='@'+owner+'/'+slug;
  await writeFile(join(standalone,'package.json'),json({...source,...published,name,repository:{...published.repository,directory:slug}}));
  for(const [part,rel] of Object.entries(entry)){
    const media=part==='./assets/*'&&rel==='./assets/*';
    if(!media&&(!rel.startsWith('./')||basename(rel)!==rel.slice(2)))throw Error('Invalid component export: '+rel);
    exports['./'+slug+(part==='.'?'':'/'+part.slice(2))]='./'+slug+'/'+rel.slice(2);
  }
  modules.push('export * from '+JSON.stringify('./'+slug+'/'+entry['.'].slice(2))+';');
  await pack(standalone,name,source.version);
 }
 await writeFile(join(umbrella,'index.js'),modules.join('\n')+'\n');
 await copyFile(join(root,'LICENSE'),join(umbrella,'LICENSE'));
 await copyFile(join(root,'README.md'),join(umbrella,'README.md'));
 await writeFile(join(umbrella,'package.json'),json({
  ...published,name:'@'+owner+'/strata-roll',version,description:'Six standalone Strata Roll browser UI components.',exports,
  files:['index.js','README.md','LICENSE',...slugs],
 }));
 await pack(umbrella,'@'+owner+'/strata-roll',version);
 await writeFile(join(dest,'PACKAGES.json'),json(report));
 await writeFile(join(dest,'SHA256SUMS'),report.map(x=>x.sha256+'  '+x.archive).join('\n')+'\n');
 const smoke=join(image,'smoke');await mkdir(smoke);
 execFileSync('npm',['install','--offline','--ignore-scripts','--no-audit','--no-fund',...report.map(x=>join(dest,x.archive))],{cwd:smoke,stdio:'inherit'});
 for(const entry of report){
   execFileSync('node',['--input-type=module','-e','await import('+JSON.stringify(entry.name)+')'],{cwd:smoke,stdio:'inherit'});
 }
 for(const slug of slugs){
   const media=(await readdir(join(root,slug,'assets'))).sort()[0];
   const path='@'+owner+'/strata-roll/'+slug;
   const standalone='@'+owner+'/'+slug;
   const check='import {existsSync} from "node:fs"; await import('+JSON.stringify(path)+'); for(const url of '+JSON.stringify([path+'/assets/'+media,standalone+'/assets/'+media])+'){if(!existsSync(new URL(import.meta.resolve(url))))throw Error("Asset export failed: "+url)}';
   execFileSync('node',['--input-type=module','-e',check],{cwd:smoke,stdio:'inherit'});
 }
 console.log('Verified all '+report.length+' archive installs, including the umbrella exports.');
} finally {await rm(image,{recursive:true,force:true});}
