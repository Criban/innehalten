const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const port = Number(process.argv[2] || 4180)
const types = {
  'impressum.html':'text/html; charset=utf-8', 'datenschutz.html':'text/html; charset=utf-8',
  'ueber.html':'text/html; charset=utf-8', 'ueber.css':'text/css',
  'robots.txt':'text/plain; charset=utf-8', 'sitemap.xml':'application/xml',
  'wasserfall.png':'image/png',
  'index.html':'text/html; charset=utf-8', 'style.css':'text/css',
  'beach.js':'text/javascript', 'strand.png':'image/png',
  'app.js':'text/javascript', 'sw.js':'text/javascript',
  'manifest.webmanifest':'application/manifest+json', 'favicon.svg':'image/svg+xml',
  'icon-180.png':'image/png', 'icon-192.png':'image/png', 'icon-512.png':'image/png',
  'strand.webp':'image/webp', 'wasserfall.webp':'image/webp',
  'strand-nina.webp':'image/webp', 'wasserfall-nina.webp':'image/webp',
  'cormorant-garamond-latin-300-normal.woff2':'font/woff2'
}
http.createServer((req,res)=>{
  const file = req.url.split('?')[0].slice(1) || 'index.html'
  if (!Object.hasOwn(types,file)) { res.writeHead(404); res.end(); return }
  fs.readFile(path.join(__dirname,file),(err,data)=>{
    res.writeHead(err ? 404 : 200, {'Content-Type':types[file],'Cache-Control':'no-cache'})
    res.end(err ? '' : data)
  })
}).listen(port,'127.0.0.1',()=>console.log(`http://127.0.0.1:${port}/`))
