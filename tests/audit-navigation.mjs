import { createServer } from 'vite'
import { spawn } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { setTimeout as pause } from 'node:timers/promises'
import { isDeepStrictEqual as equal } from 'node:util'

const dir='reports/2.9/'
mkdirSync(dir,{recursive:true})
const profile=mkdtempSync(join(tmpdir(),'creditplanet-qa-'))
const server=await createServer({cacheDir:'node_modules/.vite-isolation',server:{host:'127.0.0.1',hmr:false,port:5195},
  plugins:[{name:'qa-users',enforce:'pre',transform(code,id){
    if(id.endsWith('/users.mock.ts'))return code.replace('mockUsers[0]!', '(mockUsers[Number(location.search.slice(1))-1] ?? mockUsers[0]!)')
  }}]})
const rows=[],logs=[]
let chrome,ws,call
const users=[
  {name:'Sebastián Pérez',summary:['4,849.80','780.20','3,330.00','2,549.80'],usd:'705.01',count:24,
    accounts:[['BCP Personal','S/ 3,045.10'],['Interbank Ahorros','S/ 1,004.70'],['BCP Dólares','USD 705.01'],['BBVA Sueldo','S/ 800.00']],
    recent:['Compra en supermercado','Transferencia externa por curso virtual','Transferencia externa por venta de audifonos','Compra de entradas al cine','Transferencia de Interbank a mi cuenta BCP'],
    budgets:['Personal 150.00','Vivienda 0.00','Transporte 18.50','Comida 135.90']},
  {name:'Andrea García',summary:['3,594.50','1,205.50','3,450.00','2,244.50'],usd:'590.01',count:12,
    accounts:[['BCP Personal','S/ 3,594.50'],['Interbank Dólares','USD 590.01']],
    recent:['Pago de transporte','Transferencia recibida por asesoria','Deposito de efectivo propio','Retiro de efectivo','Compra en supermercado'],
    budgets:['Comida 180.50','Vivienda 950.00','Entretenimiento 0.00']},
  {name:'Daniel Torres',summary:Array(4).fill('0.00'),accounts:[],recent:[],budgets:[],count:0}
]
function snapshot(){
  const main=document.querySelector('main'),header=document.querySelector('header')
  const visible=x=>x.getClientRects().length>0
  const norm=s=>s.replace(/\s+/g,' ').trim()
  const list=s=>[...main.querySelectorAll(s)].filter(visible)
  const text=norm(main.innerText)
  const table=list('table').length
  const recent=list('h3').find(x=>x.innerText.includes('Últimos movimientos'))?.closest('section')
  const accountRows=list('button[aria-label^="Acciones de"]').map(x=>{
    const parent=x.closest('tr')||x.parentElement.parentElement.parentElement
    return [x.getAttribute('aria-label').slice(12),norm(parent.innerText).match(/(?:S\/|USD) [\d,.]+/)?.[0]]
  })
  const money=list('p,td,span').filter(x=>/^(?:[+−]?S\/|USD)\s*[0-9]/.test(norm(x.innerText))&&!x.children.length)
  return {url:location.pathname,name:header.querySelector('span.font-medium')?.textContent.trim(),visibleName:norm(header.innerText),
    text,sectors:list('.recharts-pie-sector').length,summary:list('ul li article p:nth-child(2)').map(x=>norm(x.innerText)),
    recent:recent?[...recent.querySelectorAll('p.font-medium')].map(x=>norm(x.innerText)):[],
    budgets:list('[role=progressbar]').map(x=>x.getAttribute('aria-label').replace('Presupuesto de ','')+' '+norm(x.parentElement.innerText).match(/S\/ ([\d,.]+)/)?.[1]),
    table,accountRows,overflow:[document.documentElement.scrollWidth-innerWidth,main.scrollWidth-main.clientWidth],
    clipped:money.filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.innerText),
    nav:getComputedStyle(document.querySelector('nav')).overflowX,vertical:getComputedStyle(main).overflowY,
    viewport:[innerWidth,innerHeight],scroll:[main.clientHeight,main.scrollHeight]}
}
try{
 await server.listen()
 chrome=spawn(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
 ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{windowsHide:true})
 const port=await new Promise((resolve,reject)=>{
   chrome.once('error',reject)
   chrome.stderr.on('data',d=>{const m=String(d).match(/DevTools listening on ws:\/\/127.0.0.1:(\d+)/);if(m)resolve(m[1])})
 })
 const page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(p=>p.type==='page')
 ws=new WebSocket(page.webSocketDebuggerUrl)
 await once(ws,'open')
 let seq=0
 const waiting=new Map()
 ws.onmessage=({data})=>{
   const m=JSON.parse(data)
   if(m.id){const {resolve,reject}=waiting.get(m.id);waiting.delete(m.id);if(m.error)reject(Error(m.error.message));else resolve(m.result)}
   if(m.method==='Runtime.exceptionThrown')logs.push(['error',m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text])
   if(m.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(m.params.type))logs.push([m.params.type,m.params.args.map(a=>a.value||a.description).join(' ')])
   if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')logs.push(['error',m.params.entry.text])
 }
 call=(method,params={})=>new Promise((resolve,reject)=>{waiting.set(++seq,{resolve,reject});ws.send(JSON.stringify({id:seq,method,params}))})
 const evaluate=async expression=>{
   const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description)
   return r.result.value
 }
 for(const domain of ['Runtime','Page','Log'])await call(domain+'.enable')
 await call('Emulation.setTimezoneOverride',{timezoneId:'America/Lima'})
 await call('Page.addScriptToEvaluateOnNewDocument',{source:`const OriginalDate=Date;window.Date=class extends OriginalDate{constructor(...a){super(...(a.length?a:[Date.parse('2026-12-15T17:00:00Z')]))}static now(){return OriginalDate.parse('2026-12-15T17:00:00Z')}}`})
 const wait=async expr=>{
   for(let i=0;i<200;i++){if(await evaluate(expr))return;await pause(100)}
   throw Error('Timeout '+expr+JSON.stringify(logs.slice(-3)))
 }

 const fs=await import('node:fs'),ts=(await import('typescript')).default
 const {execFileSync}=await import('node:child_process')
 const {resolve,relative}=await import('node:path')
 const rel=p=>relative(process.cwd(),p).replaceAll('\\','/')
 const git=execFileSync('git',['ls-files','src'],{encoding:'utf8'}).trim().split(/\r?\n/)
 const files=fs.readdirSync('src',{recursive:true}).map(x=>'src/'+x.replaceAll('\\','/'))
 const config=ts.readConfigFile('tsconfig.app.json',ts.sys.readFile)
 const opts=ts.parseJsonConfigFileContent(config.config,ts.sys,process.cwd()).options
 const imports=[]
 for(const file of files.filter(f=>/\.tsx?$/.test(f))){
   const source=fs.readFileSync(file,'utf8')
   for(const m of ts.preProcessFile(source,true,true).importedFiles){
     if(/^(?:@\/|@icons|@pages|\.)/.test(m.fileName))imports.push({file,line:source.slice(0,m.pos).split('\n').length,name:m.fileName})
   }
 }
 for(const name of ['@/routes/paths','@icons','@icons/Bank','@pages/auth/LoginPage'])imports.push({file:'src/App.tsx',probe:true,name})
 for(const x of imports){
   const from=resolve(x.file)
   const t=ts.resolveModuleName(x.name,from,opts,ts.sys).resolvedModule?.resolvedFileName
   const v=(await server.environments.client.pluginContainer.resolveId(x.name,from))?.id
   x.ts=t&&rel(t);x.vite=v&&rel(v)
   if(x.name.endsWith('.css'))x.ts=rel(resolve(from,'..',x.name))
   x.disk=files.includes(x.ts);x.index=git.includes(x.ts)
   x.gitName=git.find(p=>p.toLowerCase()===x.ts?.toLowerCase())
   x.old=/^@\/(assets\/icons(?:\/|$)|pages\/)/.test(x.name)
 }
 const save=(key,v)=>writeFileSync(dir+key+'.json',JSON.stringify(v,null,2))
 save('imports',imports)
 console.log('imports',imports.length,imports.filter(x=>!x.disk||x.ts!==x.vite||x.old).slice(0,4),imports.filter(x=>!x.index).length)
 const shot=async id=>writeFileSync(dir+'screenshots/nav-'+id+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
 const visit=async path=>{
   await call('Page.navigate',{url:server.resolvedUrls.local[0]+path.slice(1)})
   await wait("location.pathname==="+JSON.stringify(path)+"&&document.readyState==='complete'&&!!document.querySelector('#root h1,#root h2')")
   await evaluate('document.fonts.ready.then(()=>true)');await pause(230)
 }
 const click=async(selector,text='')=>{
   const p=await evaluate('('+function(sel,text){
     const el=[...document.querySelectorAll(sel)].find(e=>e.getBoundingClientRect().width&&(!text||e.innerText.trim()===text))
     if(!el)return null
     el.scrollIntoView({block:'center',inline:'center',behavior:'instant'})
     const r=el.getClientRects()[0]
     return {x:r.left+r.width/2,y:r.top+r.height/2}
   }.toString()+')('+JSON.stringify(selector)+','+JSON.stringify(text)+')')
   if(!p)return false
   for(const type of ['mouseMoved','mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1})
   await pause(400)
   return true
 }
 const state=()=>evaluate('('+function(){
   const nav=[...document.querySelectorAll('nav a')]
   const rendered=e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&e.querySelector('path,circle,rect,polygon,polyline,line')
   return {path:location.pathname+location.hash,title:document.querySelector('main h2,h1')?.innerText,active:nav.filter(a=>a.matches('[aria-current=page]')).map(a=>a.pathname),layout:!!document.querySelector('header')&&!!document.querySelector('main')&&nav.length===7,icons:nav.filter(a=>a.querySelector('svg')&&rendered(a.querySelector('svg'))).length,svg:[...document.querySelectorAll('svg')].filter(rendered).length,text:document.body.innerText.slice(0,105)}
 }.toString()+')()')
 const paths=['/','/login','/registro','/dashboard',...['cuentas','movimientos','presupuestos','reportes','categorias','ajustes'].map(x=>'/dashboard/'+x)]
 const titles=['Organiza','Bienvenido','Crea tu cuenta','Resumen','Cuentas','Movimientos','Presupuesto','Reportes','Categorias','Ajustes']
 if(process.env.RECHECK){
 const retry=[]
 for(const [width,height] of [[390,844],[1366,768]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
   await visit('/login')
   const p=await evaluate('('+function(){
     const a=document.querySelector('a[href="/forgot-password"]')
     a.scrollIntoView({block:'center',behavior:'instant'})
     const r=a.getClientRects()[0],x=r.x+r.width/2,y=r.y+r.height/2
     return {x,y,hit:a.contains(document.elementFromPoint(x,y))}
   }.toString()+')()')
   await shot('link-'+width)
   for(const type of ['mouseMoved','mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x:p.x,y:p.y,button:'left',clickCount:1})
   await pause(900)
   const s=await state()
   retry.push({id:'forgot-'+width,input:p,expected:'Conservar pantalla útil',actual:s,status:p.hit&&s.path==='/login'&&s.title?'PASS':'FAIL',picture:'forgot-'+width+'.png'})
   await shot('forgot-'+width)
   await visit('/')
   if(width<768)await click('nav button')
   await evaluate('window.qaDocument=true')
   const pressed=await click('nav a[href="/"]')
   const home=await evaluate("location.pathname==='/'&&!!window.qaDocument&&!!document.querySelector('h1')")
   retry.push({id:'home-'+width,input:'Inicio',expected:'Inicio sin recarga',actual:{pressed,home},status:pressed&&home?'PASS':'FAIL'})
 }
 save('retry',retry);save('retry-log',logs)
 console.log(retry)

 }else{
 for(const [width,height] of [[1366,768],[390,844]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
   const add=async(key,input,expected,actual,ok,picture=false)=>{
     const id=key+'-'+width
     if(picture||!ok)await shot(id)
     rows.push({id,input,expected,actual,status:ok?'PASS':'FAIL',picture:picture||!ok?id+'.png':null})
     save('navigation',rows)
     if(!ok)console.log(id,JSON.stringify(actual).slice(0,180))
   }
   const check=async(key,input,i,pic=false)=>{
      const s=await state()
      await add(key,input,[paths[i],titles[i],i>=3?'layout + 7 SVG + active':'SVG'],s,s.path===paths[i]&&s.title?.startsWith(titles[i])&&s.svg>0&&(i<3||s.layout&&s.icons===7&&equal(s.active,[paths[i]])),pic)
   }
   for(const [i,path] of paths.entries()){await visit(path);await check('GET'+i,path,i,true)}
   await visit('/dashboard')
   for(const i of [4,5,6,7,8,9,3]){
     const sel='nav a[href="'+paths[i]+'"]'
     await click(sel);await check('NAV'+i,sel,i)
   }
   for(const [key,from,i] of [['budget',3,6],['recent',3,5],['list',4,5],['logo',3,0],['login',0,1],['hero',0,2],['cta',0,2],...(width>768?[['register',0,2]]:[])]){
     await visit(paths[from])
     const scope={logo:'header',hero:'header',login:'nav',register:'nav'}[key]||'main'
     const sel=scope+' a[href="'+paths[i]+'"]'
     await click(sel);await check(key,sel,i)
   }
   for(const [i,to] of [[1,2],[2,1]]){
     await visit(paths[i])
     const tabs=async()=>await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
     const prior=(await tabs()).map(t=>t.id)
     await click('form a[href="'+paths[to]+'"]');await pause(500)
     const tab=(await tabs()).find(t=>t.type==='page'&&!prior.includes(t.id))
     await add('tab'+i,paths[i],paths[to],tab?.url||null,tab?.url===server.resolvedUrls.local[0]+paths[to].slice(1))
     if(tab)await call('Target.closeTarget',{targetId:tab.id})
     await evaluate('('+function(){
       for(const e of document.querySelectorAll('form input, form select')){
         if(e.type==='checkbox')continue
         const value=e.type==='date'?'1999-03-05':e.type==='email'?'test@example.com':e.tagName==='SELECT'?e.options[1].value:e.type==='password'?'Test-only-2026!':'Persona Prueba'
         Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value').set.call(e,value)
         e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))
       }
     }.toString()+')()')
     await click('form button[type=submit]');await check('submit'+i,paths[i],3)
   }
   for(const scope of ['nav','main']){
     await visit('/')
     if(width<768&&scope==='nav')await click('nav button')
     const sel=scope+' a[href="#functions"]'
     await click(sel);await pause(1150)
     const s=await evaluate("({hash:location.hash,y:document.querySelector('#functions').getBoundingClientRect().top})")
     await add('anchor-'+scope,sel,'#functions visible',s,s.hash==='#functions'&&s.y>=-2&&s.y<height,true)
   }
   for(const label of ['Precios','Acerca de','Contacto']){
     await visit('/')
     if(width<768)await click('nav button')
     await evaluate('window.qaDocument=true')
     await click('nav a',label);await pause(650)
     const s=await evaluate('({same:!!window.qaDocument,path:location.pathname})')
     await add('pending-'+label.replace(' ',''),label,'Sin cambio de documento ni ruta',s,s.same&&s.path==='/')
   }
   await visit('/login');await click('a[href="/forgot-password"]')
   const forgot=await state()
   await add('forgot','/login','Conservar pantalla útil',forgot,forgot.path==='/login'&&!!forgot.title)
   await visit('/dashboard/cuentas');await click('main button','Agregar cuenta')
   const account=await state()
   await add('add','Agregar cuenta','Mantener cuentas',account,account.path===paths[4])
 }
 const debt=[]
 for(const [width,height] of [[320,568],[390,844],[430,932]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
   await visit('/')
   const data=await evaluate('('+function(){
     const rect=e=>e.getBoundingClientRect()
     const a=[...document.querySelectorAll('nav a[href="/login"]')].find(e=>rect(e).width)
     const r=rect(a)
     return {hit:a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,compressed:[...document.querySelectorAll('svg[class*="size-"]')].filter(e=>rect(e).width&&Math.abs(rect(e).width-rect(e).height)>1).map(e=>[rect(e).width,rect(e).height])}
   }.toString()+')()')
   debt.push({width,...data})
   await shot('L1-'+width)
   await evaluate("document.querySelector('footer').scrollIntoView({behavior:'instant'});true")
   await shot('L2-'+width)
   if(width===320){await visit('/login');await shot('F1-320')}
   if(width<430){await visit('/registro');await evaluate("document.querySelector('select').scrollIntoView({behavior:'instant'});true");await shot('F2-'+width)}
 }
 save('debt',debt);save('logs',logs)
 console.log(rows.length,debt)

}}finally{
 if(ws?.readyState===1&&call)await call('Browser.close').catch(()=>{})
 if(chrome&&chrome.exitCode===null)await Promise.race([once(chrome,'exit'),pause(3000)])
 await server.close()
 if(chrome?.exitCode!==null&&profile.startsWith(join(tmpdir(),'creditplanet-qa-')))rmSync(profile,{recursive:true,force:true,maxRetries:3})
}




