'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {publicFiles}=require('./public-files.cjs');
const root=__dirname;
const allowed=new Set(publicFiles().map(file=>'/'+file));
function createPreviewServer(){
  return http.createServer((req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Cache-Control','no-store');
    if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');res.writeHead(405).end();return;}
    let requested;
    try{requested=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
    if(requested==='/')requested='/index.html';
    if(!allowed.has(requested)){res.writeHead(404).end('Not found');return;}
    const file=path.join(root,requested.slice(1));
    fs.readFile(file,(error,data)=>{
      if(error){res.writeHead(404).end('Not found');return;}
      res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.webp':'image/webp'})[path.extname(file)]);
      if(req.method==='HEAD')res.end();else res.end(data);
    });
  });
}
if(require.main===module)createPreviewServer().listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'));
module.exports={createPreviewServer};
