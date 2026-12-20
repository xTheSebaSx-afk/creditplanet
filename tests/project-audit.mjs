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
        if(id.endsWith('/bank-accounts.mock.ts'))return code+"\nif(location.search==='?4'){mockBankAccounts[0].name='ReservaInternacionalSinEspaciosParaEmergenciasFamiliares';mockBankAccounts[0].initialBalance=9876541165.88;mockBankAccounts[2].initialBalance=8765431704.86;mockBankAccounts[3].initialBalance=0}"
    if(id.endsWith('/transactions.mock.ts'))return code+"\nif(location.search==='?4'){mockTransactions.push({id:501,accountId:1,type:'expense',description:'CompraInternacionalDeInsumosParaEmergenciasFamiliaresSinEspacios',amount:8754321098.87,category:'Comida',date:'2026-12-15T15:00:00Z'})}"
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
 const shot=async id=>writeFileSync(dir+id+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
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
 

 const stage=process.argv[2]||'before'
 const size=async(width,height,scale=1)=>call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:scale,mobile:false})
 const scan=function(){
 const root=document.documentElement,main=document.querySelector('main'),r=e=>e.getBoundingClientRect(),cs=e=>getComputedStyle(e)
 const list=s=>[...document.querySelectorAll(s)].filter(e=>r(e).width&&r(e).height)
 const label=e=>[e.tagName,e.getAttribute('class')?.trim().replace(/\s+/g,' ').slice(0,100),e.innerText?.slice(0,60)]
 const all=list('#root *:not(svg *)').filter(e=>!e.closest('.recharts-wrapper'))
 const issues=[]
 if(root.scrollWidth>root.clientWidth+1)issues.push(['page',root.scrollWidth-root.clientWidth])
 if(main&&main.scrollWidth>main.clientWidth+1)issues.push(['main',main.scrollWidth-main.clientWidth])
 const currency=/[0-9]|USD|S\//
 const ellipsis=[],over=[],small=[]
 for(const e of all){
   if(e.matches('svg[class*="size-"]')&&Math.abs(r(e).width-r(e).height)>1)issues.push(['svg',label(e),r(e).width,r(e).height])
   if(e.matches('img')&&r(e).width>e.parentElement.clientWidth+1)issues.push(['image',label(e)])
   if(e.children.length===0&&e.innerText?.trim()&&e.clientWidth&&e.scrollWidth>e.clientWidth+2){
     if(cs(e).textOverflow==='ellipsis')ellipsis.push(label(e))
     else issues.push(['clip',label(e),e.scrollWidth-e.clientWidth])
   }
   if(e.clientWidth&&e.scrollWidth>e.clientWidth+3&&!e.closest('table')&&cs(e).overflowX==='visible'&&e.children.length)over.push([label(e),e.scrollWidth-e.clientWidth])
   if(['flex','grid'].includes(cs(e).display)){
     const children=[...e.children].filter(x=>r(x).width&&cs(x).position==='static')
     children.forEach((x,i)=>children.slice(i+1).forEach(y=>{
       const a=r(x),b=r(y)
       if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)issues.push(['overlap',label(x),label(y)])
     }))
   }
 }
 const controls=list('a,button:not(:disabled),input,select')
 const fields=[]
 const ctx=document.createElement('canvas').getContext('2d')
 for(const e of controls){
   if(e.matches('input[type=email],input[type=date],select')){
     ctx.font=cs(e).font
     const want=Math.ceil(ctx.measureText(e.type==='date'?'dd/mm/aaaa':e.placeholder||e.options[0].text).width)+(e.type==='email'?0:22)
     fields.push([e.id,e.clientWidth,want])
     if(e.clientWidth<want)issues.push(['field',e.id,e.clientWidth,want])
   }
   if(r(e).height<24||r(e).width<24)small.push(label(e))
   e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})
   const hit=[...e.getClientRects()].some(b=>e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
   if(!hit)issues.push(['hit',label(e)])
 }
 const text=main?.innerText??document.body.innerText
 const money=list('p,td,span').filter(e=>!e.children.length&&/(S\/|USD)\s*[\d,]/.test(e.innerText)).map(e=>[e.innerText,e.scrollWidth,e.clientWidth])
 const active=document.querySelector('[aria-current=page]')?.pathname
 if(location.pathname.startsWith('/dashboard')&&active!==location.pathname)issues.push(['active',active])
 const empty=['No hay movimientos','No hay presupuestos','Todavía no tienes cuentas'].filter(x=>text.includes(x))
 if(location.search==='?3'&&empty.length!==(location.pathname.endsWith('cuentas')?1:2))issues.push(['empty',empty])
 const header=document.querySelector('header')?.innerText
 const scroll=[root.clientHeight,root.scrollHeight,main?.clientHeight,main?.scrollHeight]
 window.scrollTo({top:0,left:0,behavior:'instant'})
 for(const el of list('main,nav,div[class*="overflow"]'))el.scrollTo({left:0,top:0,behavior:'instant'})
 return {issues,over:over.slice(0,10),ellipsis,fields,small,controls:controls.length,scroll,active,header,empty,money,title:document.querySelector('main h2,h1')?.innerText}
 }
 const key=async k=>{for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:k,code:k,windowsVirtualKeyCode:{Tab:9,Enter:13,Space:32}[k]});await pause(90)}
 const widths=[[320,568],[360,800],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080]]
 const nearby=[399,400,401,639,640,641,767,769,1023,1025,1279,1280,1281].map(w=>[w,800])
 const cases=stage==='edge'?[[0,1]]:paths.map((path,i)=>[i,1]).concat([[3,2],[4,2],[3,3],[4,3],[3,4],[4,4]])
 const snap=async(id,sel)=>{
   if(sel)await evaluate("document.querySelector("+JSON.stringify(sel)+")?.scrollIntoView({block:'center',behavior:'instant'});true")
   await pause(110);await shot('screenshots/'+stage+'-'+id)
 }
 const extra=[]
 for(const [i,u] of cases){
   const route=paths[i]+(u===1?'':'?'+u)
   await call('Page.navigate',{url:server.resolvedUrls.local[0]+route.slice(1)})
   await wait("location.pathname+location.search==="+JSON.stringify(route)+"&&document.readyState==='complete'&&!!document.querySelector('#root h1,#root h2')")
   await evaluate('document.fonts.ready.then(()=>true)')
   await pause(i===3?1100:150)
   const sizes=stage==='edge'?[[399,844],[400,844],[401,844]]:widths.concat(u===1&&i<5?nearby:[])
   if(i<5&&u===1)sizes.push([683,384,2])
   for(const [w,h,z] of sizes){
     await size(w,h,z)
     await pause(i===3?170:65)
     const id='p'+i+'u'+u+'w'+w
     const data=await evaluate('('+scan.toString()+')()')
     const row={id,route,w,h,scale:z||1,...data};rows.push(row)
     if((w===320||w===390&&i<=2||w===768&&i===0||w===1366&&i<=4)&&i<=4){
       await snap(id)
       if(i===0&&w===320){await snap(id+'-stats','main section');await snap(id+'-features','#functions');await snap(id+'-footer','footer')}
       if(i===2&&w<=390)await snap(id+'-gender','select')
       if(i===3&&w===320&&u!==3){await snap(id+'-chart','article h3');await snap(id+'-recent','main section section:last-child')}
       if(i===4&&w===320&&u===4)await snap(id+'-card','main button[disabled]')
     }
   }
   save(stage,rows)
   console.log(route,rows.filter(x=>x.route===route&&x.issues.length).map(x=>x.w).join(','))
 }
 save(stage+'-logs',logs)

}finally{
 if(ws?.readyState===1&&call)await call('Browser.close').catch(()=>{})
 if(chrome&&chrome.exitCode===null)await Promise.race([once(chrome,'exit'),pause(3000)])
 await server.close()
 if(chrome?.exitCode!==null&&profile.startsWith(join(tmpdir(),'creditplanet-qa-')))rmSync(profile,{recursive:true,force:true,maxRetries:3})
}






