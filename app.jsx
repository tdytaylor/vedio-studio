import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Play,Pause,Link2,Clapperboard,Plus,ArrowLeft,ArrowRight,Check,Send,Undo,Redo,Download,Share2,Maximize,PanelLeft,PanelRight,X,Folder,Volume2,VolumeX,Package,ChevronRight,Search,Sun,Moon,Trash2,AtSign,MessageSquare,FileText,Sparkles,Save,RefreshCw} from 'lucide-react'
import photos from './photos.json'
import './style.css'

const tools=['URL to Video','Ad Clone','Quote to Video','Guide to Video']
const icons=[Link2,Clapperboard,FileText,Play]
const guideTopics=[
  {name:'Initial setup',pages:'3–6',steps:[['Unpack the device','Place the device on a stable surface.'],['Review the controls','Locate the controls shown in the manual.'],['Check setup','Confirm the setup matches the manual.']]},
  {name:'Device connection',pages:'7–10',steps:[['Locate the ports','Identify the connection ports shown in the manual.'],['Connect the device','Follow the connection diagram in the manual.']]},
  {name:'Software configuration',pages:'11–15',steps:[['Open settings','Open the settings described in the manual.'],['Review preferences','Review the available preferences and save your choices.']]},
  {name:'Troubleshooting',pages:'16–20',steps:[['Identify the issue','Compare the current status with the indicators in the manual.'],['Review troubleshooting','Follow the relevant troubleshooting section in the manual.']]}
]
const blankVisual='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540"><rect width="100%" height="100%" fill="#18383e"/></svg>')
function guideFileStore(mode,id,file){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('video-studio-guides',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('manuals')
    request.onerror=()=>reject(request.error)
    request.onsuccess=()=>{
      const db=request.result
      const transaction=db.transaction('manuals',mode==='put'?'readwrite':'readonly')
      const op=mode==='put'?transaction.objectStore('manuals').put(file,id):transaction.objectStore('manuals').get(id)
      transaction.oncomplete=()=>{db.close();resolve(op.result)}
      transaction.onerror=()=>{db.close();reject(transaction.error)}
    }
  })
}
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
const mockChatReply='Thanks for your feedback. This is a demo response; the video remains unchanged.'
function initialVideoInput(p){
  if(p.inputBrief)return p.inputBrief
  if(p.tool==='Guide to Video')return p.guideName||''
  if(p.tool==='Quote to Video')return p.quoteUrl||p.quoteSourceName||''
  if(p.tool==='Ad Clone')return p.reference||p.referenceName||''
  return p.prompt|| (p.tool==='AI Studio'&&p.name?'Create a product overview for '+p.name+'.':'')
}
const homeProject=()=>({...project(),prompt:samplePrompt})
const estimateTokens=text=>Math.ceil(text.length/4)
const sceneTokens=scenes=>scenes.reduce((sum,s)=>sum+estimateTokens(s.title+' '+s.text),0)
function project(id=0){
  return {id:uid(),tool:'AI Studio',idProduct:id,name:products[id],description:descriptions[id],price:['$349','$199','$2,499'][id],prompt:'',files:[],assets:[0,1,2],logo:'',promo:false,cta:'Explore the product',ratio:'16:9',duration:30,language:'English',audience:'IT buyers',brand:'PartnerFirst',voice:'Maya',speaker:'Voiceover',style:0,script:0,tone:'Professional',scenes:[],notes:[],chat:[],versions:[],tokens:0,caption:true,music:'Off',rate:1,subtitle:'Classic',updated:Date.now()}
}
const image=(p,n)=>n==null?blankVisual:n<3?photos[p.idProduct*3+n]:p.files[n-3]?.src||blankVisual
function MediaThumb({p,asset,...props}){
  return p.files[asset-3]?.type==='video'?<video src={image(p,asset)} muted preload="metadata" {...props}/>:<img src={image(p,asset)} {...props}/>
}
const guideMediaList=step=>step?.mediaItems|| (step?.media?[step.media]:[])
function GuideGallery({items,onUpload,onRemove,onPreview}){
  return <div className="guide-gallery">
    {items.map((media,i)=><div className="guide-gallery-card" key={i}>
      <button type="button" className="guide-gallery-preview" aria-label={'Preview media '+(i+1)} onClick={()=>onPreview(media)}>
        {media.type==='video'?<video src={media.src} muted preload="metadata"/>:<img src={media.src} alt={media.label||'Step image'}/>}
      </button>
      <button type="button" className="guide-gallery-remove image-remove" aria-label={'Remove media '+(i+1)} onClick={()=>onRemove(i)}><X size={15}/></button>
    </div>)}
    <label className="guide-gallery-add" title="Upload images"><Plus size={26}/><span>Upload images</span>
      <input type="file" accept="image/*" multiple aria-label="Upload images" onChange={e=>{const files=Array.from(e.target.files);e.target.value='';onUpload(files)}}/>
    </label>
  </div>
}
function ChatAttachments({items=[],onRemove}){
  if(!items.length)return null
  return <div className="chat-attachments">{items.map((file,i)=><div className="chat-attachment" key={file.id||i}>
    {file.src&&file.type==='video'?<video src={file.src} muted preload="metadata"/>:file.src?<img src={file.src} alt={file.name||'Attachment'}/>:<FileText size={18}/>}
    <small>{file.name}</small>
    {onRemove&&<button type="button" aria-label={'Remove pending attachment '+(i+1)} onClick={()=>onRemove(i)}><X size={14}/></button>}
  </div>)}</div>
}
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
  return {...p,scenes:draft(p),title:name+' overview',status:'published'}
})
function Field({label,value,onChange,options,area=false}){
  const props={value,onChange:e=>onChange(e.target.value)}
  return <label>{label}{options?<select {...props}>{options.map(o=><option key={o}>{o}</option>)}</select>:area?<textarea maxLength={1000} {...props}/>:<input {...props}/>}</label>
}
function Choices({items,value,set}){
  return <div className="row wrap">{items.map(item=><button key={item} className={value===item?'selected':''} onClick={()=>set(item)}>{item}</button>)}</div>
}
function Btn({children,icon:Icon,primary,action,...props}){
  return <button type="button" className={primary?'primary':''} onClick={action} {...props}>{Icon&&<Icon size={17}/>}{children}</button>
}
function Shot({p,s,mini=false,play=false,offset}){
  const videoRef=useRef(null)
  useEffect(()=>{
    const video=videoRef.current
    if(!video)return
    if(offset!=null&&Number.isFinite(video.duration)&&video.duration>0){
      const target=offset%video.duration
      if(Math.abs(video.currentTime-target)>.3)video.currentTime=target
    }
    if(play)video.play().catch(()=>{})
    else video.pause()
  },[play,offset,s.asset])
  return <div className={'shot layout'+p.style+' '+(mini?'mini':'')} style={{aspectRatio:p.ratio.replace(':','/'),background:colors[p.color]}}>
    {p.files[s.asset-3]?.type==='video'?<video ref={videoRef} className="shot-video" src={image(p,s.asset)} muted loop playsInline/>:<img className={play||offset!=null?'motion '+s.move.replaceAll(' ',''):''} src={image(p,s.asset)} style={{animationDuration:s.duration+'s',animationPlayState:offset==null?'running':'paused',animationDelay:offset==null?'0s':-offset+'s'}}/>}
    {p.logo&&<img className="logo" src={p.logo}/>}
    {p.style===2&&<img className="detail" src={image(p,(s.asset+1)%3)}/>}
    {p.speaker==='Avatar'&&<div className="presenter"><img src={photos[9+voices.indexOf(p.voice)]}/></div>}
    <strong>{s.title}</strong>
    {p.caption&&<span className={'caption '+p.subtitle}>{s.text}</span>}
  </div>
}
const catalogKey='video-studio-products'
const categories=['Product','App','Web & feature']
const productImage=item=>item.images?.[0]||item.thumbnail||undefined
function productDetails(item,url=''){
  return {id:uid(),created:Date.now(),category:'Product',name:item.name,productTitle:item.name,price:item.price||'',description:item.description||'',specifications:'',sku:'',images:item.images||photos.slice((item.idProduct??0)*3,(item.idProduct??0)*3+3),idProduct:item.idProduct??0,url,thumbnail:item.thumbnail||''}
}
function readCatalog(){
  try{
    const records=JSON.parse(localStorage.getItem(catalogKey))
    if(Array.isArray(records))return records.map(item=>({...productDetails(item,item.url||''),...item,created:item.created||(Number(item.id)>1000000000000?Math.floor(Number(item.id)):Date.now()),category:item.category||'Product',images:item.images||(item.thumbnail?[item.thumbnail]:productDetails(item).images),productTitle:item.productTitle||item.name,specifications:item.specifications||'',sku:item.sku||''}))
  }catch{}
  return samples.map(item=>productDetails(item))
}
function App(){
  const [catalog,setCatalog]=useState(readCatalog)
  const [record,setRecord]=useState(null)
  const [returnPage,setReturnPage]=useState('Home')
  const [catalogError,setCatalogError]=useState('')
  const [category,setCategory]=useState('Product')
  const [catalogSearch,setCatalogSearch]=useState('')
  const [parsing,setParsing]=useState(false)
  const [parseUrl,setParseUrl]=useState('')
  const parseVersion=useRef(0)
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
  const [chatPending,setChatPending]=useState([])
  const chatFileInput=useRef(null)
  const [index,select]=useState(0)
  const [position,seek]=useState(0)
  const [playing,play]=useState(false)

  const [previewIndex,setPreviewIndex]=useState(0)
  const [previewPlay,setPreviewPlay]=useState(false)
  const [muted,mute]=useState(false)
  const [left,toggleLeft]=useState(true)
  const [right,toggleRight]=useState(true)
  const [cloneError,setCloneError]=useState('')
  const [cloneStep,setCloneStep]=useState(0)
  const [cloneIds,setCloneIds]=useState([])
  const [cloneProductUrl,setCloneProductUrl]=useState('')
  const [quoteSource,setQuoteSource]=useState(null)
  const quoteSourceUrl=useRef('')
  const [quoteUrl,setQuoteUrl]=useState('')
  const [quoteError,setQuoteError]=useState('')
  const [quoteMatchId,setQuoteMatchId]=useState(null)
  const [showExcluded,setShowExcluded]=useState(false)
  const [guideFile,setGuideFile]=useState(null)
  const guideUrl=useRef('')
  const guidePdf=useRef(null)
  const guidePageCache=useRef(new Map())
  const [guideImages,setGuideImages]=useState([])
  const [guideDraft,setGuideDraft]=useState(null)
  const [guideTarget,setGuideTarget]=useState(null)
  const [guidePreviewMedia,setGuidePreviewMedia]=useState(null)
  const [guidePreviewReturn,setGuidePreviewReturn]=useState('')
  const [guideOrder,setGuideOrder]=useState(null)
  const [guideMediaPage,setGuideMediaPage]=useState(1)
  useEffect(()=>()=>{if(guideUrl.current)URL.revokeObjectURL(guideUrl.current)},[])
  useEffect(()=>()=>{if(quoteSourceUrl.current)URL.revokeObjectURL(quoteSourceUrl.current)},[])
  const [cloneUpload,setCloneUpload]=useState(null)
  const [cloneDuration,setCloneDuration]=useState(0)
  const [referenceFailed,setReferenceFailed]=useState(false)
  const cloneObjectUrl=useRef('')
  useEffect(()=>()=>{if(cloneObjectUrl.current)URL.revokeObjectURL(cloneObjectUrl.current)},[])
  const [selection,choose]=useState([0])
  const [custom,setCustom]=useState(false)
  const [homeReview,setHomeReview]=useState(false)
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
  const [pickedIds,setPickedIds]=useState([])
  const [pickerCategory,setPickerCategory]=useState('Product')
  const [pickerSearches,setPickerSearches]=useState({})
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
  function navigate(next){setPickerOrigin('');setChatPending([]);play(false);setPreviewPlay(false);setPreviewIndex(0);show('');go(next);window.scrollTo(0,0)}
  function reset(next,view){
    if(view==='Editor'&&!next.initialAttachments)next={...next,initialAttachments:(next.files||[]).filter((f,i,all)=>f.src&&f.name!=='Removed'&&all.findIndex(x=>x.src===f.src)===i).map(f=>({name:f.name,src:f.src,type:f.type||'image'}))}
    update(next);navigate(view);select(0);seek(0);history([]);redo([]);setStep(0);setUrlError('');setCustom(false);setText('');choose([0]);setBatch([]);message('');setCloneError('');search('')
  }
  function home(){reset(homeProject(),'Home')}
  function open(item){
    reset({...item,isDraft:false,scenes:item.scenes?.length?item.scenes:draft(item)},'Editor')
    if(item.tool==='Guide to Video'&&item.guideFileId&&guideFile?.id!==item.guideFileId){
      guideFileStore('get',item.guideFileId).then(file=>{if(file)loadGuide(file,item.guideFileId,false)}).catch(()=>notify('Manual preview unavailable.'))
    }else if(item.tool==='Guide to Video'&&item.guideSample)sampleGuide()
  }
  function begin(tool){
    const next={...p,tool}
    if(tool==='Guide to Video'){
      if(guideUrl.current)URL.revokeObjectURL(guideUrl.current)
      guideUrl.current='';guidePdf.current?.loadingTask.destroy();guidePdf.current=null;guidePageCache.current.clear();setGuideImages([]);setGuideFile(null);setGuideDraft(null);setGuideTarget(null)
      reset({...homeProject(),tool,ratio:'16:9',language:'English',audience:'New users',speaker:'Voiceover',guideProducts:[],guideScopes:[0],guideSteps:[]},'Guide')
      return
    }
    if(tool==='Quote to Video'){
      if(quoteSourceUrl.current)URL.revokeObjectURL(quoteSourceUrl.current)
      quoteSourceUrl.current='';setQuoteSource(null);setQuoteUrl('');setQuoteError('');setQuoteMatchId(null);setShowExcluded(false)
      reset({...homeProject(),tool,quoteProducts:[],quoteGoal:'Solution overview',includeCustomer:false,promo:false,ratio:'16:9',duration:30,speaker:'Voiceover'},'Quote')
      return
    }
    if(tool==='URL to Video'){next.ratio='9:16';next.audience='Online shoppers';next.prompt=/^https?:\/\//i.test(p.prompt.trim())?p.prompt:''}
    if(tool==='Ad Clone'){
      if(cloneObjectUrl.current)URL.revokeObjectURL(cloneObjectUrl.current)
      cloneObjectUrl.current=''
      setCloneUpload(null);setCloneDuration(0);setCloneStep(0);setCloneIds([]);setReferenceFailed(false);setCloneProductUrl('')
      reset({...next,ratio:'9:16',duration:15,reference:'',productUrl:'',
        prompt:'Turn the following winning ad into my version: keep its hook, beats, proof and pacing, swap in my product and my real claims. One 15-second 9:16 ad.'},'Clone')
      return
    }
    reset(next,'Wizard')
  }
  function run(labels,done,delay=420){
    play(false);show('')
    let i=0
    setBusy({labels,i})
    timer.current=setInterval(()=>{
      if(++i===labels.length){clearInterval(timer.current);setBusy(null);done()}
      else setBusy({labels,i})
    },delay)
  }
  function stop(){clearInterval(timer.current);setBusy(null);notify('Stopped. Your work is saved.')}
  function readFiles(e){
    const files=Array.from(e.target.files)
    e.target.value=''
    for(const file of files){
      const reader=new FileReader()
      reader.onload=()=>update(old=>{
        const type=file.type.startsWith('video/')?'video':file.type.startsWith('image/')?'image':null
        const src=type?reader.result:null
        return {...old,files:[...old.files,{name:file.name,src,type}],assets:src?[...old.assets,old.files.length+3]:old.assets}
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
    setPickedIds(origin==='Clone'?cloneIds:origin==='Guide'?(p.guideProducts||[]).map(x=>x.id):origin==='Guide images'||origin.startsWith('Quote')?[]:p.selectedProducts|| (p.selectedProduct?[p.selectedProduct]:[]))
    setPickerCategory('Product')
    setPickerSearches({})
    show('Choose a product')
  }
  const pickerSearch=pickerSearches[pickerCategory]||''
  const visibleProducts=catalog.filter(item=>item.category===pickerCategory&&item.name.toLowerCase().includes(pickerSearch.trim().toLowerCase()))
  const pickedProducts=pickedIds.map(id=>catalog.find(item=>item.id===id)).filter(Boolean)
  function togglePicked(id){
    setPickedIds(old=>old.includes(id)?old.filter(x=>x!==id):pickerOrigin==='Quote match'?[id]:[...old,id])
  }
  const picker=<>
    <div className="picker-head">
      <small>Select products from your library.</small>
      <Btn primary icon={Plus} action={()=>editProduct(null,pickerCategory)}>Create</Btn>
    </div>
    <div className="catalog-tabs" role="tablist">{categories.map(type=><button key={type} role="tab" aria-selected={pickerCategory===type} className={pickerCategory===type?'selected':''} onClick={()=>setPickerCategory(type)}>{type}</button>)}</div>
    <div className="product-search"><Search size={17}/><input aria-label={'Search '+pickerCategory} placeholder={'Search '+pickerCategory} value={pickerSearch} onChange={event=>setPickerSearches(old=>({...old,[pickerCategory]:event.target.value}))}/></div>
    <div className="picker-grid">
      {visibleProducts.map(item=><button key={item.id} aria-pressed={pickedIds.includes(item.id)} className={'product-card '+(pickedIds.includes(item.id)?'selected':'')} onClick={()=>togglePicked(item.id)}>
        <span className="video-cover">{productImage(item)?<img src={productImage(item)} alt=""/>:<span className="product-cover-empty"><Package size={32}/></span>}</span>
        {pickedIds.includes(item.id)&&<Check className="picked-mark" size={22}/>}
        <span className="product-name" title={item.name}>{item.name}</span>
      </button>)}
      {!visibleProducts.length&&<p>{pickerSearch.trim()?'No matching products.':'No saved products yet.'}</p>}
    </div>
    {pickerOrigin==='Clone'&&pickedProducts.length>1&&<p className="clone-hint">{pickedProducts.length} products selected · 1 video<br/><small>All selected products will be featured in one video.</small></p>}
    <div className="row footer"><small>{pickedProducts.length} selected</small><span className="spacer"/><Btn action={close}>Cancel</Btn><Btn primary disabled={!pickedProducts.length} action={()=>useProducts(pickedProducts)}>{pickerOrigin==='Clone'?'Confirm selection':'Use selected products'}</Btn></div>
  </>
  function useProducts(items){
    if(pickerOrigin==='Guide images'){
      const step=p.guideSteps[guideTarget]
      const selected=items.flatMap(item=>(item.images?.length?item.images:item.thumbnail?[item.thumbnail]:[]).map(src=>({src,type:'image',label:item.name})))
      if(step)updateGuideStep(step.id,{mediaItems:[...guideMediaList(step),...selected].filter((media,i,all)=>all.findIndex(x=>x.src===media.src)===i),media:guideMediaList(step)[0]||selected[0]||null})
      setPickerOrigin('');show('');return
    }
    if(pickerOrigin==='Guide'){
      change({guideProducts:items.map(item=>({id:item.id,name:item.name,description:item.description,images:item.images||[]}))})
      setPickerOrigin('');show('');return
    }
    if(pickerOrigin==='Quote'||pickerOrigin==='Quote match'){
      const toBlock=item=>({id:uid(),libraryId:item.id,name:item.name,sku:item.sku||'',price:item.price||'',quantity:1,description:item.description||'',images:item.images?.length?[...item.images]:item.thumbnail?[item.thumbnail]:[],status:'Matched'})
      if(pickerOrigin==='Quote match'){
        const match=toBlock(items[0])
        change({quoteProducts:p.quoteProducts.map(block=>block.id===quoteMatchId?{...match,id:block.id,quantity:block.quantity}:block)})
      }else{
        const previous=p.quoteProducts||[]
        const retained=previous
        change({quoteProducts:[...retained,...items.filter(item=>!retained.some(block=>block.libraryId===item.id)).map(toBlock)]})
      }
      setQuoteMatchId(null);setPickerOrigin('');show('');return
    }
    if(pickerOrigin==='Clone'){
      setCloneIds(items.map(item=>item.id))
      setPickerOrigin('');show('');return
    }
    const first=items[0]
    const blocks=items.map(item=>({id:item.id,name:item.name,price:item.price||'',description:item.description||'',images:item.images?.length?[...item.images]:item.thumbnail?[item.thumbnail]:[]}))
    const media=blocks.flatMap(item=>item.images.map(src=>({name:item.name,src})))
    const files=[...p.files,...media]
    const assets=media.length?media.map((_,i)=>p.files.length+3+i):[0,1,2]
    change({idProduct:first.idProduct??0,name:first.name,description:first.description||'',price:first.price||'',files,assets,productBlocks:blocks,productMediaStart:p.files.length,
      selectedProduct:first.id,selectedProducts:items.map(item=>item.id),inputBrief:pickerOrigin==='URL'?(p.prompt.trim()||items.map(x=>x.url||x.name).join('\n')):p.inputBrief,prompt:page==='Wizard'?first.url||p.prompt:p.prompt})
    if(pickerOrigin==='URL')nextStep()
    setPickerOrigin('')
    show('')
  }
  function useProduct(item){
    const media=item.images?.length?item.images:item.thumbnail?[item.thumbnail]:[]
    const files=[...p.files,...media.map(src=>({name:item.name,src}))]
    const assets=media.length?media.map((_,i)=>p.files.length+3+i):[0,1,2]
    change({idProduct:item.idProduct??0,name:item.name,description:item.description,price:item.price||'',files,assets,
      productBlocks:[{id:item.id,name:item.name,price:item.price||'',description:item.description||'',images:media}],productMediaStart:p.files.length,
      selectedProduct:item.id,selectedProducts:[item.id],prompt:page==='Wizard'?item.url:p.prompt})
    if(modal==='Choose a product'&&pickerOrigin==='URL')nextStep()
    setPickerOrigin('')
    show('')
  }
  function editProduct(item,initialCategory=category){
    parseVersion.current++
    setParsing(false)
    setParseUrl(item?.url||'')
    setRecord(item||{...productDetails(project()),category:initialCategory,images:[],thumbnail:'',name:'',productTitle:'',price:'',description:''})
    setCatalogError('')
    show(item?'Product details':'Create product')
  }
  function saveProduct(event){
    event.preventDefault()
    const item={...record,name:record.name.trim(),url:record.category==='Product'?parseUrl.trim():'',thumbnail:record.images[0]||''}
    if(!item.name)return setCatalogError('Enter a product name.')
    if(item.url&&(!URL.canParse(item.url)||!['http:','https:'].includes(new URL(item.url).protocol)))return setCatalogError('Enter a valid product URL.')
    if(item.url&&catalog.some(old=>old.id!==item.id&&old.url===item.url))return setCatalogError('This URL is already in your products.')
    const list=catalog.some(old=>old.id===item.id)?catalog.map(old=>old.id===item.id?item:old):[item,...catalog]
    if(updateCatalog(list)){
      if(pickerOrigin){setPickerCategory(item.category);setPickerSearches(old=>({...old,[item.category]:''}));setPickedIds(old=>old.includes(item.id)?old:[...old,item.id]);show('Choose a product')}
      else close()
      notify('Product saved')
    }
  }
  const productPage=<main className="catalog">
    <Btn icon={ArrowLeft} action={()=>navigate(returnPage)}>Back</Btn>
    <section>
      <div className="row"><h1>Products</h1><span className="spacer"/><Btn primary icon={Plus} action={()=>editProduct()}>Create</Btn></div>
      <p>Manage product details and images for your videos.</p>
      <div className="catalog-tabs" role="tablist">{categories.map(type=><button key={type} role="tab" aria-selected={category===type} className={category===type?'selected':''} onClick={()=>{setCategory(type);setCatalogSearch('')}}>{type}</button>)}</div>
      <div className="product-search"><Search size={17}/><input aria-label={'Search '+category} placeholder={'Search '+category} value={catalogSearch} onChange={e=>setCatalogSearch(e.target.value)}/></div>
      <div role="tabpanel" className="video-grid">{catalog.filter(item=>item.category===category&&item.name.toLowerCase().includes(catalogSearch.trim().toLowerCase())).map(item=><div className="video-tile" key={item.id}>
        <button className="video-card" onClick={()=>editProduct(item)}>
          <span className="video-cover">{productImage(item)?<img src={productImage(item)} alt=""/>:<span className="product-cover-empty"><Package size={36}/></span>}</span>
          <span className="video-info"><b>{item.name}</b><span className="video-meta"><small>Created {new Date(item.created||Date.now()).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</small></span></span>
        </button>
        <Btn icon={Trash2} aria-label={'Delete '+item.name} action={()=>{setRecord(item);show('Delete product?')}}/>
      </div>)}
      {!catalog.some(item=>item.category===category&&item.name.toLowerCase().includes(catalogSearch.trim().toLowerCase()))&&<p>No matching items.</p>}</div>
    </section>
  </main>
  function uploadImages(event){
    const files=Array.from(event.target.files)
    event.target.value=''
    Promise.all(files.map(file=>new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result)
      reader.onerror=reject
      reader.readAsDataURL(file)
    }))).then(images=>setRecord(old=>({...old,images:[...old.images,...images]}))).catch(()=>setCatalogError('Unable to read image.'))
  }
  async function parseProduct(){
    const version=++parseVersion.current
    setCatalogError('')
    setParsing(true)
    try{
      const response=await fetch('/api/product-metadata',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:parseUrl})})
      const data=await response.json()
      if(!response.ok)throw new Error(data.error||'Unable to parse URL.')
      if(version!==parseVersion.current)return
      setRecord(old=>({...old,url:parseUrl,name:data.name||old.name,productTitle:data.productTitle||old.productTitle,description:data.description||old.description,specifications:data.specifications||old.specifications,sku:data.sku||old.sku,images:data.images?.length?data.images:old.images}))
    }catch(error){if(version===parseVersion.current)setCatalogError(error.message||'Unable to parse URL.')}
    finally{if(version===parseVersion.current)setParsing(false)}
  }
  const productForm=record&&['Create product','Product details'].includes(modal)&&<form className="product-form" onSubmit={saveProduct} noValidate>
    <fieldset className="category-options"><legend>Category</legend>{categories.map(type=><label key={type} className={record.category===type?'selected':''}><input type="radio" name="product-category" value={type} checked={record.category===type} onChange={()=>{parseVersion.current++;setParsing(false);setRecord({...record,category:type});setCatalogError('')}}/>{type}</label>)}</fieldset>
    {record.category==='Product'&&<div className="row parse-row"><label>Product URL<input type="url" placeholder="https://example.com/product" value={parseUrl} onChange={e=>setParseUrl(e.target.value)}/></label><Btn action={parseProduct} disabled={parsing||!parseUrl.trim()}>{parsing?'Parsing…':'Parse URL'}</Btn></div>}
    {(record.category==='Product'?['name','productTitle','description','specifications','sku']:['name','description']).map(key=><Field key={key} label={{name:'Name',productTitle:'Product title',description:'Description',specifications:'Specifications',sku:'SKU No.'}[key]} value={record[key]||''} area={['description','specifications'].includes(key)} onChange={value=>{setRecord({...record,[key]:value});setCatalogError('')}}/>)}
    <label>Image collection<input type="file" accept="image/*" multiple onChange={uploadImages}/></label>
    <div className="image-collection">{record.images.map((src,i)=><div key={i}><img src={src} alt={'Image '+(i+1)}/><Btn icon={X} aria-label={'Remove image '+(i+1)} action={()=>setRecord(old=>({...old,images:old.images.filter((_,j)=>i!==j)}))}/></div>)}</div>
    {catalogError&&<p role="alert">{catalogError}</p>}
    <div className="row footer">
      {modal==='Product details'&&<Btn icon={Trash2} action={()=>show('Delete product?')}>Delete</Btn>}
      <span className="spacer"/><Btn action={()=>pickerOrigin?show('Choose a product'):close()}>Cancel</Btn><button type="submit" className="primary">Save</button>
    </div>
  </form>
  function pickProduct(i){
    change({selectedProduct:null,selectedProducts:[],idProduct:i,name:products[i],description:descriptions[i],price:project(i).price,assets:[0,1,2],
      productBlocks:[{id:i,name:products[i],description:descriptions[i],price:project(i).price,images:photos.slice(i*3,i*3+3)}],productMediaStart:p.files.length})
    show('')
  }
  function generate(next=p,variants=[p.style]){
    const scenes=next.scenes.length?next.scenes:draft(next)
    const versions=variants.map((style,i)=>({...next,style,scenes,id:i?uid():next.id,status:'draft',title:next.name+' · '+styles[style],updated:Date.now(),tokens:(next.tokens||0)+sceneTokens(scenes),versions:[{scenes,style}]}))
    run(['Preparing the storyboard','Matching media and narration','Building the preview'],()=>{
      store(old=>[...versions,...old.filter(x=>x.id!==p.id)])
      reset(versions[0],'Editor')
      if(versions.length>1){setBatch(versions);show('Batch results')}
    })
  }
  function saveProject(){
    const entry={...p,updated:Date.now(),status:p.status||'draft',isDraft:page==='Script review'}
    const list=[entry,...projects.filter(x=>x.id!==p.id)]
    try{
      localStorage.setItem('studio-v1',JSON.stringify(list))
      store(list)
      notify('Project saved')
    }catch{notify('Unable to save. Check browser storage.')}
  }
  const saveButton=<Btn icon={Save} action={saveProject}>Save</Btn>
  function publishProject(){
    const entry={...p,status:'published',isDraft:false,updated:Date.now()}
    const list=[entry,...projects.filter(item=>item.id!==p.id)]
    try{
      localStorage.setItem('studio-v1',JSON.stringify(list))
      store(list);update(entry);close();notify('Video published')
    }catch{notify('Unable to save. Check browser storage.')}
  }
  const cloneProducts=cloneIds.map(id=>catalog.find(item=>item.id===id)).filter(Boolean)
  function addCloneProductUrl(event){
    event.preventDefault()
    const value=cloneProductUrl.trim()
    if(!/^https?:\/\//i.test(value)||!URL.canParse(value)){setCloneError('Enter a valid product URL.');return}
    const existing=catalog.find(item=>item.url===value)
    if(existing)setCloneIds(old=>old.includes(existing.id)?old:[...old,existing.id])
    else{
      const url=new URL(value)
      const slug=url.pathname.split('/').filter(Boolean).at(-1)||url.hostname
      let decoded=slug
      try{decoded=decodeURIComponent(slug)}catch{}
      const name=decoded.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
      const item={id:uid(),created:Date.now(),category:'Product',name,productTitle:name,url:value,price:'',description:'Product details from '+url.hostname,specifications:'',sku:'',images:[],thumbnail:'',idProduct:0}
      if(!updateCatalog([item,...catalog]))return
      setCloneIds(old=>[...old,item.id])
    }
    setCloneProductUrl('');setCloneError('')
  }
  function uploadReference(event){
    const file=event.target.files[0]
    event.target.value=''
    if(!file)return
    if(cloneObjectUrl.current)URL.revokeObjectURL(cloneObjectUrl.current)
    cloneObjectUrl.current=URL.createObjectURL(file)
    setCloneUpload({name:file.name,src:cloneObjectUrl.current})
    setCloneDuration(0);setCloneError('');change({reference:''})
  }
  function reviewClone(){
    if(!cloneUpload&&!(/^https?:\/\//i.test((p.reference||'').trim())&&URL.canParse(p.reference.trim()))){
      setCloneError('Paste a reference URL or upload a video.');return
    }
    if(!cloneProducts.length){setCloneError('Select at least one product.');return}
    setCloneError('');setCloneStep(1);window.scrollTo(0,0)
  }
  function generateClone(){
    if(!cloneProducts.length)return
    const files=cloneProducts.flatMap(item=>(item.images?.length?item.images:item.thumbnail?[item.thumbnail]:[]).map(src=>({name:item.name,src})))
    let offset=0
    const media=cloneProducts.map(item=>{
      const count=item.images?.length||(item.thumbnail?1:0)
      const assets=Array.from({length:count},(_,i)=>3+offset+i)
      offset+=count
      return assets
    })
    const first=cloneProducts[0]
    const scenes=[
      {title:'Introduction',text:'Discover '+cloneProducts.map(item=>item.name).join(' and ')+'.',asset:media[0][0]??0,move:'Push in'},
      ...cloneProducts.map((item,i)=>({title:item.name,text:item.description||('Explore '+item.name+'.'),asset:media[i][0]??0,move:'Slide'})),
      {title:'Call to action',text:p.cta||'Explore the products',asset:media.at(-1)?.[0]??0,move:'Pull back'}
    ].map(s=>({...s,duration:Number(p.duration)/(cloneProducts.length+2)}))
    const result={...p,id:uid(),tool:'Ad Clone',name:first.name,title:cloneProducts.map(item=>item.name).join(' + ')+' · Ad Clone',
      inputBrief:p.reference||cloneUpload?.name||'',
      description:first.description||'',price:first.price||'',idProduct:first.idProduct??0,files,assets:media.flat().length?media.flat():[0,1,2],
      selectedProducts:cloneIds,productBlocks:cloneProducts.map(item=>({id:item.id,name:item.name,price:item.price||'',description:item.description||'',images:item.images||[]})),
      productMediaStart:0,reference:p.reference||'',referenceName:cloneUpload?.name||p.reference,scenes,status:'draft',updated:Date.now(),
      versions:[{scenes,style:p.style}],tokens:sceneTokens(scenes)}
    run(['Analyzing reference video','Generating script','Matching product media','Building scenes','Rendering video'],()=>{
      store(old=>[result,...old]);reset(result,'Editor')
    },850)
  }
  const referencePreview=<div className="reference-preview">
    {cloneUpload?<video src={cloneUpload.src} controls onLoadedMetadata={e=>setCloneDuration(e.target.duration)}/>:
      p.reference&&!p.reference.includes('video.example')&&!referenceFailed?<video src={p.reference} controls onError={()=>setReferenceFailed(true)} onLoadedMetadata={e=>setCloneDuration(e.target.duration)}/>:
      <div className="reference-demo"><img src={photos[1]} alt="Reference preview"/><Play size={32}/></div>}
    <div><b>{cloneUpload?.name||'Reference ad video'}</b><small>{cloneDuration&&Number.isFinite(cloneDuration)?time(cloneDuration):'Demo preview · 0:15'}</small>{!cloneUpload&&<small>{p.reference}</small>}</div>
  </div>
  const cloneProductList=<div className="clone-product-list">
    {cloneProducts.map(item=><article className="clone-product" key={item.id}>
      {productImage(item)?<img src={productImage(item)} alt=""/>:<span className="product-cover-empty"><Package/></span>}
      <div><b>{item.name}</b><small>{item.price||'—'}</small><p>{item.description}</p></div>
      <Btn icon={X} aria-label={'Remove '+item.name} action={()=>setCloneIds(old=>old.filter(id=>id!==item.id))}/>
    </article>)}
    {!cloneProducts.length&&<p>No products selected.</p>}
  </div>
  const clonePage=<main className="wizard clone-wizard">
    <div className="row page-nav"><Btn icon={ArrowLeft} action={home} className="nav-back">Home</Btn><h2>Ad Clone</h2></div>
    <nav className="steps clone-steps" aria-label="Ad Clone progress">{['Input','Review','Settings'].map((label,i)=><button key={label} aria-current={cloneStep===i?'step':undefined} className={cloneStep===i?'selected':''} disabled={i>cloneStep} onClick={()=>{setCloneStep(i);setCloneError('')}}><span>{i+1}</span>{label}</button>)}</nav>
    <section>
      {cloneStep===0&&<>
        <h2>Reference video</h2>
        <div className="clone-reference-input">
          <label>Video URL<input type="url" placeholder="Paste reference video URL" value={p.reference||''} onChange={e=>{if(cloneObjectUrl.current)URL.revokeObjectURL(cloneObjectUrl.current);cloneObjectUrl.current='';setCloneUpload(null);setCloneDuration(0);setReferenceFailed(false);change({reference:e.target.value});setCloneError('')}}/></label>
          <div className="input-divider"><span>or</span></div>
          <label className="quote-upload clone-upload"><FileText size={22}/><b>Upload video</b><small>Choose a reference video file</small><input type="file" accept="video/*" onChange={uploadReference}/></label>
          {cloneUpload&&<><div className="row guide-file-row"><FileText size={18}/><span className="file-name-actions"><b>{cloneUpload.name}</b><button type="button" className="file-remove" aria-label="Remove reference video" onClick={()=>{if(cloneObjectUrl.current)URL.revokeObjectURL(cloneObjectUrl.current);cloneObjectUrl.current='';setCloneUpload(null);setCloneDuration(0)}}><X size={16}/></button></span></div>{referencePreview}</>}
          <Btn className="sample-link" action={()=>{if(cloneObjectUrl.current)URL.revokeObjectURL(cloneObjectUrl.current);cloneObjectUrl.current='';setCloneUpload(null);change({reference:'https://video.example/ads/demo'});setCloneError('')}}>Use sample <ArrowRight size={15}/></Btn>
        </div>
      </>}
      {cloneStep===1&&<>
        <h2>Review</h2><h3>Reference video</h3>{referencePreview}
        <div className="clone-analysis"><h3>AI analysis · Demo</h3><p>Hook → Product showcase → Key benefits → Call to action</p></div>
      </>}
      {cloneStep<2&&<>
        <div className="row clone-products-head"><h3>Selected products</h3><span className="spacer"/><Btn icon={Plus} action={()=>openPicker('Clone')}>{cloneProducts.length?'Add products':'Choose from product'}</Btn></div>
        {cloneStep===0&&<form className="clone-product-url row" onSubmit={addCloneProductUrl}>
          <label>Product URL<input type="url" placeholder="Paste product URL" value={cloneProductUrl} onChange={e=>{setCloneProductUrl(e.target.value);setCloneError('')}}/></label>
          <button type="submit" disabled={!cloneProductUrl.trim()}><Plus size={17}/> Add URL</button>
        </form>}
        {cloneProducts.length>1&&<p className="clone-hint">{cloneProducts.length} products · 1 video<br/><small>All selected products will be featured in one video.</small></p>}
        {cloneProductList}
      </>}
      {cloneStep===2&&<>
        <h2>Video settings</h2><h3>Aspect ratio</h3>{choice('ratio',formats)}
        <h3>Duration</h3>{choice('duration',[15,30,60])}
        {field('language','Language',['English','French','Spanish'])}
        {field('brand','Brand',['PartnerFirst','Neutral'])}
        {field('audience','Target audience',['IT buyers','Online shoppers','Channel partners'])}
      </>}
      {cloneError&&<p role="alert">{cloneError}</p>}
      <div className="row footer">{cloneStep>0&&<Btn icon={ArrowLeft} action={()=>{setCloneStep(cloneStep-1);setCloneError('')}}>Back</Btn>}<span className="spacer"/>
        {cloneStep===0?<Btn primary icon={ArrowRight} action={reviewClone}>Next</Btn>:cloneStep===1?<Btn primary icon={ArrowRight} disabled={!cloneProducts.length} action={()=>setCloneStep(2)}>Next</Btn>:<Btn primary icon={Play} action={generateClone}>Generate video</Btn>}
      </div>
    </section>
  </main>
  function loadQuoteFile(file){
    if(!file)return
    if(!file.type.startsWith('image/')&&file.type!=='application/pdf'){setQuoteError('Choose an image or PDF.');return}
    if(quoteSourceUrl.current)URL.revokeObjectURL(quoteSourceUrl.current)
    quoteSourceUrl.current=URL.createObjectURL(file)
    setQuoteSource({name:file.name,src:quoteSourceUrl.current,type:file.type})
    setQuoteUrl('');setQuoteError('')
  }
  function sampleQuote(){
    if(quoteSourceUrl.current)URL.revokeObjectURL(quoteSourceUrl.current)
    quoteSourceUrl.current=''
    setQuoteSource({name:'Sample sales quote',type:'sample'});setQuoteUrl('');setQuoteError('')
  }
  function analyzeQuote(){
    if(!quoteSource&&!(/^https?:\/\//i.test(quoteUrl.trim())&&URL.canParse(quoteUrl.trim()))){setQuoteError('Upload a quote or enter a valid quote URL.');return}
    const fromCatalog=catalog.slice(0,2).map((item,i)=>({id:uid(),libraryId:item.id,name:item.name,sku:item.sku||'SKU-'+(1001+i),price:item.price||'',quantity:i+1,description:item.description,images:item.images||[],status:'Matched'}))
    const blocks=[...fromCatalog,{id:uid(),name:'USB-C docking station',sku:'DOCK-01',price:'$129',quantity:2,description:'',images:[],status:'Needs review'}]
    run(['Reading quote','Extracting line items','Matching products','Preparing product details'],()=>{
      change({quoteProducts:blocks,quoteSourceName:quoteSource?.name||quoteUrl.trim(),quoteUrl:quoteUrl.trim(),inputBrief:quoteUrl.trim()||quoteSource?.name||'',name:blocks[0].name,description:blocks[0].description})
      setQuoteError('');setStep(0);navigate('Wizard')
    },550)
  }
  const quoteInput=<main className="wizard quote-wizard" onPaste={e=>{
    const file=Array.from(e.clipboardData.files).find(f=>f.type.startsWith('image/'))
    if(file){e.preventDefault();loadQuoteFile(file)}
  }}>
    <div className="row page-nav"><Btn icon={ArrowLeft} action={home} className="nav-back">Home</Btn><h2>Quote to Video</h2></div>
    <section className="quote-input-section">
      <div className="quote-intro"><h2>Upload a quote or paste a link</h2><p>Create a product solution video.</p></div>
      <label className="quote-upload"><FileText size={24}/><b>Upload image or PDF</b><small>Choose a file or paste an image</small><input type="file" accept="image/*,application/pdf" onChange={e=>{loadQuoteFile(e.target.files[0]);e.target.value=''}}/></label>
      {quoteSource&&<div className="row guide-file-row"><FileText size={18}/>
        <span className="file-name-actions"><button type="button" className="guide-file-link" onClick={()=>show('Quote preview')}>{quoteSource.name}</button>
        <button type="button" className="file-remove" aria-label="Remove quote file" onClick={()=>{if(quoteSourceUrl.current)URL.revokeObjectURL(quoteSourceUrl.current);quoteSourceUrl.current='';setQuoteSource(null)}}><X size={16}/></button></span></div>}
      <div className="input-divider"><span>or</span></div>
      <label className="quote-url-label">Quote URL<input type="url" placeholder="Paste quote URL" value={quoteUrl} onChange={e=>{setQuoteUrl(e.target.value);setQuoteError('');if(e.target.value&&quoteSource){if(quoteSourceUrl.current)URL.revokeObjectURL(quoteSourceUrl.current);quoteSourceUrl.current='';setQuoteSource(null)}}}/></label>
      <Btn className="sample-link" action={sampleQuote}>Try a sample quote <ArrowRight size={15}/></Btn>
      {quoteError&&<p role="alert">{quoteError}</p>}
      <div className="row footer"><span className="spacer"/><Btn primary icon={Sparkles} action={analyzeQuote} disabled={!quoteSource&&!quoteUrl.trim()}>Analyze quote</Btn></div>
    </section>
  </main>
  function editQuoteBlock(id,patch){
    update(old=>({...old,quoteProducts:old.quoteProducts.map(item=>item.id===id?{...item,...patch}:item)}))
  }
  function uploadQuoteImages(id,event){
    const files=Array.from(event.target.files);event.target.value=''
    Promise.all(files.map(file=>new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)
    }))).then(images=>update(old=>({...old,quoteProducts:old.quoteProducts.map(item=>item.id===id?{...item,images:[...item.images,...images]}:item)}))).catch(()=>notify('Unable to read image.'))
  }
  function saveQuoteProduct(item){
    const entry={id:uid(),created:Date.now(),category:'Product',name:item.name,productTitle:item.name,sku:item.sku,price:item.price,description:item.description,images:item.images,thumbnail:item.images[0]||'',url:'',specifications:'',idProduct:0}
    if(updateCatalog([entry,...catalog])){editQuoteBlock(item.id,{libraryId:entry.id,status:'Matched'});notify('Saved to product library')}
  }
  function quoteSceneLines(source=p){
    const items=source.quoteProducts||[]
    const intro=source.quoteGoal==='Product highlights'?'Explore the featured products.':source.quoteGoal==='Quote walkthrough'?'Let’s walk through the proposed products.':'Explore this product solution.'
    const lines=[intro,...items.map(item=>[item.name,item.description,source.quoteGoal==='Quote walkthrough'&&item.quantity?'Quantity: '+item.quantity:'',source.promo&&item.price?'Price: '+item.price:''].filter(Boolean).join('. ')),source.cta||'Explore the solution']
    if(source.script===1)lines[0]='Meet the products in this solution.'
    if(source.script===2)lines[0]='See how these products support your team.'
    if(source.includeCustomer&&source.quoteCustomer)lines[0]='A solution for '+source.quoteCustomer+'. '+lines[0]
    return lines
  }
  function generateQuote(){
    const items=p.quoteProducts||[]
    if(!items.length)return
    const files=items.flatMap(item=>item.images.map(src=>({name:item.name,src})))
    let offset=0
    const media=items.map(item=>{const n=item.images.length;const result=Array.from({length:n},(_,i)=>3+offset+i);offset+=n;return result})
    const lines=custom?scriptText.split('\n').filter(Boolean):quoteSceneLines()
    const scenes=lines.map((text,i)=>({text,title:i===0?'Solution overview':items[i-1]?.name||'Call to action',asset:media[Math.min(Math.max(0,i-1),items.length-1)]?.[0]??0,move:effects[i%4],duration:Number(p.duration)/lines.length}))
    const result={...p,id:uid(),name:items[0].name,title:items.map(item=>item.name).join(' + ')+' · Quote solution',description:items[0].description,files,assets:media.flat().length?media.flat():[0,1,2],scenes,status:'draft',updated:Date.now(),versions:[{scenes,style:p.style}],tokens:sceneTokens(scenes)}
    run(['Preparing script','Matching product media','Building product scenes','Preparing narration','Rendering video'],()=>{
      store(old=>[result,...old]);reset(result,'Editor')
    },750)
  }
  function loadGuide(file,id=uid(),persist=true){
    if(!file)return
    if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf')){notify('Choose a PDF manual.');return}
    if(guideUrl.current)URL.revokeObjectURL(guideUrl.current)
    guideUrl.current=URL.createObjectURL(file)
    const src=guideUrl.current
    setGuideFile({id,name:file.name,src,pages:0})
    if(persist)guideFileStore('put',id,file).catch(()=>notify('Manual could not be saved for later preview.'))
    guidePdf.current?.loadingTask.destroy();guidePdf.current=null;guidePageCache.current.clear();setGuideImages([])
    Promise.all([file.arrayBuffer(),import('pdfjs-dist/build/pdf.mjs')]).then(async([data,pdfjs])=>{
      pdfjs.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs'
      const pdf=await pdfjs.getDocument({data}).promise
      if(guideUrl.current!==src){pdf.loadingTask.destroy();return}
      guidePdf.current=pdf
    setGuideFile(old=>old?.src===src?{...old,pages:pdf.numPages}:old)
      await renderGuidePage(1)
    }).catch(()=>{if(guideUrl.current===src)notify('PDF preview could not be read. You can still use demo analysis.')})
  }
  async function renderGuidePage(page){
    const pdf=guidePdf.current
    if(!pdf||page<1||page>pdf.numPages)return null
    if(guidePageCache.current.has(page))return guidePageCache.current.get(page)
    const sheet=await pdf.getPage(page)
    const base=sheet.getViewport({scale:1})
    const viewport=sheet.getViewport({scale:Math.min(1.6,900/base.width)})
    const canvas=document.createElement('canvas')
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
    await sheet.render({canvas,canvasContext:canvas.getContext('2d'),viewport}).promise
    if(guidePdf.current!==pdf)return null
    const media={src:canvas.toDataURL('image/jpeg',.72),type:'image',label:'Manual page '+page,page}
    guidePageCache.current.set(page,media)
    setGuideImages(old=>old.some(x=>x.page===page)?old:[...old,media])
    return media
  }
  function sampleGuide(){
    if(guideUrl.current)URL.revokeObjectURL(guideUrl.current)
    guideUrl.current='';guidePdf.current?.loadingTask.destroy();guidePdf.current=null;guidePageCache.current.clear();setGuideImages([]);setGuideFile({name:'Device setup manual.pdf',pages:20,sample:true})
  }
  function startGuideOver(){
    if(guideUrl.current)URL.revokeObjectURL(guideUrl.current)
    guideUrl.current='';guidePdf.current?.loadingTask.destroy();guidePdf.current=null;guidePageCache.current.clear();setGuideImages([]);setGuideFile(null);setGuideDraft(null);setGuideTarget(null)
    reset({...homeProject(),tool:'Guide to Video',ratio:'16:9',audience:'New users',speaker:'Voiceover',guideProducts:[],guideScopes:[0],guideSteps:[]},'Guide')
  }
  function analyzeGuide(){
    if(!guideFile)return
    run(['Reading manual','Identifying products','Detecting tutorial topics','Extracting instructions','Matching manual images'],()=>{
      change({guideName:guideFile.name,guideFileId:guideFile.id||null,guidePages:guideFile.pages,guideSample:!!guideFile.sample,inputBrief:guideFile.name,guideScopes:[0],guideSteps:[],guideSignature:''})
      setStep(0);navigate('Wizard')
    },550)
  }
  function prepareGuideSteps(){
    const signature=(p.guideScopes||[]).join(',')
    if(signature===p.guideSignature&&p.guideSteps?.length)return
    const steps=(p.guideScopes||[]).flatMap(topic=>guideTopics[topic].steps.map(([title,instruction],i)=>{
      const page=Math.min([3,7,11,16][topic]+i,p.guidePages||Infinity)
      return {id:uid(),title,instruction,page,media:p.guideSample?{src:photos[i%3],type:'image',label:'Manual page '+page}:null}
    }))
    change({guideSteps:steps,guideSignature:signature})
    if(!p.guideSample&&guidePdf.current){
      const pages=[...new Set(steps.map(s=>s.page))]
      ;(async()=>{
        for(const page of pages){
          try{
            const media=await renderGuidePage(page)
            if(media)update(old=>old.tool==='Guide to Video'&&old.guideSignature===signature?{...old,guideSteps:old.guideSteps.map(s=>s.page===page&&!s.media&&!s.mediaItems?{...s,media}:s)}:old)
          }catch{}
        }
      })()
    }
  }
  function estimateGuideStep(step){
    const words=(step.instruction||'').trim().split(/\s+/).filter(Boolean).length
    return Math.max(4,Math.ceil(words/2.1)+3,guideMediaList(step).length*4)
  }
  function updateGuideStep(id,patch){
    update(old=>({...old,guideSteps:old.guideSteps.map(item=>item.id===id?{...item,...patch}:item)}))
  }
  function openGuideDraft(index=null){
    const item=index===null?null:p.guideSteps[index]
    setGuideTarget(index);setGuideDraft(item?{...item}:{id:uid(),title:'',instruction:'',media:null,page:null})
    show('Add guide step')
  }
  function applyGuideDraft(){
    if(!guideDraft?.title.trim()||!guideDraft.instruction.trim())return
    if(guideTarget===null)change({guideSteps:[...p.guideSteps,guideDraft]})
    else updateGuideStep(guideDraft.id,{title:guideDraft.title,instruction:guideDraft.instruction})
    close()
  }
  function readGuideMedia(file,done){
    if(!file)return
    const type=file.type.startsWith('video/')?'video':file.type.startsWith('image/')?'image':null
    if(!type)return
    const reader=new FileReader()
    reader.onload=()=>done({src:reader.result,type,label:file.name})
    reader.onerror=()=>notify('Unable to read media.')
    reader.readAsDataURL(file)
  }
  function uploadGuideImages(files,stepId=null){
    files.forEach(file=>readGuideMedia(file,media=>{
      if(stepId===null)setGuideDraft(old=>old?{...old,mediaItems:[...guideMediaList(old),media],media:old.media||media}:old)
      else update(old=>({...old,guideSteps:old.guideSteps.map(step=>step.id===stepId?{...step,mediaItems:[...guideMediaList(step),media],media:step.media||media}:step)}))
    }))
  }
  function removeGuideImage(step,index,isDraft=false){
    const mediaItems=guideMediaList(step).filter((_,i)=>i!==index)
    const patch={mediaItems,media:mediaItems[0]||null}
    if(isDraft)setGuideDraft(old=>({...old,...patch}))
    else updateGuideStep(step.id,patch)
  }
  function previewGuideImage(media){setGuidePreviewMedia(media);setGuidePreviewReturn(modal==='Add guide step'?'Add guide step':'');show('Guide media preview')}
  function moveGuideStep(from,to){
    if(from===to||from<0||to<0||from>=p.guideSteps.length||to>=p.guideSteps.length)return
    const order=[...p.guideSteps];order.splice(to,0,...order.splice(from,1))
    setGuideOrder(order);show('Confirm step order')
  }
  function generateGuide(){
    const steps=p.guideSteps||[]
    if(!steps.length)return
    const files=[]
    let offset=0
    const scenes=steps.flatMap(s=>{
      const media=guideMediaList(s)
      if(!media.length)return [{title:s.title,text:s.instruction,asset:null,move:'Push in',duration:estimateGuideStep(s),sourcePage:s.page}]
      return media.map(item=>{
        files.push({name:item.label||s.title,src:item.src,type:item.type})
        return {title:s.title,text:s.instruction,asset:3+offset++,move:'Push in',duration:Math.max(estimateGuideStep(s),media.length*4)/media.length,sourcePage:s.page}
      })
    })
    const result={...p,id:uid(),name:guideFile?.name?.replace(/\.pdf$/i,'')||'Guide tutorial',title:(guideFile?.name?.replace(/\.pdf$/i,'')||'Guide')+' · Tutorial',
      files,assets:files.map((_,i)=>i+3),scenes,duration:scenes.reduce((n,s)=>n+s.duration,0),speaker:'Voiceover',status:'draft',updated:Date.now(),versions:[{scenes,style:0}],tokens:sceneTokens(scenes)}
    run(['Preparing tutorial steps','Matching media','Building scenes','Generating voiceover','Rendering video'],()=>{
      store(old=>[result,...old]);reset(result,'Editor')
    },750)
  }
  const guideInput=<main className="wizard guide-wizard">
    <div className="row"><Btn icon={ArrowLeft} action={home}>Home</Btn><h2>Guide to Video</h2></div>
    <section className="guide-input-section">
      <div className="guide-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();loadGuide(e.dataTransfer.files[0])}}>
        <FileText size={30}/><label>Guide manual · PDF required<input type="file" accept=".pdf,application/pdf" onChange={e=>{loadGuide(e.target.files[0]);e.target.value=''}}/></label>
        <small>Drop a PDF here or choose a file.</small>
      </div>
      {guideFile&&<div className="row guide-file-row"><FileText size={18}/>
        <span className="file-name-actions"><button type="button" className="guide-file-link" onClick={()=>{setGuideMediaPage(1);show('Guide manual preview')}}>{guideFile.name}</button>
        <button type="button" className="file-remove" aria-label="Remove guide manual" onClick={()=>{if(guideUrl.current)URL.revokeObjectURL(guideUrl.current);guideUrl.current='';setGuideFile(null)}}><X size={16}/></button></span>
        <small>{guideFile.pages?guideFile.pages+(guideFile.pages===1?' page':' pages'):''}</small></div>}
      <Btn action={sampleGuide}>Try a sample guide</Btn>
      <div className="row"><h3>Related products · Optional</h3><span className="spacer"/><Btn icon={Plus} action={()=>openPicker('Guide')}>Choose from product</Btn></div>
      {guideProductCards()}
      <div className="row footer"><Btn action={home}>Back</Btn><span className="spacer"/><Btn primary action={analyzeGuide} disabled={!guideFile}>Analyze guide</Btn></div>
    </section>
  </main>
  function guideProductCards(){return <div className="clone-product-list">{(p.guideProducts||[]).map(item=><article className="clone-product" key={item.id}>
    {item.images[0]?<img src={item.images[0]} alt=""/>:<span className="product-cover-empty"><Package/></span>}
    <div><b>{item.name}</b><p>{item.description}</p></div>
    <Btn icon={X} aria-label={'Remove '+item.name} action={()=>change({guideProducts:p.guideProducts.filter(x=>x.id!==item.id)})}/>
  </article>)}</div>}
  const guideReview=<>
    <h2>Review guide</h2>
    {guideImages.find(x=>x.page===1)&&<img className="guide-cover" src={guideImages.find(x=>x.page===1).src} alt="Manual cover"/>}
    <div className="row guide-file-row"><FileText size={18}/>
      <button type="button" className="guide-file-link" onClick={()=>{setGuideMediaPage(1);show('Guide manual preview')}}>{p.guideName}</button>
      <small>{p.guidePages?p.guidePages+' pages':''}</small></div>
    <div className="row"><h3>Related products</h3><span className="spacer"/><Btn icon={Plus} action={()=>openPicker('Guide')}>Add products</Btn></div>
    {p.guideProducts?.length?guideProductCards():<p>No related products selected. You can continue with the manual alone.</p>}
    <h3>Tutorial scope</h3><small>Suggested topics · Demo analysis</small>
    <div className="guide-topics">{guideTopics.map((topic,i)=><label key={topic.name} className={'guide-topic '+(p.guideScopes?.includes(i)?'selected':'')}>
      <input type="checkbox" checked={!!p.guideScopes?.includes(i)} onChange={()=>change({guideScopes:p.guideScopes.includes(i)?p.guideScopes.filter(x=>x!==i):[...p.guideScopes,i].sort((a,b)=>a-b)})}/>
      <span><b>{topic.name}</b><small>Manual · Pages {topic.pages}{i===0?' · Recommended':''}</small></span>
    </label>)}</div>
  </>
  const guideSeconds=(p.guideSteps||[]).reduce((n,s)=>n+estimateGuideStep(s),0)
  const guideEstimate=guideSeconds<60?Math.ceil(guideSeconds/5)*5+' sec':Math.ceil(guideSeconds/30)/2+' min'
  const guideStepsView=<>
    <div className="row wrap"><h2>Review tutorial steps</h2></div>
    <p className="guide-estimate">{(p.guideSteps||[]).length} steps · Approximately {guideEstimate}</p>
    <small>Actual duration may vary after rendering.</small>
    <div className="product-blocks">{(p.guideSteps||[]).map((item,i)=><article className="product-block guide-step" key={item.id} draggable
      onDragStart={e=>e.dataTransfer.setData('text/guide-step',String(i))} onDragOver={e=>e.preventDefault()}
      onDrop={e=>{e.preventDefault();const from=e.dataTransfer.getData('text/guide-step');if(from!=='')moveGuideStep(Number(from),i)}}>
      <div className="row"><h3>Step {i+1}</h3><span className="spacer"/>
        <Btn aria-label={'Move step '+(i+1)+' up'} disabled={i===0} action={()=>moveGuideStep(i,i-1)}>↑</Btn>
        <Btn aria-label={'Move step '+(i+1)+' down'} disabled={i===p.guideSteps.length-1} action={()=>moveGuideStep(i,i+1)}>↓</Btn>
        <Btn icon={Trash2} aria-label={'Delete step '+(i+1)} action={()=>{setGuideTarget(i);show('Delete guide step')}}/>
      </div>
      <Field label="Step title" value={item.title} onChange={title=>updateGuideStep(item.id,{title})}/>
      <Field label="Instruction" value={item.instruction} area onChange={instruction=>updateGuideStep(item.id,{instruction})}/>
      {item.page&&<small className="guide-source-label">Manual · Page {item.page}</small>}
      <GuideGallery items={guideMediaList(item)} onUpload={files=>uploadGuideImages(files,item.id)} onRemove={index=>removeGuideImage(item,index)} onPreview={previewGuideImage}/>
      <Btn action={()=>{setGuideTarget(i);openPicker('Guide images')}}>Select from product</Btn>
    </article>)}</div>
    <Btn icon={Plus} action={()=>openGuideDraft()}>Add step</Btn>
  </>
  const guideVoice=<>
    <h2>Select voice</h2><div className="guide-topics">{voices.map(voice=><div className={'guide-topic row '+(p.voice===voice?'selected':'')} key={voice}>
      <button className="voice-select" onClick={()=>change({voice,speaker:'Voiceover'})} aria-pressed={p.voice===voice}><b>{voice}</b><small>{p.language}{voice==='Maya'?' · Recommended':''}</small></button>
      <Btn icon={Volume2} action={()=>speak(p.guideSteps[0]?.instruction||'',voices.indexOf(voice))}>Listen</Btn>
    </div>)}</div>
  </>
  function ask(review){
    const source=p.productUrl||p.prompt
    const id=/watch/i.test(source)?1:/server|hive/i.test(source)?2:p.idProduct
    const next={...p,idProduct:id,name:products[id],description:descriptions[id],price:project(id).price,inputBrief:p.prompt.trim(),chat:[]}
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
  function startHomeFlow(reviewFirst){
    setHomeReview(reviewFirst)
    if(reviewFirst){setStep(0);ask(true);return}
    reset({...p,tool:'AI Studio',scenes:[],chat:[],inputBrief:p.prompt.trim()},'Wizard')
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
    if((!text&&!chatPending.length)||!current)return
    const sent=chatPending.length?{role:'user',text,attachments:chatPending.map(({name,src,type})=>({name,src,type}))}:text
    change({chat:[...(p.chat||[]),sent,{role:'assistant',text:mockChatReply}]})
    message('');setChatPending([])
  }
  function addChatAttachments(event){
    const files=Array.from(event.target.files)
    event.target.value=''
    files.forEach(file=>{
      const reader=new FileReader()
      reader.onload=()=>setChatPending(old=>[...old,{id:uid(),name:file.name,type:file.type.startsWith('video/')?'video':file.type.startsWith('image/')?'image':'file',src:/^(image|video)\//.test(file.type)?reader.result:null}])
      reader.onerror=()=>notify('Unable to read attachment.')
      reader.readAsDataURL(file)
    })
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
    change({chat:[...(p.chat||[]),'Apply comments',{role:'assistant',text:mockChatReply}]})
  }
  const uploads=<><input ref={fileInput} hidden type="file" multiple accept="image/*,.pdf,.txt,.docx,.pptx,video/*" onChange={readFiles}/>
    <div className="row wrap">{p.files.map((f,i)=>f.name==='Removed'?null:<span className="chip" key={i}>{f.src?<img src={f.src}/>:<FileText size={15}/>}{f.name}<X size={14} onClick={()=>change({files:p.files.map((v,n)=>i===n?{...v,name:'Removed',src:null}:v),assets:p.assets.filter(n=>n!==i+3)})}/></span>)}</div></>
  const add=<Btn icon={Plus} action={()=>fileInput.current.click()}>Add files</Btn>
  const assets=<div className="assets">{allAssets.map(n=><button key={n} className={p.assets.includes(n)?'selected':''} onClick={()=>change({assets:p.assets.includes(n)?p.assets.filter(x=>x!==n):[...p.assets,n]})}><MediaThumb p={p} asset={n}/>{p.assets.includes(n)&&<Check/>}</button>)}</div>
  const projectList=<div className="video-grid">{projects.filter(x=>x.tool!=='Product Ads' && x.tool!=='Image Ads' && (x.title||x.name).toLowerCase().includes(query.toLowerCase())).map(x=>{
    const duration=x.scenes?.reduce((sum,s)=>sum+s.duration,0)||x.duration||0
    const status=x.status||(x.isDraft?'draft':'published')
    return <div className="video-tile" key={x.id}>
      <button className="video-card" onClick={()=>open(x)}>
        <span className="video-cover"><img src={image(x,x.scenes?.[0]?.asset??0)} alt=""/><span className="video-duration">{time(duration)}</span></span>
        <span className="video-info"><b>{x.title||x.name}</b><span className="video-meta"><span className={'video-status '+status}>{status}</span><small>Updated {new Date(x.updated||Date.now()).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</small></span></span>
      </button>
      <Btn icon={Trash2} aria-label={'Delete '+(x.title||x.name)} action={()=>{setRecord(x);show('Delete project?')}}/>
    </div>
  })}</div>
  const composer=<div className="composer">
    <textarea aria-label="Video prompt" placeholder="Describe your video or paste a product URL…" value={p.prompt} onChange={e=>change({prompt:e.target.value})}/>
    {uploads}
    <div className="row wrap">{add}<span className="spacer"/><Btn action={()=>startHomeFlow(true)}>Review script first</Btn><Btn primary icon={Play} action={()=>startHomeFlow(false)}>Generate video</Btn></div>
  </div>
  const header=<header><button className="brand" onClick={home}>{mark} Video Studio</button><span className="spacer"/><small>Interactive demo</small>{themeButton}<Btn icon={Folder} action={()=>{search('');navigate('Projects')}}>Projects</Btn><Btn icon={Package} action={()=>{setReturnPage(page);navigate('Products')}}>Products</Btn></header>
  const homepage=<main className="home"><div className="glow"/><h1>What would you like to create?</h1>{composer}
    <div className="shortcuts" aria-label="Creation tools">{tools.map((t,i)=>{const Icon=icons[i];return <button type="button" className="shortcut-card" key={t} onClick={()=>begin(t)}><span className="shortcut-icon"><Icon size={21}/></span><span className="shortcut-copy"><b>{t}</b><small>{t==='Ad Clone'?'Remake an ad from a URL':t==='Quote to Video'?'Create a solution video from a quote':t==='Guide to Video'?'Turn manuals into tutorial videos':'Create a video from a product link'}</small></span><ArrowRight className="shortcut-arrow" size={16}/></button>})}</div>
    <div className="row recent"><h2>Recent projects</h2><span className="spacer"/><Btn action={()=>navigate('Projects')}>View all <ArrowRight size={16}/></Btn></div>
    {projectList}
  </main>
  const speakers=p.tool==='Guide to Video'?<><h3>Voice</h3>{field('voice','Voice',voices)}<Btn icon={Volume2} action={()=>speak(current?.text||'')}>Listen</Btn></>:<><h3>Presentation</h3>{choice('speaker',['Voiceover','Avatar','None'])}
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
      <div className="row"><small>{p.tokens||0} tokens used (est.)</small><span className="spacer"/><Btn action={()=>show('Revise script')}>Revise script</Btn>
        {p.tool==='AI Studio'&&homeReview?<Btn primary action={()=>{setStep(0);navigate('Wizard')}}>Continue to settings</Btn>:
          <Btn primary action={()=>generate({...p,scenes:p.scenes.map(s=>({...s,duration:p.duration/p.scenes.length}))})}>Generate video</Btn>}</div>
    </section></main>

  const steps={
    'AI Studio':['Settings','Presenter'],
    'URL to Video':['URL','Product','Settings','Script','Presenter','Versions'],
    'Quote to Video':['Review','Settings','Script','Presenter','Versions'],
    'Guide to Video':['Review','Settings','Steps','Voice'],

  }[p.tool]||[]
  const stage=steps[step]
  const nextStep=()=>{
    if(p.tool==='AI Studio'&&stage==='Presenter'){
      if(homeReview&&p.scenes.length)return generate({...p,scenes:p.scenes.map(s=>({...s,duration:Number(p.duration)/p.scenes.length}))})
      return ask(false)
    }
    if(p.tool==='Guide to Video'){
      if(stage==='Voice')return generateGuide()
      if(stage==='Settings')prepareGuideSteps()
    }
    if(stage==='Versions')return p.tool==='Quote to Video'?generateQuote():generate({...p,scenes:variantScenes},selection)
    setStep(step+1);window.scrollTo(0,0)
  }
  const variantScenes=draft(p,custom?scriptText.split('\n').filter(Boolean):p.tool==='Quote to Video'?quoteSceneLines():scripts(p))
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
    change({inputBrief:value})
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
    <div className="row page-nav"><Btn icon={ArrowLeft} action={home} className="nav-back">Home</Btn><h2>URL to Video</h2></div>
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
  const productBlocks=p.productBlocks?.length?p.productBlocks:[{id:'current',name:p.name,price:p.price,description:p.description,images:p.assets.map(n=>image(p,n)).filter(Boolean)}]
  function updateProductBlock(index,patch){
    update(old=>{
      const current=old.productBlocks?.length?old.productBlocks:[{id:'current',name:old.name,price:old.price,description:old.description,images:old.assets.map(n=>image(old,n)).filter(Boolean)}]
      const blocks=current.map((block,i)=>i===index?{...block,...patch}:block)
      const first=blocks[0]
      let next={...old,productBlocks:blocks,name:first.name,price:first.price,description:first.description}
      if(patch.images){
        const start=old.productMediaStart??old.files.length
        const media=blocks.flatMap(block=>block.images.map(src=>({name:block.name,src})))
        next={...next,productMediaStart:start,files:[...old.files.slice(0,start),...media],assets:media.map((_,i)=>start+3+i)}
      }
      return next
    })
  }
  function uploadProductMedia(index,event){
    const files=Array.from(event.target.files)
    event.target.value=''
    Promise.all(files.map(file=>new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result)
      reader.onerror=reject
      reader.readAsDataURL(file)
    }))).then(images=>updateProductBlock(index,{images:[...productBlocks[index].images,...images]})).catch(()=>notify('Unable to read image.'))
  }
  const wizard=stage==='URL'?linkPage:<main className="wizard">
    <div className="row"><Btn icon={ArrowLeft} action={home}>Home</Btn><h2>{p.tool}</h2></div>
    <div className="steps">{steps.map((s,i)=><button key={s} disabled={i>step} className={step===i?'selected':''} onClick={()=>setStep(i)}>{i+1}. {s}</button>)}</div>
    <section>
      {stage==='Review'&&p.tool==='Guide to Video'&&guideReview}
      {stage==='Review'&&p.tool==='Quote to Video'&&<>
        <h2>Review quote products</h2>
        <div className="row guide-file-row"><FileText size={18}/><button type="button" className="guide-file-link" onClick={()=>show('Quote preview')}>{p.quoteSourceName}</button></div>
        <div className="row"><b>{p.quoteProducts.length} products found · 1 video</b><span className="spacer"/><Btn icon={Plus} action={()=>openPicker('Quote')}>Add products</Btn></div>
        {p.quoteProducts.length>1&&<p className="clone-hint">All selected products will be featured in one video.</p>}
        <div className="product-blocks">{p.quoteProducts.map((item,i)=><article className="product-block" key={item.id}>
          <div className="row"><h3>Product {i+1}</h3><span className={'quote-status '+(item.status==='Matched'?'matched':'')}>{item.status}</span><span className="spacer"/>
            <Btn icon={Trash2} aria-label={'Remove '+item.name} action={()=>change({quoteProducts:p.quoteProducts.filter(x=>x.id!==item.id)})}/></div>
          <div className="row wrap">
            <Field label="Product name" value={item.name} onChange={name=>editQuoteBlock(item.id,{name})}/>
            <Field label="SKU" value={item.sku} onChange={sku=>editQuoteBlock(item.id,{sku})}/>
            <Field label="Price" value={item.price} onChange={price=>editQuoteBlock(item.id,{price})}/>
            <Field label="Quantity" value={item.quantity} onChange={quantity=>editQuoteBlock(item.id,{quantity})}/>
          </div>
          <Field label="Description" area value={item.description} onChange={description=>editQuoteBlock(item.id,{description})}/>
          <div className="row wrap"><label className="media-upload">Add images<input type="file" accept="image/*" multiple onChange={e=>uploadQuoteImages(item.id,e)}/></label>
            <Btn action={()=>{setQuoteMatchId(item.id);openPicker('Quote match')}}>Match product</Btn>
            {!item.libraryId&&<Btn action={()=>saveQuoteProduct(item)}>Save to product library</Btn>}
          </div>
          <div className="block-media">{item.images.map((src,j)=><div key={j}><img src={src} alt={'Product '+(i+1)+' image '+(j+1)}/><Btn className="image-remove" icon={X} aria-label={'Remove image '+(j+1)} action={()=>editQuoteBlock(item.id,{images:item.images.filter((_,k)=>k!==j)})}/></div>)}</div>
        </article>)}</div>
        <Btn action={()=>setShowExcluded(!showExcluded)}>{showExcluded?'Hide':'Show'} excluded items</Btn>
        {showExcluded&&<p className="quote-excluded">Shipping · Tax · Discount</p>}
      </>}
      {stage==='Product'&&<>
        <h2>Product and media</h2>
        {p.tool==='URL to Video'?p.prompt&&<small className="source-url">{p.prompt} · Demo data</small>:
  <div className="row">{field('prompt','Product link or brief')}<Btn action={()=>run(['Reading product details','Collecting sample media'],()=>{pickProduct(/watch/i.test(p.prompt)?1:/server|hive/i.test(p.prompt)?2:0);notify('Demo product loaded')})}>Import demo</Btn><Btn action={()=>openPicker('Brief')}>Choose product</Btn></div>}
        {p.tool==='URL to Video'?<>
          <div className="product-blocks">{productBlocks.map((block,i)=><article className="product-block" key={block.id}>
            <h3>Product {i+1}</h3>
            <div className="row wrap"><Field label="Product name" value={block.name} onChange={name=>updateProductBlock(i,{name})}/><Field label="Price" value={block.price} onChange={price=>updateProductBlock(i,{price})}/></div>
            <Field label="Description" value={block.description} area onChange={description=>updateProductBlock(i,{description})}/>
            <div className="row"><h3>Media</h3><span className="spacer"/><label className="media-upload">Add images<input type="file" accept="image/*" multiple onChange={e=>uploadProductMedia(i,e)}/></label></div>
            <div className="block-media">{block.images.map((src,j)=><div key={j}><img src={src} alt={'Product '+(i+1)+' image '+(j+1)}/><Btn className="image-remove" icon={X} aria-label={'Remove product '+(i+1)+' image '+(j+1)} action={()=>updateProductBlock(i,{images:block.images.filter((_,k)=>k!==j)})}/></div>)}</div>
          </article>)}</div>
          <Btn action={()=>show('Brand')}>Brand kit</Btn>
        </>:<>
          <div className="row">{field('name','Product name')}{field('price','Price')}<Btn action={()=>show('Brand')}>Brand kit</Btn></div>
          {field('description','Description',null,true)}
          <div className="row"><h3>Media</h3><span className="spacer"/>{add}<Btn action={()=>change({assets:allAssets})}>Select all</Btn><Btn action={()=>change({assets:[]})}>Clear</Btn></div>
          {uploads}{assets}
        </>}
        <label className="row"><input type="checkbox" checked={p.promo} onChange={()=>change({promo:!p.promo})}/> Include price</label>
        {field('cta','Call to action')}
      </>}
      {stage==='Settings'&&<>
        <h2>Video settings</h2><h3>Aspect ratio</h3>{choice('ratio',formats)}
        {p.tool!=='Guide to Video'&&<><h3>Duration</h3>{choice('duration',[15,30,60])}</>}
        {field('language','Language',['English','French','Spanish'])}
        {field('brand','Brand kit',['PartnerFirst','Neutral'])}
        {field('audience','Target audience')}{choice('audience',p.tool==='Guide to Video'?['New users','Technical users','Channel partners']:['IT buyers','Online shoppers','Channel partners'])}
        {p.tool==='Quote to Video'&&<>
          <h3>Video goal</h3>{choice('quoteGoal',['Solution overview','Product highlights','Quote walkthrough'])}
          <label className="row"><input type="checkbox" checked={p.promo} onChange={()=>change({promo:!p.promo})}/> Include price</label>
          <label className="row"><input type="checkbox" checked={!!p.includeCustomer} onChange={()=>change({includeCustomer:!p.includeCustomer})}/> Include customer name</label>
          {p.includeCustomer&&field('quoteCustomer','Customer name')}
        </>}
      </>}
      {stage==='Steps'&&guideStepsView}
      {stage==='Voice'&&guideVoice}
      {stage==='Script'&&<>
        <h2>Choose your script</h2><Choices items={['AI scripts','My script']} value={custom?'My script':'AI scripts'} set={s=>setCustom(s==='My script')}/>
        {custom?<Field label="One scene per line" value={scriptText} area onChange={setText}/>:<>
          {field('tone','Tone',['Professional','Friendly','Concise'])}
          {(p.tool==='Quote to Video'?['Solution overview','Product highlights','Business benefits']:['Question','Before and after','Product demo','Lifestyle'].slice(0,p.extra?4:3)).map((title,i)=><button key={i} className={'script '+(p.script===i?'selected':'')} onClick={()=>change({script:i})}><b>{title}</b><span>{(p.tool==='Quote to Video'?quoteSceneLines({...p,script:i}):scripts({...p,script:i})).join(' ')}</span></button>)}
          {p.tool!=='Quote to Video'&&!p.extra&&<Btn icon={Plus} action={()=>change({extra:true})}>Generate more scripts</Btn>}
        </>}
      </>}
      {stage==='Presenter'&&<>{speakers}<Btn action={()=>change({speaker:'Avatar',voice:'Alex'})}>Smart match</Btn></>}
      {stage==='Versions'&&<>
        <h2>Compare video styles</h2><div className="cards">{styles.map((title,i)=><article key={i} className={selection.includes(i)?'selected':''}>
          <button className="preview" onClick={()=>{if(p.tool==='Quote to Video')choose([i]);change({style:i});show('Quick preview')}}>{variant(i)}<Play fill="white"/></button>
          <label className="row"><input type={p.tool==='Quote to Video'?'radio':'checkbox'} name="video-style" checked={selection.includes(i)} onChange={()=>{if(p.tool==='Quote to Video'){choose([i]);change({style:i})}else choose(selection.includes(i)?selection.filter(x=>x!==i):[...selection,i])}}/>{title}</label>
          <Btn action={()=>{if(p.tool==='Quote to Video')choose([i]);change({style:i});show('Quick preview')}}>Preview</Btn></article>)}</div>
      </>}
      <div className="row footer"><Btn icon={ArrowLeft} action={()=>step?setStep(step-1):p.tool==='Guide to Video'?show('Start over guide?'):p.tool==='Quote to Video'?navigate('Quote'):home()}>{stage==='Review'&&p.tool==='Guide to Video'?'Start over':'Back'}</Btn><span className="spacer"/>
        {step===steps.length-1&&<small>Est. {sceneTokens(variantScenes)*selection.length} tokens</small>}
        <Btn primary icon={ArrowRight} disabled={stage==='Review'&&(p.tool==='Guide to Video'?!p.guideScopes?.length:!p.quoteProducts?.length)||stage==='Steps'&&!p.guideSteps?.length||stage==='Product'&&(!p.name.trim()||!p.assets.length)||stage==='Script'&&custom&&!scriptText.trim()||stage==='Versions'&&!selection.length} action={()=>{
          nextStep()
        }}>{step<steps.length-1?'Next':p.tool==='Quote to Video'?'Generate video':stage==='Versions'?'Generate ('+selection.length+')':'Generate video'}</Btn>
      </div>
    </section>
  </main>
  function assetPicker(value,selectAsset){
    return <div className="assets">{allAssets.map(n=><button key={n} className={value===n?'selected':''} onClick={()=>selectAsset(n)}><MediaThumb p={p} asset={n}/></button>)}</div>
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
        <div className="screen" ref={modal==='Export complete'?null:screen}><Shot key={index} p={p} s={current} play={playing} offset={Math.max(0,position-start(index))}/></div>
        {controls}
        <div className="row"><Btn action={()=>show('Edit scene')}>Edit scene</Btn><Btn icon={MessageSquare} action={()=>show('Add comment')}>Comment</Btn><span className="spacer"/><Btn icon={ArrowLeft} disabled={!index} action={()=>reorder(index-1)}/><Btn icon={ArrowRight} disabled={index===p.scenes.length-1} action={()=>reorder(index+1)}/></div>
        <div className="timeline" ref={track}>{p.scenes.map((s,i)=><button key={i} style={{flexBasis:0,flexGrow:s.duration}} aria-pressed={index===i} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',String(i))} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const from=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(from)&&from>=0&&from<p.scenes.length)reorder(i,from)}} className={i===index?'selected':''} onClick={()=>jump(i)}><MediaThumb p={p} asset={s.asset}/><small>{i+1} · {time(s.duration)}</small></button>)}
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
          {(initialVideoInput(p)||p.initialAttachments?.length>0)&&<div className="bubble"><span>{initialVideoInput(p)}</span><ChatAttachments items={p.initialAttachments||[]}/></div>}
          {(p.chat||[]).filter((t,i)=>!(i===0&&typeof t==='string'&&t===initialVideoInput(p))).map((t,i)=>typeof t==='string'?<div className="bubble" key={i}>{t}</div>:
            t.role==='user'?<div className="bubble" key={i}><span>{t.text}</span><ChatAttachments items={t.attachments||[]}/></div>:
              <div className="assistant-message" key={i}><b><Sparkles size={15}/> AI assistant</b>{t.text}</div>)}
          {p.notes.map((n,i)=><button key={i} onClick={()=>jump(n.index)}>{time(n.time)} · {n.text}</button>)}
          {p.notes.length>0&&<Btn action={applyComments}>Apply comments</Btn>}
        </div>
        <form className="chat-input" onSubmit={event=>{event.preventDefault();sendEdit()}}>
          <ChatAttachments items={chatPending} onRemove={index=>setChatPending(old=>old.filter((_,i)=>i!==index))}/>
          <textarea aria-label="Describe your edit" placeholder="Describe your edit…" value={msg} onChange={e=>message(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();sendEdit()}}}/>
          <input ref={chatFileInput} hidden type="file" multiple accept="image/*,video/*,.pdf,.txt,.docx,.pptx" onChange={addChatAttachments}/>
          <div className="row"><Btn icon={Plus} action={()=>chatFileInput.current.click()}>Add files</Btn><span className="spacer"/><button type="submit" className="primary" disabled={!current||(!msg.trim()&&!chatPending.length)}><Send size={17}/>Send</button></div>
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
      if(p.files[s.asset-3]?.type==='video'){
        const video=document.createElement('video')
        video.muted=true;video.playsInline=true;video.loop=true
        video.src=image(p,s.asset)
        await new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=reject})
        await video.play()
        return video
      }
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
      frames.filter(frame=>frame instanceof HTMLVideoElement).forEach(video=>video.pause())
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
      const width=img.videoWidth||img.width,height=img.videoHeight||img.height
      const scale=Math.max(w/width,h/height)*(1+.12*(elapsed%1.5)/1.5)
      ctx.drawImage(img,(w-width*scale)/2,(h-height*scale)/2,width*scale,height*scale)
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
  function dismissDialog(){
    if(modal==='Guide media preview'&&guidePreviewReturn){show(guidePreviewReturn);setGuidePreviewReturn('')}
    else if(modal==='Create product'&&pickerOrigin){parseVersion.current++;setParsing(false);show('Choose a product')}
    else close()
  }
  const dialog=<div className="shade" onClick={e=>{if(e.target===e.currentTarget)dismissDialog()}}>
    <section className={modal==='Choose a product'?'dialog picker-dialog':'dialog'} role="dialog" aria-modal="true"><div className="row"><h2>{modal}</h2><span className="spacer"/><Btn icon={X} aria-label="Close" action={dismissDialog}/></div>
      {modal==='Edit scene'&&current&&<><Field label="Title" value={current.title} onChange={title=>sceneChange({title})}/>
        {p.tool==='Guide to Video'&&current.sourcePage&&<small className="guide-source-label">Manual · Page {current.sourcePage}</small>}
        <Field label="Camera motion" value={current.move} options={effects} onChange={move=>sceneChange({move})}/>
        <h3>Replace media</h3>{assetPicker(current.asset,asset=>sceneChange({asset}))}{add}{uploads}
        <Field label="Scene length (seconds)" value={current.duration} options={[...new Set([current.duration,3,5,10,15,20])]} onChange={v=>sceneChange({duration:+v})}/>
        {field('subtitle','Caption style',['Classic','Bold','Highlight'])}
        <label className="row"><input type="checkbox" checked={p.caption} onChange={()=>change({caption:!p.caption})}/>Show captions</label>
        {field('music','Music (demo)',['Off','Ambient','Upbeat'])}{speakers}
        <Btn primary action={close}>Done</Btn>
      </>}
      {modal==='Choose a product'&&picker}
      {modal==='Guide manual preview'&&<>
        {guideFile?.src?<iframe className="quote-preview-pdf" title="Guide manual" src={guideFile.src+'#page='+guideMediaPage}/>:
          guideFile?.sample?<div className="quote-sample"><h3>{guideFile.name}</h3><p>Manual · Page {guideMediaPage}</p><img className="quote-preview-image" src={photos[(guideMediaPage-1)%3]} alt="Sample manual illustration"/></div>:
          <p>Manual preview is available during the current guide session.</p>}
        <div className="row footer"><span className="spacer"/><Btn action={close}>Done</Btn></div>
      </>}
      {modal==='Add guide step'&&guideDraft&&<>
        <Field label="Step title" value={guideDraft.title} onChange={title=>setGuideDraft({...guideDraft,title})}/>
        <Field label="Instruction" area value={guideDraft.instruction} onChange={instruction=>setGuideDraft({...guideDraft,instruction})}/>
        <h3>Images · Optional</h3>
        <GuideGallery items={guideMediaList(guideDraft)} onUpload={files=>uploadGuideImages(files)} onRemove={index=>removeGuideImage(guideDraft,index,true)} onPreview={previewGuideImage}/>
        <div className="row footer"><span className="spacer"/><Btn action={close}>Cancel</Btn><Btn primary disabled={!guideDraft.title.trim()||!guideDraft.instruction.trim()} action={applyGuideDraft}>{guideTarget===null?'Add step':'Apply changes'}</Btn></div>
      </>}
      {modal==='Guide media preview'&&guidePreviewMedia&&<>
        {guidePreviewMedia.type==='video'?<video className="guide-preview-large" src={guidePreviewMedia.src} controls/>:<img className="guide-preview-large" src={guidePreviewMedia.src} alt={guidePreviewMedia.label||'Step image'}/>}
        <div className="row footer"><span className="spacer"/><Btn action={dismissDialog}>Done</Btn></div>
      </>}
      {modal==='Delete guide step'&&<>
        <p>Removing this step may affect later instructions.</p>
        <div className="row footer"><Btn action={close}>Cancel</Btn><Btn primary action={()=>{change({guideSteps:p.guideSteps.filter((_,i)=>i!==guideTarget)});close()}}>Delete</Btn></div>
      </>}
      {modal==='Confirm step order'&&<>
        <p>Changing the order may affect step dependencies. Please review the updated sequence.</p>
        <div className="row footer"><Btn action={close}>Cancel</Btn><Btn primary action={()=>{change({guideSteps:guideOrder});close()}}>Confirm order</Btn></div>
      </>}
      {modal==='Start over guide?'&&<>
        <p>Start over with a new manual? Current analysis and step edits will be cleared.</p>
        <div className="row footer"><Btn action={close}>Cancel</Btn><Btn primary action={startGuideOver}>Start over</Btn></div>
      </>}
      {modal==='Quote preview'&&<>
        {quoteSource?.type?.startsWith('image/')?<img className="quote-preview-image" src={quoteSource.src} alt="Quote"/>:
          quoteSource?.type==='application/pdf'?<iframe className="quote-preview-pdf" src={quoteSource.src} title="Quote PDF"/>:
          quoteSource?.type==='sample'?<div className="quote-sample"><h3>Sales quote</h3><p>StudioView 27 · Pulse Watch · USB-C docking station</p><small>Shipping · Tax · Discount</small></div>:
          <><p>{p.quoteSourceName||quoteUrl}</p>{(p.quoteUrl||quoteUrl)&&<a href={p.quoteUrl||quoteUrl} target="_blank" rel="noreferrer">Open quote link</a>}</>}
        <div className="row footer"><span className="spacer"/><Btn action={close}>Done</Btn></div>
      </>}
      {['Create product','Product details'].includes(modal)&&productForm}
      {modal==='Delete project?'&&<>
        <p>Delete {record.title||record.name}? This cannot be undone.</p>
        <div className="row footer"><Btn action={close}>Cancel</Btn><Btn primary action={()=>{
          const list=projects.filter(item=>item.id!==record.id)
          try{localStorage.setItem('studio-v1',JSON.stringify(list));store(list);close();notify('Project deleted')}catch{notify('Unable to delete project.')}
        }}>Delete</Btn></div>
      </>}
      {modal==='Delete product?'&&<>
        <p>Remove {record.name}? This cannot be undone.</p>
        <div className="row footer"><Btn action={()=>page==='Products'?close():show('Product details')}>Cancel</Btn><Btn primary action={()=>{if(updateCatalog(catalog.filter(item=>item.id!==record.id))){close();notify('Item deleted')}}}>Delete</Btn></div>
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
        <div className="row wrap"><Btn action={close}>Back to editor</Btn><Btn primary action={publishProject}>Publish</Btn><Btn primary icon={Download} action={()=>downloadPreview().catch(()=>notify('WebM unavailable in this browser'))}>Download preview (WebM)</Btn><Btn icon={Download} action={()=>{const a=document.createElement('a');a.download='Storyboard.txt';a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(p.scenes.map((s,i)=>time(start(i))+' '+s.title+'\n'+s.text).join('\n\n'));a.click()}}>Download storyboard</Btn></div>
      </>}
    </section>
  </div>
  return <>{page!=='Editor'&&header}
    {page==='Products'?productPage:page==='Home'?homepage:page==='Clone'?clonePage:page==='Quote'?quoteInput:page==='Guide'?guideInput:page==='Projects'?library:page==='Script review'?review:page==='Wizard'?wizard:editor}
    {modal&&dialog}
    {busy&&<div className="shade"><section className="progress">{mark}<h2>{busy.labels[busy.i]}</h2>
      <progress value={busy.i+1} max={busy.labels.length}/><small>{Math.round((busy.i+1)/busy.labels.length*100)}%</small>
      {busy.labels.length===5&&<ol className="generation-steps">{busy.labels.map((label,i)=><li key={label} className={i<=busy.i?'active':''}>{i<busy.i?'✓':i===busy.i?'●':'○'} {label}</li>)}</ol>}
      <Btn action={stop}>Stop</Btn></section></div>}
    {notice&&<div className="toast">{notice}</div>}
  </>
}
createRoot(document.getElementById('root')).render(<App/>)





