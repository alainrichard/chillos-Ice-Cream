'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=__dirname;
function publicFiles(){
  const files=new Set(['index.html','styles.css','catalog.js','script.js','customer-tools.js','assets/logo.webp']);
  const context=vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root,'catalog.js'),'utf8'),context,{timeout:1000});
  for(const name of vm.runInContext('products.map(p=>p.image)',context)){
    if(!/^[a-z0-9-]+$/.test(name))throw new Error('Invalid product image name');
    files.add('assets/generated/'+name+'.jpg');
  }
  for(const source of ['index.html','script.js','customer-tools.js']){
    const text=fs.readFileSync(path.join(root,source),'utf8');
    for(const match of text.matchAll(/assets\/generated\/([a-z0-9-]+\.jpg)/g))files.add('assets/generated/'+match[1]);
  }
  const realRoot=fs.realpathSync(root);
  for(const file of files){
    const real=fs.realpathSync(path.join(root,file));
    if(!real.startsWith(realRoot+path.sep))throw new Error('Public file points outside the project');
  }
  return [...files].sort();
}
module.exports={publicFiles};
