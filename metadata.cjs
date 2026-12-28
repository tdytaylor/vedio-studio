const http=require('node:http')
const https=require('node:https')
const dns=require('node:dns').promises
const net=require('node:net')

function publicAddress(ip){
  if(net.isIP(ip)!==4)return false
  const [a,b]=ip.split('.').map(Number)
  return a!==0&&a!==10&&a!==127&&a<224&&!(a===169&&b===254)&&!(a===172&&b>=16&&b<=31)&&!(a===192&&b===168)&&!(a===100&&b>=64&&b<=127)&&!(a===198&&(b===18||b===19))
}
async function getHtml(input,redirects=0){
  const url=new URL(input)
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.port||redirects>4)throw Error('Invalid or unsupported URL.')
  const addresses=await dns.lookup(url.hostname,{family:4,all:true})
  if(!addresses.length||addresses.some(a=>!publicAddress(a.address)))throw Error('Only public website URLs are supported.')
  const address=addresses[0].address
  return new Promise((resolve,reject)=>{
    const req=(url.protocol==='https:'?https:http).get(url,{
      lookup:(_host,opts,cb)=>cb(null,opts.all?[{address,family:4}]:address,4),
      headers:{'User-Agent':'VideoStudio/1.0','Accept':'text/html'}
    },res=>{
      if(res.statusCode>=300&&res.statusCode<400&&res.headers.location){
        res.resume()
        getHtml(new URL(res.headers.location,url).href,redirects+1).then(resolve,reject)
        return
      }
      if(res.statusCode!==200||!String(res.headers['content-type']).includes('text/html')){
        res.resume();reject(Error('Website did not return an HTML page.'));return
      }
      let size=0
      const chunks=[]
      res.on('data',chunk=>{
        size+=chunk.length
        if(size>3_000_000){req.destroy(Error('Page is too large.'));return}
        chunks.push(chunk)
      })
      res.on('end',()=>resolve({html:Buffer.concat(chunks).toString('utf8'),url:url.href}))
      res.on('error',reject)
    })
    req.setTimeout(12000,()=>req.destroy(Error('Website timed out.')))
    req.on('error',reject)
  })
}
function decode(value=''){
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi,(_,e)=>{
    if(e[0]==='#'){const n=e[1].toLowerCase()==='x'?parseInt(e.slice(2),16):Number(e.slice(1));return n<=0x10ffff?String.fromCodePoint(n):''}
    return {amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '}[e.toLowerCase()]||''
  }).trim()
}
function extract(html,base){
  const metas={}
  for(const tag of html.match(/<meta\b[^>]*>/gi)||[]){
    const attrs={}
    for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))attrs[m[1].toLowerCase()]=decode(m[2]??m[3]??m[4])
    if(attrs.property||attrs.name)metas[attrs.property||attrs.name]=attrs.content
  }
  let product={}
  function visit(obj){
    if(!obj||typeof obj!=='object')return
    if([obj['@type']].flat().includes('Product')){product=obj;return}
    for(const val of Object.values(obj))if(typeof val==='object')visit(val)
  }
  for(const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
    try{visit(JSON.parse(m[1]))}catch{}
  }
  const name=decode(product.name||metas['og:title']||html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'')
  const rawImages=[product.image||[],metas['og:image']].flat().map(x=>typeof x==='string'?x:x?.url||x?.contentUrl).filter(Boolean)
  const images=[...new Set(rawImages.flatMap(x=>{try{const u=new URL(x,base);return ['http:','https:'].includes(u.protocol)?[u.href]:[]}catch{return []}}))].slice(0,12)
  return {name,productTitle:name,description:decode(product.description||metas['og:description']||metas.description||'').replace(/<[^>]+>/g,''),sku:String(product.sku||''),specifications:(product.additionalProperty||[]).map?.(p=>[p.name,p.value].filter(Boolean).join(': ')).join('\n')||'',images}
}
module.exports={getHtml,extract,publicAddress}
