const esbuild = require('esbuild')
const { execFile } = require('node:child_process')
const fs = require('node:fs')
const http = require('node:http')
const {getHtml,extract}=require('./metadata.cjs')
function startGateway(buildPort){
  const server=http.createServer(async(req,res)=>{
    if(req.url==='/pdf.worker.min.mjs'){
      res.setHeader('Content-Type','text/javascript')
      fs.createReadStream(require.resolve('pdfjs-dist/build/pdf.worker.min.mjs')).pipe(res)
      return
    }
    if(req.url==='/api/product-metadata'&&req.method==='POST'){
      res.setHeader('Content-Type','application/json')
      if(req.headers.origin&&req.headers.origin!==('http://'+req.headers.host)){
        res.writeHead(403).end(JSON.stringify({error:'Invalid origin.'}));return
      }
      try{
        let body=''
        for await(const chunk of req){body+=chunk;if(body.length>8192)throw Error('Request too large.')}
        const {url}=JSON.parse(body)
        const result=await getHtml(url)
        const data=extract(result.html,result.url)
        if(!data.name)throw Error('No product metadata found. Enter the details manually.')
        res.end(JSON.stringify(data))
      }catch(error){res.writeHead(400).end(JSON.stringify({error:error.message||'Unable to read this website.'}))}
      return
    }
    const proxy=http.request({hostname:'127.0.0.1',port:buildPort,path:req.url,method:req.method,headers:req.headers},up=>{
      res.writeHead(up.statusCode,up.headers);up.pipe(res)
    })
    proxy.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()})
    req.on('close',()=>{if(!req.complete)proxy.destroy()})
    res.on('close',()=>proxy.destroy())
    req.pipe(proxy)
  })
  return new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve(server.address().port)))
}
async function start() {
  const ctx = await esbuild.context({
    entryPoints: ['app.jsx'], bundle: true, outdir: 'preview',
    sourcemap: true, logLevel: 'info'
  })
  await ctx.watch()
  await ctx.rebuild()
  const { port:buildPort } = await ctx.serve({ host: '127.0.0.1', servedir: 'preview' })
  const port=await startGateway(buildPort)
  const url = 'http://127.0.0.1:' + port
  console.log('Video Studio: ' + url + '  |  Ctrl+C to stop')
  if(!process.env.STUDIO_TEST)fs.writeFileSync('preview-url.txt', url)
  if (process.argv.includes('--open')) {
    execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url])
  }
}
start().catch(error=>{console.error(error);process.exit(1)})
