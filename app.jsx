import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Play,Pause,Link2,Clapperboard,Plus,ArrowLeft,ArrowRight,Check,Send,Undo,Redo,Download,Share2,Maximize,PanelLeft,PanelRight,X,Folder,Volume2,VolumeX,Package,ChevronRight,Search,Sun,Moon,Trash2,AtSign,MessageSquare,FileText,Sparkles,Save,RefreshCw} from 'lucide-react'
import photos from './photos.json'
import './style.css'

const tools=['URL to Video','Ad Clone']
const icons=[Link2,Clapperboard]
const products=['StudioView 27','Pulse Watch','Hive Edge Server']
const descriptions=['A 27-inch display for everyday work. Check your laptop ports before choosing a cable.','A smartwatch with activity tracking and glanceable notifications.','A rack-mounted server with front-access storage bays for growing teams.']
const styles=['Product focus','Editorial','Split screen']
const effects=['Push in','Pull back','Orbit','Slide']
const voices=['Alex','Maya','Jordan']
const formats=['16:9','9:16','1:1']
const colors=['#0a4549','#182333','#513d35']
const mark=<span className="mark"><Play size={18} fill="currentColor"/></span>
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
const uid=()=>Date.now()+Math.random()
const samplePrompt='Create a 30-second product video for the StudioView 27 monitor. Show a typical office setup, highlight the display, and explain how to check laptop compatibility before buying.'
const homeProject=()=>({...project(),prompt:samplePrompt})
const estimateTokens=text=>Math.ceil(text.length/4)
const sceneTokens=scenes=>scenes.reduce((sum,s)=>sum+estimateTokens(s.title+' '+s.text),0)
function project(id=0){
  return {id:uid(),tool:'AI Studio',idProduct:id,name:products[id],description:descriptions[id],price:['$349','$199','$2,499'][id],prompt:'',files:[],assets:[0,1,2],logo:'',promo:false,cta:'Explore the product',ratio:'16:9',duration:30,language:'English',audience:'IT buyers',brand:'PartnerFirst',voice:'Maya',speaker:'Voiceover',style:0,script:0,tone:'Professional',scenes:[],notes:[],chat:[],versions:[],tokens:0,caption:true,music:'Off',rate:1,subtitle:'Classic',updated:Date.now()}
}
const image=(p,n)=>n<3?photos[p.idProduct*3+n]:p.files[n-3]?.src
function scripts(p){
  const hooks=['What should you look for in '+p.name+'?','A better setup starts with '+p.name+'.','Meet '+p.name+'.','Here’s a closer look at '+p.name+'.']
  const points=['Start with the way you work.','See what changes in your daily routine.','Take a look at the details.','Here’s how it fits into your space.']
  const lines=[hooks[p.script],p.description,points[p.script],p.cta+(p.promo?' · '+p.price:'')]
  if(p.tone==='Friendly') lines[0]='Hey! '+lines[0]
  if(p.tone==='Concise') lines[0]=p.name+' in focus.'
  if(p.language==='Spanish') return ['Conoce '+p.name+'.','Descubre sus funciones.','Mira los detalles.','Más información.']
  if(p.language==='French') return ['Découvrez '+p.name+'.','Explorez ses fonctions.','Voyez les détails.','En savoir plus.']
  return lines
}
function draft(p,lines=scripts(p)){
  return lines.map((text,i)=>({text:text.slice(0,1000),title:['Introducing '+p.name,'In action','A closer look',p.cta][i]||p.name,asset:p.assets[i%p.assets.length]??0,move:effects[i%4],duration:p.duration/lines.length}))
}
const samples=products.map((name,i)=>{
  const p=project(i)
  return {...p,scenes:draft(p),title:name+' overview'}
})
function Field({label,value,onChange,options,area=false}){
  const props={value,onChange:e=>onChange(e.target.value)}
  return <label>{label}{options?<select {...props}>{options.map(o=><option key={o}>{o}</option>)}</select>:area?<textarea maxLength={1000} {...props}/>:<input {...props}/>}</label>
}
function Choices({items,value,set}){
  return <div className="row wrap">{items.map(item=><button key={item} className={value===item?'selected':''} onClick={()=>set(item)}>{item}</button>)}</div>
}
function Btn({children,icon:Icon,primary,action,...props}){
  return <button className={primary?'primary':''} onClick={action} {...props}>{Icon&&<Icon size={17}/>}{children}</button>
}
function Shot({p,s,mini=false,play=false,offset}){
  return <div className={'shot layout'+p.style+' '+(mini?'mini':'')} style={{aspectRatio:p.ratio.replace(':','/'),background:colors[p.color]}}>
    <img className={play||offset!=null?'motion '+s.move.replaceAll(' ',''):''} src={image(p,s.asset)} style={{animationDuration:s.duration+'s',animationPlayState:offset==null?'running':'paused',animationDelay:offset==null?'0s':-offset+'s'}}/>
    {p.logo&&<img className="logo" src={p.logo}/>}
    {p.style===2&&<img className="detail" src={image(p,(s.asset+1)%3)}/>}
    {p.speaker==='Avatar'&&<div className="presenter"><img src={photos[9+voices.indexOf(p.voice)]}/></div>}
    <strong>{s.title}</strong>
    {p.caption&&<span className={'caption '+p.subtitle}>{s.text}</span>}
  </div>
}
const catalogKey='video-studio-products'
function productDetails(item,url=''){
  return {id:uid(),name:item.name,price:item.price,description:item.description,idProduct:item.idProduct,url,thumbnail:item.thumbnail||''}
}
function readCatalog(){
  try{
    const records=JSON.parse(localStorage.getItem(catalogKey))
    if(Array.isArray(records))return records
  }catch{}
  return samples.map(item=>productDetails(item))
}
function App(){
  const [catalog,setCatalog]=useState(readCatalog)
  const [record,setRecord]=useState(null)
  const [returnPage,setReturnPage]=useState('Home')
  const [catalogError,setCatalogError]=useState('')
  const [projects,store]=useState(()=>{try{return JSON.parse(localStorage.getItem('studio-v1'))||samples}catch{return samples}})
  const [p,update]=useState(homeProject)
  const [theme,setTheme]=useState(()=>localStorage.getItem('studio-theme')==='dark'?'dark':'light')
  useEffect(()=>{
    document.documentElement.dataset.theme=theme
    localStorage.setItem('studio-theme',theme)
  },[theme])
  const themeButton=<Btn icon={theme==='light'?Moon:Sun} aria-label={theme==='light'?'Switch to dark mode':'Switch to light mode'} title={theme==='light'?'Dark mode':'Light mode'} action={()=>setTheme(theme==='light'?'dark':'light')}/>
  const [page,go]=useState('Home')
  const [step,setStep]=useState(0)
  const [urlError,setUrlError]=useState('')
  const [modal,show]=useState('')
  const [busy,setBusy]=useState(null)
  const [query,search]=useState('')
  const [msg,message]=useState('')
  const [index,select]=useState(0)
  const [position,seek]=useState(0)
  const [playing,play]=useState(false)

  const [previewIndex,setPreviewIndex]=useState(0)
  const [previewPlay,setPreviewPlay]=useState(false)
  const [muted,mute]=useState(false)
  const [left,toggleLeft]=useState(true)
  const [right,toggleRight]=useState(true)
  const [cloneError,setCloneError]=useState('')
  const [selection,choose]=useState([0])
  const [custom,setCustom]=useState(false)
  const [scriptText,setText]=useState('')
  const chatLog=useRef(null)
  useEffect(()=>{
    const log=chatLog.current
    if(log)log.scrollTop=log.scrollHeight
  },[p.chat,p.notes,right,page])
  const [past,history]=useState([])
  const [future,redo]=useState([])
  const [notice,notify]=useState('')
  const [pickerOrigin,setPickerOrigin]=useState('')
  const [productSearch,setProductSearch]=useState('')
  const [pickedId,setPickedId]=useState(null)
  const [batch,setBatch]=useState([])
  const [format,setFormat]=useState('1080p')
  const [saved,setSaved]=useState(true)
  const fileInput=useRef(null)
  const timer=useRef()
  const screen=useRef()
  const track=useRef()
  const resumeAfterDrag=useRef(false)
  const scriptPanel=useRef(null)
  const total=p.scenes.reduce((a,s)=>a+s.duration,0)
  const current=p.scenes[index]||p.scenes[0]
  const start=i=>p.scenes.slice(0,i).reduce((a,s)=>a+s.duration,0)
  const allAssets=[0,1,2,...p.files.map((f,i)=>f.src?i+3:null).filter(i=>i!==null)]
  const change=patch=>update(old=>({...old,...patch}))
  const field=(key,label,options,area)=> <Field label={label} value={p[key]} options={options} area={area} onChange={v=>change({[key]:v})}/>
  const choice=(key,items)=> <Choices items={items} value={p[key]} set={v=>change({[key]:v})}/>
  useEffect(()=>{try{localStorage.setItem('studio-v1',JSON.stringify(projects));setSaved(true)}catch{setSaved(false)}},[projects])
  useEffect(()=>{
    if(page==='Editor') store(old=>[p,...old.filter(x=>x.id!==p.id)])
  },[p,page])
  useEffect(()=>{if(notice){const t=setTimeout(()=>notify(''),2500);return ()=>clearTimeout(t)}},[notice])
  useEffect(()=>{
    if(!playing)return
    let last=performance.now()
    let frame
    function tick(now){
      const delta=(now-last)*p.rate/1000
      last=now
      seek(v=>Math.min(total,v+delta))
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[playing,total,p.rate])
  function sceneAt(value){
    const found=p.scenes.findIndex((_,i)=>start(i+1)>value)
    return found<0?Math.max(0,p.scenes.length-1):found
  }
  useEffect(()=>{
    if(playing&&position>=total)play(false)
    select(sceneAt(position))
  },[position,total,playing])
  useEffect(()=>{
    const panel=scriptPanel.current
    const line=panel?.querySelector('.line.selected')
    if(line&&panel.scrollHeight>panel.clientHeight){
      const bounds=panel.getBoundingClientRect()
      const row=line.getBoundingClientRect()
      if(row.top<bounds.top||row.bottom>bounds.bottom)panel.scrollTop+=row.top-bounds.top-10
    }
  },[index,left])
  useEffect(()=>{
    if(!playing||muted||!current||p.speaker==='None'||!window.speechSynthesis)return
    speak(current.text,current.voiceVersion)
    return ()=>window.speechSynthesis.cancel()
  },[index,muted,playing])

  useEffect(()=>{
    if(!previewPlay||modal!=='Quick preview')return
    const t=setTimeout(()=>{
      if(previewIndex>=variantScenes.length-1)setPreviewPlay(false)
      else setPreviewIndex(previewIndex+1)
    },2200)
    return ()=>clearTimeout(t)
  },[previewPlay,previewIndex,modal])
  function jump(i){play(false);select(i);seek(start(i))}
  function navigate(next){setPickerOrigin('');play(false);setPreviewPlay(false);setPreviewIndex(0);show('');go(next);window.scrollTo(0,0)}
  function reset(next,view){
    update(next);navigate(view);select(0);seek(0);history([]);redo([]);setStep(0);setUrlError('');setCustom(false);setText('');choose([0]);setBatch([]);message('');setCloneError('');search('')
  }
  function home(){reset(homeProject(),'Home')}
  function open(item){reset(item.isDraft?{...item,isDraft:false}:item,item.isDraft?'Script review':'Editor')}
  function begin(tool){
    const next={...p,tool}
    if(tool==='URL to Video'){next.ratio='9:16';next.audience='Online shoppers';next.prompt=/^https?:\/\//i.test(p.prompt.trim())?p.prompt:''}
    if(tool==='Ad Clone'){
      reset({...next,ratio:'9:16',duration:15,reference:'',productUrl:'',
        prompt:'Turn the following winning ad into my version: keep its hook, beats, proof and pacing, swap in my product and my real claims. One 15-second 9:16 ad.'},'Clone')
      return
    }
    reset(next,'Wizard')
  }
  function run(labels,done){
    play(false);show('')
    let i=0
    setBusy({labels,i})
    timer.current=setInterval(()=>{
      if(++i===labels.length){clearInterval(timer.current);setBusy(null);done()}
      else setBusy({labels,i})
    },420)
  }
  function stop(){clearInterval(timer.current);setBusy(null);notify('Stopped. Your work is saved.')}
  function readFiles(e){
    const files=Array.from(e.target.files)
    e.target.value=''
    for(const file of files){
      const reader=new FileReader()
      reader.onload=()=>update(old=>{
        const src=file.type.startsWith('image/')?reader.result:null
        return {...old,files:[...old.files,{name:file.name,src}],assets:src?[...old.assets,old.files.length+3]:old.assets}
      })
      reader.readAsDataURL(file)
    }
  }
  function updateCatalog(list){
    try{
      localStorage.setItem(catalogKey,JSON.stringify(list))
      setCatalog(list)
      return true
    }catch{
      notify('Unable to save products. Check browser storage.')
      return false
    }
  }
  function rememberProduct(item,link){
    const url=link.trim()
    if(!url||catalog.some(entry=>entry.url===url))return
    const entry=productDetails(item,url)
    const match=catalog.find(old=>!old.url&&old.name===entry.name)
    if(match)updateCatalog(catalog.map(old=>old===match?{...old,url}:old))
    else updateCatalog([entry,...catalog])
  }
  function openPicker(origin){
    setPickerOrigin(origin)
    setPickedId(null)
    setProductSearch('')
    show('Choose a product')
  }
  const visibleProducts=catalog.filter(item=>item.name.toLowerCase().includes(productSearch.trim().toLowerCase()))
  const pickedProduct=visibleProducts.find(item=>item.id===pickedId)
  const picker=<>
    <div className="picker-head">
      <small>Choose one product from your library.</small>
      <div className="product-search"><Search size={17}/><input aria-label="Search products" placeholder="Search products" value={productSearch} onChange={event=>{setProductSearch(event.target.value);setPickedId(null)}}/></div>
    </div>
    <div className="picker-grid">
      <Btn className="add-product" icon={Package} action={()=>editProduct()}>Add product</Btn>
      {visibleProducts.map(item=><button key={item.id} aria-pressed={item.id===pickedId} className={'product-card '+(item.id===pickedId?'selected':'')} onClick={()=>setPickedId(item.id)}>
        <img src={item.thumbnail||photos[item.idProduct*3]} alt=""/>
        {!item.thumbnail&&<span className="product-thumbs">{[0,1,2].map(i=><img key={i} src={photos[item.idProduct*3+i]} alt=""/>)}</span>}
        {item.id===pickedId&&<Check className="picked-mark" size={22}/>}
        <span className="product-name" title={item.name}>{item.name}</span>
      </button>)}
      {!visibleProducts.length&&<p>{productSearch.trim()?'No matching products.':'No saved products yet.'}</p>}
    </div>
    <div className="row footer"><span className="spacer"/><Btn action={close}>Cancel</Btn><Btn primary disabled={!pickedProduct} action={()=>useProduct(pickedProduct)}>Use this product</Btn></div>
  </>
  function useProduct(item){
    const files=item.thumbnail?[...p.files,{name:item.name,src:item.thumbnail}]:p.files
    const assets=item.thumbnail?[files.length+2,0,1,2]:[0,1,2]
    change({idProduct:item.idProduct,name:item.name,description:item.description,price:item.price,files,assets,
      selectedProduct:item.id,prompt:page==='Wizard'?item.url:p.prompt})
    if(modal==='Choose a product'&&pickerOrigin==='URL')nextStep()
    setPickerOrigin('')
    show('')
  }
  function editProduct(item){
    setRecord(item||{...productDetails(project()),name:'',price:'',description:''})
    setCatalogError('')
    show(item?'Product details':'Add product')
  }
  function saveProduct(event){
    event.preventDefault()
    const item={...record,name:record.name.trim(),url:record.url.trim()}
    if(!item.name)return setCatalogError('Enter a product name.')
    if(item.url&&(!URL.canParse(item.url)||!['http:','https:'].includes(new URL(item.url).protocol)))return setCatalogError('Enter a valid product URL.')
    if(item.url&&catalog.some(old=>old.id!==item.id&&old.url===item.url))return setCatalogError('This URL is already in your products.')
    const list=catalog.some(old=>old.id===item.id)?catalog.map(old=>old.id===item.id?item:old):[item,...catalog]
    if(updateCatalog(list)){
      if(pickerOrigin){setProductSearch('');setPickedId(item.id);show('Choose a product')}
      else close()
      notify('Product saved')
    }
  }
  const productPage=<main className="catalog">
    <Btn icon={ArrowLeft} action={()=>navigate(returnPage)}>Back</Btn>
    <section>
      <div className="row"><h1>Products</h1><span className="spacer"/><Btn icon={Plus} action={()=>editProduct()}>Add</Btn></div>
      <p>Manage product details and images for your videos.</p>
      <h2>All products <small>{catalog.length}</small></h2>
      {catalog.length?catalog.map(item=><button className="product-row" key={item.id} onClick={()=>editProduct(item)}>
        <img src={item.thumbnail||photos[item.idProduct*3]} alt=""/><span>{item.name}</span><ChevronRight size={20}/>
      </button>):<p>No products yet. Add a product or analyze a product link.</p>}
    </section>
  </main>
  const productForm=record&&<form className="product-form" onSubmit={saveProduct} noValidate>
    <div className="row"><img src={record.thumbnail||photos[record.idProduct*3]} alt="Product preview"/>
      <label>Product image<input type="file" accept="image/*" onChange={event=>{
        const file=event.target.files[0]
        if(!file)return
        const reader=new FileReader()
        reader.onload=()=>setRecord(old=>({...old,thumbnail:reader.result}))
        reader.readAsDataURL(file)
      }}/></label>
    </div>
    {['name','url','price','description'].map((key,i)=><Field key={key} label={['Product name','Product URL','Price','Description'][i]} value={record[key]} area={key==='description'} onChange={value=>{setRecord({...record,[key]:value});setCatalogError('')}}/>)}
    {catalogError&&<p role="alert">{catalogError}</p>}
    <div className="row footer">
      {modal==='Product details'&&<Btn icon={Trash2} action={()=>show('Delete product?')}>Delete</Btn>}
      <span className="spacer"/><Btn action={()=>pickerOrigin?show('Choose a product'):close()}>Cancel</Btn><button type="submit" className="primary">Save</button>
    </div>
  </form>
  function pickProduct(i){
    change({selectedProduct:null,idProduct:i,name:products[i],description:descriptions[i],price:project(i).price,assets:[0,1,2]})
    show('')
  }
  function generate(next=p,variants=[p.style]){
    const scenes=next.scenes.length?next.scenes:draft(next)
    const versions=variants.map((style,i)=>({...next,style,scenes,id:i?uid():next.id,title:next.name+' · '+styles[style],updated:Date.now(),tokens:(next.tokens||0)+sceneTokens(scenes),versions:[{scenes,style}]}))
    run(['Preparing the storyboard','Matching media and narration','Building the preview'],()=>{
      store(old=>[...versions,...old.filter(x=>x.id!==p.id)])
      reset(versions[0],'Editor')
      if(versions.length>1){setBatch(versions);show('Batch results')}
    })
  }
  function saveProject(){
    const list=[page==='Script review'?{...p,isDraft:true}:p,...projects.filter(x=>x.id!==p.id)]
    try{
      localStorage.setItem('studio-v1',JSON.stringify(list))
      store(list)
      notify('Project saved')
    }catch{notify('Unable to save. Check browser storage.')}
  }
  const saveButton=<Btn icon={Save} action={saveProject}>Save</Btn>
  function submitClone(event){
    event.preventDefault()
    if(!p.prompt.trim()||![p.reference,p.productUrl].every(value=>/^https?:\/\//i.test(value.trim())&&URL.canParse(value.trim()))){
      setCloneError('Enter a prompt and both video and product URLs.')
      return
    }
    ask(false)
  }
  const clonePage=<main className="link-page clone-page">
    <div className="row"><Btn icon={ArrowLeft} action={home}>Home</Btn><h2>Ad Clone</h2></div>
    <form className="composer" onSubmit={submitClone} noValidate>
      <span className="clone-tag">Clone a winning ad</span>
      <textarea aria-label="Ad prompt" maxLength={1000} value={p.prompt} onChange={e=>change({prompt:e.target.value})}/>
      {['reference','productUrl'].map((key,i)=><div className="clone-link" key={key}>
        <label htmlFor={key}>{i?'Product page':'Reference ad video'}</label>
        <input id={key} type="url" placeholder={i?'Paste your product link':"Paste the ad’s video link"} value={p[key]} onChange={e=>{change({[key]:e.target.value});setCloneError('')}}/>
        <button type="button" onClick={()=>{change({[key]:i?'https://shop.example/products/pulse-watch':'https://video.example/ads/demo'});setCloneError('')}}>Use sample</button>
      </div>)}
      {cloneError&&<p role="alert">{cloneError}</p>}
      <div className="row clone-submit"><small>Demo generation</small><span className="spacer"/><button className="primary" type="submit"><Send size={17}/>Send</button></div>
    </form>
  </main>
  function ask(review){
    const source=p.productUrl||p.prompt
    const id=/watch/i.test(source)?1:/server|hive/i.test(source)?2:p.idProduct
    const next={...p,idProduct:id,name:products[id],description:descriptions[id],price:project(id).price,chat:p.prompt.trim()?[p.prompt]:[]}
    if(!p.selectedProduct&&p.files.some(f=>f.src))next.assets=[...p.assets].reverse()
    if(p.selectedProduct&&!p.productUrl)Object.assign(next,{name:p.name,description:p.description,idProduct:p.idProduct,price:p.price})
    next.scenes=draft(next)
    if(p.prompt===samplePrompt&&!p.selectedProduct){
      next.scenes[0].text='Choosing a display for your office? Start with the StudioView 27.'
      next.scenes[1].text='The 27-inch screen gives you room to compare documents side by side.'
      next.scenes[2].text='Check your laptop’s video output and match it to the monitor input before choosing a cable.'
    }
    if(p.productUrl){
      next.scenes[0].text='Looking for a better way to get more from your day?'
      next.scenes[2].text='See '+next.name+' in action.'
    }
    if(p.productUrl||/^https?:\/\//i.test(p.prompt.trim()))rememberProduct(next,source)
    next.tokens=estimateTokens(next.prompt)+sceneTokens(next.scenes)
    if(!review)return generate(next)
    run(['Reviewing your brief','Writing the script'],()=>{update(next);navigate('Script review')})
  }
  function commit(patch){
    history([...past,p]);redo([])
    change({...patch,updated:Date.now()})
  }
  function restore(back){
    const from=back?past:future
    if(!from.length)return
    update(from.at(-1))
    if(back){history(from.slice(0,-1));redo([...future,p])}
    else{redo(from.slice(0,-1));history([...past,p])}
    jump(0)
  }
  function sceneChange(patch,i=index){
    const scenes=p.scenes.map((s,j)=>i===j?{...s,...patch}:s)
    if(page==='Editor')commit({scenes})
    else change({scenes})
  }
  function reorder(to,from=index){
    const scenes=[...p.scenes]
    scenes.splice(to,0,...scenes.splice(from,1))
    commit({scenes});select(to);seek(scenes.slice(0,to).reduce((a,s)=>a+s.duration,0))
  }
  function polish(i){
    const text=p.scenes[i].text.trim().replace(/\s+/g,' ')
    const polished=(text[0].toUpperCase()+text.slice(1)).replace(/\bvery good\b/gi,'excellent').replace(/\buse\b/gi,'try')
    const revised=/[.!?]$/.test(polished)?polished:polished+'.'
    run(['Polishing scene '+(i+1)],()=>{
      change({tokens:(p.tokens||0)+estimateTokens(text)+estimateTokens(revised)})
      sceneChange({text:(revised===text?'Discover more. '+revised:revised).slice(0,1000)},i)
      notify('Scene '+(i+1)+' polished')
    })
  }
  function regenerateVoice(i){
    run(['Regenerating voice for scene '+(i+1)],()=>{
      change({tokens:(p.tokens||0)+estimateTokens(p.scenes[i].text)})
      sceneChange({voiceVersion:(p.scenes[i].voiceVersion||0)+1},i)
      speak(p.scenes[i].text,(p.scenes[i].voiceVersion||0)+1)
      notify('Scene '+(i+1)+' voice regenerated')
    })
  }
  function interpretEdit(text,scenes,defaultIndex){
    const instruction=text.replace(/["“「][^"”」]*["”」]/g,'')
    const quote=text.match(/["“「]([^"”」]+)["”」]/)?.[1]?.trim()
    const number=instruction.match(/(?:scene|shot|slide|step|part)\s*#?\s*(\d+)|第\s*([一二三四五六七八九十\d]+)\s*[幕段个步镜]/i)
    const ordinal=instruction.match(/\b(first|second|third|fourth|last)\s+(scene|shot|step|slide)\b/i)
    let target=defaultIndex
    if(number){
      const value=number[1]||number[2]
      target=(Number(value)||'一二三四五六七八九十'.indexOf(value)+1)-1
    }else if(ordinal){
      target=ordinal[1].toLowerCase()==='last'?scenes.length-1:['first','second','third','fourth'].indexOf(ordinal[1].toLowerCase())
    }else if(/current scene|this scene|当前|这一幕|这段/i.test(instruction))target=index
    else if(/opening|intro|开头|开场|首幕/i.test(instruction))target=0
    else if(/ending|outro|结尾|最后一幕/i.test(instruction))target=scenes.length-1
    if(target!=null&&!scenes[target])return {reply:'Which scene should I edit? This video has '+scenes.length+' scenes.'}
    const title=/\b(title|headline)\b|标题/i.test(instruction)
    const narration=/\b(script|narration|voiceover|caption|subtitle|text|say|line)\b|旁白|字幕|讲稿|文案|文字/i.test(instruction)
    const shorten=/shorter|shorten|trim|concise|简短|精简|缩短|简洁|删减|压缩/i.test(instruction)
    const tone=/friendly|casual|conversational|professional|formal|口语|亲切|自然|专业|正式/i.test(instruction)
    const closeup=/close[ -]?up|特写|接口图|接口细节/i.test(instruction)
    const visual=closeup||/\b(image|photo|picture|visual|background|footage)\b|画面|图片|素材/i.test(instruction)
    const motion=effects.find(effect=>instruction.toLowerCase().includes(effect.toLowerCase()))
    const seconds=instruction.match(/(\d+(?:\.\d+)?)\s*(?:s\b|seconds?\b|秒)/i)
    const duration=seconds&&Number(seconds[1])
    const explicit=quote&&(title||narration)&&/replace|change|set|say|write|use|make|改|换|写|说|设置/i.test(instruction)
    if(explicit&&target==null&&scenes.length>1)return {reply:'Which scene should use that wording? Please include a scene number.'}
    if((title&&!explicit)||(!explicit&&!shorten&&!tone&&!visual&&!motion&&!duration)){
      return {reply:'What would you like me to change? Try “Shorten scene 2” or “Use a close-up in scene 3.” For exact wording, put the new title or narration in quotation marks.'}
    }
    if(duration&&(duration<1||duration>600))return {reply:'Please choose a duration between 1 and 600 seconds.'}
    const changes=new Set()
    const result=scenes.map((scene,i)=>{
      if(target!=null&&target!==i)return scene
      const patch={}
      if(explicit)patch[title?'title':'text']=quote.slice(0,1000)
      if(shorten&&!explicit){
        const words=scene.text.trim().split(/\s+/)
        const count=Math.max(1,Math.ceil(words.length*.65))
        patch.text=words.length>1?words.slice(0,count).join(' ').replace(/[,:;]+$/,'')+'.':scene.text.slice(0,Math.ceil(scene.text.length*.65))
        if(!duration)patch.duration=Math.max(1,scene.duration*.75)
      }
      if(tone&&!explicit){
        const base=(patch.text??scene.text).replace(/^(Let’s take a look! |Key point: )/,'')
        patch.text=(/professional|formal|专业|正式/i.test(instruction)?'Key point: ':'Let’s take a look! ')+base
      }
      if(visual)patch.asset=closeup?2:(scene.asset+1)%3
      if(motion)patch.move=motion
      if(duration)patch.duration=target==null?duration/scenes.length:duration
      if(patch.text)patch.text=patch.text.slice(0,1000)
      const fields={title:'title',text:'narration',asset:'visuals',move:'camera motion',duration:'timing'}
      for(const key of Object.keys(patch)){
        if(patch[key]===scene[key])delete patch[key]
        else changes.add(fields[key])
      }
      return Object.keys(patch).length?{...scene,...patch}:scene
    })
    if(!changes.size)return {reply:'That setting is already in place. What else would you like to change?'}
    return {scenes:result,reply:'I updated the '+[...changes].join(' and ')+' '+(target==null?'across the video':'in scene '+(target+1))+'.'}
  }
  function sendEdit(){
    const text=msg.trim()
    if(!text||!current)return
    const result=interpretEdit(text,p.scenes)
    if(result.scenes)applyEdit(result.scenes,text,result.reply)
    else change({chat:[...p.chat,text,{role:'assistant',text:result.reply}]})
    message('')
  }
  function applyEdit(scenes,text,reply,notes=p.notes){
    const changed=scenes.filter((s,i)=>s!==p.scenes[i])
    commit({
      scenes,notes,
      chat:[...p.chat,text,{role:'assistant',text:reply}],
      versions:[...p.versions,{scenes,style:p.style}],
      tokens:(p.tokens||0)+estimateTokens(text)+sceneTokens(changed)
    })
    jump(index)
  }
  function applyComments(){
    let scenes=p.scenes
    const pending=[]
    const replies=[]
    for(const note of p.notes){
      const result=interpretEdit(note.text,scenes,note.index)
      if(result.scenes)scenes=result.scenes
      else pending.push(note)
      replies.push(result.reply)
    }
    if(scenes!==p.scenes)applyEdit(scenes,'Apply comments',replies.join(' '),pending)
    else change({chat:[...p.chat,'Apply comments',{role:'assistant',text:replies.join(' ')}]})
  }
  const uploads=<><input ref={fileInput} hidden type="file" multiple accept="image/*,.pdf,.txt,.docx,.pptx,video/*" onChange={readFiles}/>
    <div className="row wrap">{p.files.map((f,i)=>f.name==='Removed'?null:<span className="chip" key={i}>{f.src?<img src={f.src}/>:<FileText size={15}/>}{f.name}<X size={14} onClick={()=>change({files:p.files.map((v,n)=>i===n?{...v,name:'Removed',src:null}:v),assets:p.assets.filter(n=>n!==i+3)})}/></span>)}</div></>
  const add=<Btn icon={Plus} action={()=>fileInput.current.click()}>Add files</Btn>
  const assets=<div className="assets">{allAssets.map(n=><button key={n} className={p.assets.includes(n)?'selected':''} onClick={()=>change({assets:p.assets.includes(n)?p.assets.filter(x=>x!==n):[...p.assets,n]})}><img src={image(p,n)}/>{p.assets.includes(n)&&<Check/>}</button>)}</div>
  const projectList=<div className="cards">{projects.filter(x=>x.tool!=='Product Ads' && x.tool!=='Image Ads' && (x.title||x.name).toLowerCase().includes(query.toLowerCase())).map(x=><button className="project" key={x.id} onClick={()=>open(x)}><img src={image(x,x.scenes[0]?.asset??0)}/><b>{x.title||x.name}</b><small>{x.scenes.length+' scenes'} · {new Date(x.updated).toLocaleDateString('en-US')}</small></button>)}</div>
  const composer=<div className="composer">
    <textarea aria-label="Video prompt" placeholder="Describe your video or paste a product URL…" value={p.prompt} onChange={e=>change({prompt:e.target.value})}/>
    {uploads}
    <div className="row wrap">{add}<Btn icon={AtSign} action={()=>openPicker('Brief')}>{p.selectedProduct?p.name:'Choose product'}</Btn><span className="spacer"/><Btn primary action={()=>ask(true)}>Review script first</Btn><Btn icon={Play} action={()=>ask(false)}>Generate video</Btn></div>
  </div>
  const header=<header><button className="brand" onClick={home}>{mark} Video Studio</button><span className="spacer"/><small>Interactive demo</small>{themeButton}<Btn icon={Folder} action={()=>{search('');navigate('Projects')}}>Projects</Btn><Btn icon={Package} action={()=>{setReturnPage(page);navigate('Products')}}>Products</Btn></header>
  const homepage=<main className="home"><div className="glow"/><h1>What would you like to create?</h1>{composer}
    <div className="row shortcuts">{tools.map((t,i)=><Btn key={t} icon={icons[i]} action={()=>begin(t)}><span>{t}<small>{t==='Ad Clone'?'Remake any ad from a URL':'Create a video from a product link'}</small></span></Btn>)}</div>
    <div className="row recent"><h2>Recent projects</h2><span className="spacer"/><Btn action={()=>navigate('Projects')}>View all <ArrowRight size={16}/></Btn></div>
    {projectList}
  </main>
  const speakers=<><h3>Presentation</h3>{choice('speaker',['Voiceover','Avatar','None'])}
    {p.speaker==='Avatar'&&<div className="cards">{voices.map((v,i)=><button key={v} className={p.voice===v?'selected':''} onClick={()=>change({voice:v})}><img src={photos[9+i]}/>{v}</button>)}</div>}
    {p.speaker!=='None'&&<div className="row">{field('voice','Voice',voices)}<Btn icon={Volume2} action={()=>speak(current?.text||scripts(p)[0])}>Listen</Btn></div>}
  </>
  function speak(text,version=0){
    if(!window.speechSynthesis)return notify('Voice preview unavailable')
    speechSynthesis.cancel()
    const voice=new SpeechSynthesisUtterance(text)
    voice.rate=p.rate
    voice.lang=p.language==='English'?'en-US':p.language==='French'?'fr-FR':'es-ES'
    const available=speechSynthesis.getVoices().filter(item=>item.lang.startsWith(voice.lang.slice(0,2)))
    if(available.length)voice.voice=available[(voices.indexOf(p.voice)+version)%available.length]
    speechSynthesis.speak(voice)
  }
  const review=<main className="narrow"><div className="row"><Btn icon={ArrowLeft} action={()=>navigate('Home')}>Back to chat</Btn><span className="spacer"/>{saveButton}</div>
    <div className="bubble">{p.prompt||'Create a product overview for '+p.name}</div>
    <section><h2>Review your script</h2><small>Demo concept · {p.name}</small>
      <div className="row wrap">{field('audience','Audience')}{field('ratio','Format',formats)}{field('duration','Seconds',[15,30,60])}</div>
      {p.scenes.map((s,i)=><div className="row scene" key={i}><img src={image(p,s.asset)}/><Field label={'Scene '+(i+1)} area value={s.text} onChange={text=>sceneChange({text},i)}/></div>)}
      {speakers}
      <div className="row"><small>{p.tokens||0} tokens used (est.)</small><span className="spacer"/><Btn action={()=>show('Revise script')}>Revise script</Btn><Btn primary action={()=>generate({...p,scenes:p.scenes.map(s=>({...s,duration:p.duration/p.scenes.length}))})}>Generate video</Btn></div>
    </section></main>

  const steps={
    'URL to Video':['URL','Product','Settings','Script','Presenter','Versions'],

  }[p.tool]||[]
  const stage=steps[step]
  const nextStep=()=>{
    if(stage==='Versions')return generate({...p,scenes:variantScenes},selection)
    setStep(step+1);window.scrollTo(0,0)
  }
  const variantScenes=draft(p,custom?scriptText.split('\n').filter(Boolean):scripts(p))
  const variant=(style)=> <Shot p={{...p,style}} s={variantScenes[0]} mini/>
  function analyzeUrl(event){
    event.preventDefault()
    const value=p.prompt.trim()
    let url
    try{url=new URL(value)}catch{}
    if(!url||!['http:','https:'].includes(url.protocol)){
      setUrlError('Enter a product URL starting with https:// or http://.')
      return
    }
    run(['Analyzing your link','Preparing sample product details'],()=>{
      const existing=catalog.find(item=>item.url===value)
      if(existing)useProduct(existing)
      else{
        const id=/watch/i.test(value)?1:/server|hive/i.test(value)?2:0
        pickProduct(id)
        rememberProduct(project(id),value)
      }
      nextStep()
    })
  }
  const linkPage=<main className="link-page">
    <div className="row"><Btn icon={ArrowLeft} action={home}>Home</Btn><h2>URL to Video</h2></div>
    <form onSubmit={analyzeUrl} noValidate>
      <h1>Turn a <span>product link</span> into a video</h1>
      <p>Amazon, Shopify, App Store, or any product page</p>
      <div className="link-input">
        <Link2 size={21}/>
        <input type="url" autoFocus aria-label="Product URL" aria-invalid={!!urlError}
          placeholder="Paste your product URL" value={p.prompt}
          onChange={e=>{change({prompt:e.target.value});setUrlError('')}}/>
        <button type="button" onClick={()=>{change({prompt:'https://shop.example/products/studioview-27'});setUrlError('')}}>Try a sample</button>
      </div>
      {urlError&&<p role="alert">{urlError}</p>}
      <div className="link-actions">
        <button type="button" onClick={()=>openPicker('URL')}>Choose from product</button>
        <button className="primary" type="submit">Analyze URL</button>
      </div>
    </form>
  </main>
  const wizard=stage==='URL'?linkPage:<main className="wizard">
    <div className="row"><Btn icon={ArrowLeft} action={home}>Home</Btn><h2>{p.tool}</h2></div>
    <div className="steps">{steps.map((s,i)=><button key={s} disabled={i>step} className={step===i?'selected':''} onClick={()=>setStep(i)}>{i+1}. {s}</button>)}</div>
    <section>
      {stage==='Product'&&<>
        <h2>Product and media</h2>
        {p.tool==='URL to Video'?p.prompt&&<small className="source-url">{p.prompt} · Demo data</small>:
  <div className="row">{field('prompt','Product link or brief')}<Btn action={()=>run(['Reading product details','Collecting sample media'],()=>{pickProduct(/watch/i.test(p.prompt)?1:/server|hive/i.test(p.prompt)?2:0);notify('Demo product loaded')})}>Import demo</Btn><Btn action={()=>openPicker('Brief')}>Choose product</Btn></div>}
        <div className="row">{field('name','Product name')}{field('price','Price')}<Btn action={()=>show('Brand')}>Brand kit</Btn></div>
        {field('description','Description',null,true)}
        <div className="row"><h3>Media</h3><span className="spacer"/>{add}<Btn action={()=>change({assets:allAssets})}>Select all</Btn><Btn action={()=>change({assets:[]})}>Clear</Btn></div>
        {uploads}{assets}
        <label className="row"><input type="checkbox" checked={p.promo} onChange={()=>change({promo:!p.promo})}/> Include price</label>
        {field('cta','Call to action')}
      </>}
      {stage==='Settings'&&<>
        <h2>Video settings</h2><h3>Aspect ratio</h3>{choice('ratio',formats)}
        <h3>Duration</h3>{choice('duration',[15,30,60])}
        {field('language','Language',['English','French','Spanish'])}
        {field('brand','Brand kit',['PartnerFirst','Neutral'])}
        {field('audience','Target audience')}{choice('audience',['IT buyers','Online shoppers','Channel partners'])}
      </>}
      {stage==='Script'&&<>
        <h2>Choose your script</h2><Choices items={['AI scripts','My script']} value={custom?'My script':'AI scripts'} set={s=>setCustom(s==='My script')}/>
        {custom?<Field label="One scene per line" value={scriptText} area onChange={setText}/>:<>
          {field('tone','Tone',['Professional','Friendly','Concise'])}
          {['Question','Before and after','Product demo','Lifestyle'].slice(0,p.extra?4:3).map((title,i)=><button key={i} className={'script '+(p.script===i?'selected':'')} onClick={()=>change({script:i})}><b>{title}</b><span>{scripts({...p,script:i}).join(' ')}</span></button>)}
          {!p.extra&&<Btn icon={Plus} action={()=>change({extra:true})}>Generate more scripts</Btn>}
        </>}
      </>}
      {stage==='Presenter'&&<>{speakers}<Btn action={()=>change({speaker:'Avatar',voice:'Alex'})}>Smart match</Btn></>}
      {stage==='Versions'&&<>
        <h2>Compare video styles</h2><div className="cards">{styles.map((title,i)=><article key={i} className={selection.includes(i)?'selected':''}>
          <button className="preview" onClick={()=>{change({style:i});show('Quick preview')}}>{variant(i)}<Play fill="white"/></button>
          <label className="row"><input type="checkbox" checked={selection.includes(i)} onChange={()=>choose(selection.includes(i)?selection.filter(x=>x!==i):[...selection,i])}/>{title}</label>
          <Btn action={()=>{change({style:i});show('Quick preview')}}>Preview</Btn></article>)}</div>
      </>}
      <div className="row footer"><Btn icon={ArrowLeft} action={()=>step?setStep(step-1):home()}>Back</Btn><span className="spacer"/>
        {step===steps.length-1&&<small>Est. {sceneTokens(variantScenes)*selection.length} tokens</small>}
        <Btn primary icon={ArrowRight} disabled={stage==='Product'&&(!p.name.trim()||!p.assets.length)||stage==='Script'&&custom&&!scriptText.trim()||stage==='Versions'&&!selection.length} action={()=>{
          nextStep()
        }}>{step<steps.length-1?'Next':stage==='Versions'?'Generate ('+selection.length+')':'Generate video'}</Btn>
      </div>
    </section>
  </main>
  function assetPicker(value,selectAsset){
    return <div className="assets">{allAssets.map(n=><button key={n} className={value===n?'selected':''} onClick={()=>selectAsset(n)}><img src={image(p,n)}/></button>)}</div>
  }
  function seekTo(value){
    const target=Math.max(0,Math.min(total,value))
    seek(target)
    select(sceneAt(target))
  }
  function scrub(event){
    const rect=track.current.getBoundingClientRect()
    seekTo((event.clientX-rect.left)/rect.width*total)
  }
  function beginScrub(event){
    if(event.button!==0)return
    resumeAfterDrag.current=playing
    play(false)
    event.currentTarget.setPointerCapture(event.pointerId)
    scrub(event)
  }
  function endScrub(event){
    if(!event.currentTarget.hasPointerCapture(event.pointerId))return
    if(event.type==='pointerup')scrub(event)
    event.currentTarget.releasePointerCapture(event.pointerId)
    if(resumeAfterDrag.current)play(true)
    resumeAfterDrag.current=false
  }
  const controls=<div className="row control">
    <Btn icon={playing?Pause:Play} action={()=>{if(position>=total)jump(0);play(!playing)}}>{playing?'Pause':'Play'}</Btn>
    <small>{time(position)} / {time(total)}</small>
    <input aria-label="Playback position" type="range" min={0} max={total} step="any" value={position} onChange={e=>seekTo(+e.target.value)}/>
    <select value={p.rate} onChange={e=>change({rate:+e.target.value})}>{[.75,1,1.25,1.5,2].map(n=><option key={n} value={n}>{n}×</option>)}</select>
    <Btn icon={muted?VolumeX:Volume2} action={()=>mute(!muted)}/><Btn icon={Maximize} action={()=>screen.current.requestFullscreen()}/>
  </div>
  const editor=<div className="editor">
    <div className="row toolbar"><Btn icon={ArrowLeft} action={home}>Home</Btn><Btn icon={PanelLeft} action={()=>toggleLeft(!left)}/>
      <input className="title" value={p.title||p.name} onChange={e=>change({title:e.target.value})}/>
      <Btn icon={Undo} disabled={!past.length} action={()=>restore(true)}/><Btn icon={Redo} disabled={!future.length} action={()=>restore(false)}/>
      <Btn action={()=>show('Versions')}>V{p.versions.length||1}</Btn><span className="spacer"/><small role="status">{saved&&projects.includes(p)?'Saved':'Unsaved'} · {(p.tokens||0).toLocaleString('en-US')} tokens used (est.)</small>
      {themeButton}{saveButton}<Btn icon={Share2} action={()=>show('Share')}>Share</Btn><Btn primary icon={Download} disabled={!current} action={()=>show('Export')}>Export</Btn><Btn icon={PanelRight} action={()=>toggleRight(!right)}/>
    </div>
    <div className="work">
      {left&&<aside ref={scriptPanel}><h3>Script</h3>{p.scenes.map((s,i)=>
        <div key={i} className={'line '+(i===index?'selected':'')} onClick={()=>jump(i)}>
          <small>Scene {i+1} · {time(s.duration)}</small>
          <textarea aria-label={'Scene '+(i+1)+' narration'} maxLength={1000} value={s.text} onChange={e=>sceneChange({text:e.target.value},i)}/>
          <div className="line-tools">
            <Btn icon={Sparkles} title="AI polish" aria-label={'AI polish scene '+(i+1)} disabled={!s.text.trim()} action={()=>polish(i)}/>
            <Btn icon={RefreshCw} title="Regenerate voice" aria-label={'Regenerate voice for scene '+(i+1)} disabled={!s.text.trim()} action={()=>regenerateVoice(i)}/>
            <small>{s.text.length} / 1000</small>
          </div>
        </div>)}
      </aside>}
      {current?<div className="center">
        <div className="screen" ref={modal==='Export complete'?null:screen}><Shot key={index} p={p} s={current} offset={Math.max(0,position-start(index))}/></div>
        {controls}
        <div className="row"><Btn action={()=>show('Edit scene')}>Edit scene</Btn><Btn icon={MessageSquare} action={()=>show('Add comment')}>Comment</Btn><span className="spacer"/><Btn icon={ArrowLeft} disabled={!index} action={()=>reorder(index-1)}/><Btn icon={ArrowRight} disabled={index===p.scenes.length-1} action={()=>reorder(index+1)}/></div>
        <div className="timeline" ref={track}>{p.scenes.map((s,i)=><button key={i} style={{flexBasis:0,flexGrow:s.duration}} aria-pressed={index===i} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',String(i))} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(from)&&from>=0&&from<p.scenes.length)reorder(i,from)}} className={i===index?'selected':''} onClick={()=>jump(i)}><img src={image(p,s.asset)}/><small>{i+1} · {time(s.duration)}</small></button>)}
          <div className="playhead" role="slider" tabIndex={0} aria-label="Timeline playhead" aria-valuemin={0} aria-valuemax={total} aria-valuenow={position}
            style={{left:100*position/total+'%'}}
            onPointerDown={beginScrub} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))scrub(e)}}
            onPointerUp={endScrub} onPointerCancel={endScrub}
            onKeyDown={e=>{
              if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
                e.preventDefault()
                play(false)
                seekTo(e.key==='Home'?0:e.key==='End'?total:position+(e.key==='ArrowRight'?1:-1)/30)
              }
            }}/>
        </div>
      </div>:<div className="center empty-script"><h2>No scenes in this project</h2></div>}
      {right&&<aside className="chat-panel">
        <h3>AI chat</h3>
        <small>Describe an edit or name a scene.</small>
        <div className="chat-log" ref={chatLog} role="log" aria-label="Chat messages">
          {p.chat.map((t,i)=>typeof t==='string'?<div className="bubble" key={i}>{t}</div>:
            <div className="assistant-message" key={i}><b><Sparkles size={15}/> AI assistant</b>{t.text}</div>)}
          {p.notes.map((n,i)=><button key={i} onClick={()=>jump(n.index)}>{time(n.time)} · {n.text}</button>)}
          {p.notes.length>0&&<Btn action={applyComments}>Apply comments</Btn>}
          {uploads}
        </div>
        <form className="chat-input" onSubmit={event=>{event.preventDefault();sendEdit()}}>
          <textarea aria-label="Describe your edit" placeholder="Describe your edit…" value={msg} onChange={e=>message(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();sendEdit()}}}/>
          <div className="row">{add}<span className="spacer"/><button type="submit" className="primary" disabled={!current||!msg.trim()}><Send size={17}/>Send</button></div>
        </form>
      </aside>}
    </div>
  </div>

  async function downloadPreview(){
    const canvas=document.createElement('canvas')
    const [w,h]=p.ratio==='9:16'?[450,800]:p.ratio==='1:1'?[720,720]:[960,540]
    canvas.width=w
    canvas.height=h
    const ctx=canvas.getContext('2d')
    const frames=await Promise.all(p.scenes.map(async s=>{
      const img=new window.Image()
      img.src=image(p,s.asset)
      await img.decode()
      return img
    }))
    const stream=canvas.captureStream(24)
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm'})
    const chunks=[]
    recorder.ondataavailable=e=>chunks.push(e.data)
    recorder.onstop=()=>{
      stream.getTracks().forEach(track=>track.stop())
      const url=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}))
      const link=document.createElement('a')
      link.href=url
      link.download='Studio-preview.webm'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
      notify('Preview downloaded')
    }
    recorder.start()
    const begin=performance.now()
    function draw(now){
      const elapsed=(now-begin)/1000
      const i=Math.min(frames.length-1,Math.floor(elapsed/1.5))
      const img=frames[i],scene=p.scenes[i]
      const scale=Math.max(w/img.width,h/img.height)*(1+.12*(elapsed%1.5)/1.5)
      ctx.drawImage(img,(w-img.width*scale)/2,(h-img.height*scale)/2,img.width*scale,img.height*scale)
      ctx.fillStyle='rgba(0,0,0,.35)'
      ctx.fillRect(0,0,w,h)
      ctx.fillStyle='white'
      ctx.font='bold '+w*.05+'px Arial'
      ctx.fillText(scene.title,w*.06,h*.14,w*.88)
      ctx.font=w*.03+'px Arial'
      if(p.caption)ctx.fillText(scene.text,w*.06,h*.91,w*.88)
      if(elapsed<frames.length*1.5)requestAnimationFrame(draw)
      else recorder.stop()
    }
    requestAnimationFrame(draw)
    notify('Preparing silent WebM preview…')
  }
  const library=<main><div className="row"><Btn icon={ArrowLeft} action={home}>Home</Btn><h2>Projects</h2><span className="spacer"/><input placeholder="Search projects" value={query} onChange={e=>search(e.target.value)}/></div>{projectList}</main>
  function close(){setPickerOrigin('');setPreviewPlay(false);setPreviewIndex(0);show('');message('');play(false)}
  const dialog=<div className="shade" onClick={e=>{if(e.target===e.currentTarget)close}}>
    <section className={modal==='Choose a product'?'dialog picker-dialog':'dialog'} role="dialog" aria-modal="true"><div className="row"><h2>{modal}</h2><span className="spacer"/><Btn icon={X} action={()=>close}/></div>
      {modal==='Edit scene'&&current&&<><Field label="Title" value={current.title} onChange={title=>sceneChange({title})}/>
        <Field label="Camera motion" value={current.move} options={effects} onChange={move=>sceneChange({move})}/>
        <h3>Replace media</h3>{assetPicker(current.asset,asset=>sceneChange({asset}))}{add}{uploads}
        <Field label="Scene length (seconds)" value={current.duration} options={[...new Set([current.duration,3,5,10,15,20])]} onChange={v=>sceneChange({duration:+v})}/>
        {field('subtitle','Caption style',['Classic','Bold','Highlight'])}
        <label className="row"><input type="checkbox" checked={p.caption} onChange={()=>change({caption:!p.caption})}/>Show captions</label>
        {field('music','Music (demo)',['Off','Ambient','Upbeat'])}{speakers}
        <Btn primary action={close}>Done</Btn>
      </>}
      {modal==='Choose a product'&&picker}
      {['Add product','Product details'].includes(modal)&&productForm}
      {modal==='Delete product?'&&<>
        <p>Remove {record.name} from Products?</p>
        <div className="row"><Btn action={()=>show('Product details')}>Cancel</Btn><Btn primary action={()=>{if(updateCatalog(catalog.filter(item=>item.id!==record.id)))close()}}>Delete</Btn></div>
      </>}
      {modal==='Brand'&&<>{field('brand','Brand',['PartnerFirst','Neutral'])}<label>Logo<input type="file" accept="image/*" onChange={e=>{const reader=new FileReader();reader.onload=()=>change({logo:reader.result});reader.readAsDataURL(e.target.files[0])}}/></label><Btn primary action={close}>Done</Btn></>}
      {modal==='Revise script'&&<><Field label="New direction" value={msg} onChange={message}/><Btn primary action={()=>{const result=interpretEdit(msg,p.scenes);if(result.scenes){change({scenes:result.scenes});close()}else notify(result.reply)}}>Update script</Btn></>}
      {modal==='Quick preview'&&<><Shot key={previewIndex} p={p} s={variantScenes[previewIndex]} play={previewPlay} mini/><Btn icon={previewPlay?Pause:Play} action={()=>{if(!previewPlay&&previewIndex===variantScenes.length-1)setPreviewIndex(0);setPreviewPlay(!previewPlay)}}>{previewPlay?'Pause':'Play preview'}</Btn>{variantScenes.map((s,i)=><div className="row scene" key={i} onClick={()=>{setPreviewIndex(i);setPreviewPlay(false)}}><img src={image(p,s.asset)}/><Field label={'Scene '+(i+1)} value={s.text} onChange={text=>{setCustom(true);setText(variantScenes.map((v,j)=>i===j?text:v.text).join('\n'))}}/></div>)}<Btn primary action={()=>generate({...p,scenes:variantScenes})}>Open editor</Btn></>}
      {modal==='Add comment'&&<><Field label={'At '+time(position)} value={msg} onChange={message} area/><Btn primary disabled={!msg.trim()} action={()=>{change({notes:[...p.notes,{index,time:position,text:msg}]});close()}}>Save comment</Btn></>}
      {modal==='Versions'&&p.versions.map((v,i)=><Btn key={i} action={()=>{commit(v);jump(0);close()}}>Restore V{i+1}</Btn>)}
      {modal==='Batch results'&&batch.map(x=><Btn key={x.id} action={()=>open(x)}>{x.title}</Btn>)}
      {modal==='Share'&&<><p>Local review · Demo link</p><input readOnly value={'https://studio.example/review/'+p.id}/><Btn action={()=>{navigator.clipboard?.writeText('https://studio.example/review/'+p.id).then(()=>notify('Copied')).catch(()=>notify('Select the link to copy'))}}>Copy link</Btn></>}
      {modal==='Export'&&<>
        <h3>Export preview</h3><p>Simulated MP4 render · {time(total)} · {p.ratio}</p>
        <Choices items={['720p','1080p']} value={format} set={setFormat}/>
        <div className="row footer"><Btn primary action={()=>run(['Rendering scenes','Mixing narration','Preparing export'],()=>{jump(0);show('Export complete')})}>Render video</Btn></div>
      </>}
      {modal==='Export complete'&&<>
        <p>{p.title} · {format} · Demo render complete</p><small>WebM download: silent scene preview, 1.5 seconds per scene.</small>
        <div className="screen" ref={screen}><Shot p={p} s={current} offset={Math.max(0,position-start(index))}/></div>{controls}
        <div className="row wrap"><Btn action={close}>Back to editor</Btn><Btn primary icon={Download} action={()=>downloadPreview().catch(()=>notify('WebM unavailable in this browser'))}>Download preview (WebM)</Btn><Btn icon={Download} action={()=>{const a=document.createElement('a');a.download='Storyboard.txt';a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(p.scenes.map((s,i)=>time(start(i))+' '+s.title+'\n'+s.text).join('\n\n'));a.click()}}>Download storyboard</Btn></div>
      </>}
    </section>
  </div>
  return <>{page!=='Editor'&&header}
    {page==='Products'?productPage:page==='Home'?homepage:page==='Clone'?clonePage:page==='Projects'?library:page==='Script review'?review:page==='Wizard'?wizard:editor}
    {modal&&dialog}
    {busy&&<div className="shade"><section className="progress">{mark}<h2>{busy.labels[busy.i]}</h2><progress value={busy.i+1} max={busy.labels.length}/><Btn action={stop}>Stop</Btn></section></div>}
    {notice&&<div className="toast">{notice}</div>}
  </>
}
createRoot(document.getElementById('root')).render(<App/>)





