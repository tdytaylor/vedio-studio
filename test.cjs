const {chromium}=require('playwright-core')
const {pathToFileURL}=require('url')
;(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:["--disable-gpu","--disable-crash-reporter"]})
const page=await browser.newPage({viewport:{width:1440,height:900}})
page.on('pageerror',e=>console.log(e.message))
page.setDefaultTimeout(5000)
const click=async name=>page.getByRole('button',{name,exact:true}).first().click()
await page.goto(require('fs').readFileSync('preview-url.txt','utf8'))
await page.screenshot({path:'home.png'})
for(const [entry,...actions] of [
['Review script first','Continue to settings','Next','Generate video','Save'],
['Generate video','Next','Generate video','Edit scene','Done'],
['URL to Video','Choose from product','Pulse Watch','Use selected products','Back','Try a sample','Analyze URL','Next','Next','Next','Smart match','Next','Preview','Play preview','Open editor'],
['Ad Clone','Use sample','Choose from product','Pulse Watch','Confirm selection','Next','Next','Generate video','Save'],
]){
try{
await click(entry)
for(const action of actions){
if(action==='close')await page.locator('.dialog button').first().click()
else if(action==="Use sample"){for(const btn of await page.getByRole("button",{name:action}).all())await btn.click()}else await click(action)
}
await click('Export')
await click('Render video')
if(entry==='Review script first'){
const download=page.waitForEvent('download',{timeout:12000})
await click('Download preview (WebM)')
console.log('Video', (await download).suggestedFilename())
}
await click('Download storyboard')
await click('Back to editor')
if(entry==='Generate video')await page.screenshot({path:'editor.png'})
await click('Home')
console.log('OK',entry)
}catch(e){console.log(entry,e.message.slice(0,380),await page.locator('body').innerText());await page.reload()}
}
await browser.close()
})().catch(console.error)




