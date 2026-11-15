'use strict';
const fs=require('node:fs'),path=require('node:path');
const {publicFiles}=require('./public-files.cjs');
const files=publicFiles();
const output=path.resolve(__dirname,'_site');
if(path.dirname(output)!==path.resolve(__dirname)||path.basename(output)!=='_site')throw new Error('Invalid build destination');
if(fs.existsSync(output)&&fs.lstatSync(output).isSymbolicLink())throw new Error('Build destination must not be a link');
fs.rmSync(output,{recursive:true,force:true});
for(const file of files){
  const target=path.join(output,file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(path.join(__dirname,file),target);
}
fs.writeFileSync(path.join(output,'.nojekyll'),'');
console.log('Built '+files.length+' public files. Source tools, prompts and private folders are excluded.');
