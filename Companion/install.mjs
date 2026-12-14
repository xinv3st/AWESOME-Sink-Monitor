import fs from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const here=dirname(fileURLToPath(import.meta.url));
const root=join(process.env.APPDATA,'Elgato','StreamDeck','Plugins','dk.udbyandersen.factory-deck.sdPlugin');
const bin=join(root,'bin');
const plugin=join(bin,'plugin.js'), helper=join(bin,'sink.mjs');
const backup=join(bin,'FactoryDeckSink-original.js');
const digest=data=>createHash('sha256').update(data).digest('hex');
const original='a71e9a3ce4c356451931cff94d6f880066de942cf5f99aa10ab8e1f8f667154e';
const read=f=>fs.readFileSync(f);
if(JSON.parse(read(join(root,'manifest.json')).toString().replace(/^\uFEFF/,'')).Version!=='1.9.1.0')throw Error('Requires Factory Deck 1.9.1.0');
const current=read(plugin);
const saved=fs.existsSync(backup)?read(backup):current;
if(digest(saved)!==original)throw Error('Unsupported or modified Factory Deck build. Nothing changed.');
const {build}=await import('./build.mjs');
const next=Buffer.from(build(saved.toString()));
const source=read(join(here,'sink.mjs'));
const installed=current.equals(next)&&fs.existsSync(helper)&&read(helper).equals(source);
if(process.argv.includes('--restore')){
 if(!installed)throw Error('Installed files have changed. No files restored.');
 fs.writeFileSync(plugin+'.restore',saved,{flag:'wx'});
 fs.renameSync(plugin+'.restore',plugin);
 fs.unlinkSync(helper);
 console.log('Original Factory Deck restored.');
} else if(installed)console.log('Already installed.');
else {
 if(!current.equals(saved)||fs.existsSync(helper))throw Error('Existing modification detected. Nothing changed.');
 if(!fs.existsSync(backup))fs.writeFileSync(backup,saved,{flag:'wx'});
 const temp=plugin+'.sink.mjs';
 fs.writeFileSync(temp,next,{flag:'wx'});
 try{
  if(spawnSync(process.execPath,['--check',temp]).status!==0)throw Error('Syntax check failed');
  fs.writeFileSync(helper,source,{flag:'wx'});
  try {fs.renameSync(temp,plugin)}catch(e){fs.unlinkSync(helper);throw e}
 } finally {if(fs.existsSync(temp))fs.unlinkSync(temp)}
 console.log('AWESOME Sink Monitor installed. Restart Stream Deck.');
}
