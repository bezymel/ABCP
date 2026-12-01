const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'new.abcp-master-site');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.json':'application/json','.xml':'application/xml','.txt':'text/plain'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!f.startsWith(root)){r.statusCode=403;return r.end()}
fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end('404')}r.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');r.end(d)})}).listen(8080,()=>console.log('http://localhost:8080'));
