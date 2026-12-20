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
const server=await createServer({cacheDir:'node_modules/.vite-audit-forms',server:{host:'127.0.0.1',hmr:false,port:5198},
  plugins:[{name:'qa-users',enforce:'pre',transform(code,id){
        if(id.endsWith('/bank-accounts.mock.ts'))return code+"\nif(location.search==='?4'){mockBankAccounts[0].name='ReservaInternacionalSinEspaciosParaEmergenciasFamiliares';mockBankAccounts[0].initialBalance=9876541165.88;mockBankAccounts[2].initialBalance=8765431704.86;mockBankAccounts[3].initialBalance=0}"
    if(id.endsWith('/transactions.mock.ts'))return code+"\nif(location.search==='?4'){mockTransactions.push({id:501,accountId:1,type:'expense',description:'CompraInternacionalDeInsumosParaEmergenciasFamiliaresSinEspacios',amount:8754321098.87,category:'Comida',date:'2026-12-15T15:00:00Z'})}"
        if(id.endsWith('/main.tsx'))return "import {Profiler} from 'react';window.qaCommits=[];"+code.replace('<App />','<Profiler id="app" onRender={(id,phase,ms)=>window.qaCommits.push([location.pathname,phase,ms])}><App /></Profiler>')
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
   await wait("location.pathname+location.search==="+JSON.stringify(path)+"&&document.readyState==='complete'&&!!document.querySelector('#root h1,#root h2')")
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
 const key=async k=>{
   const text=k==='Enter'?'\r':k==='Space'?' ':''
   for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:k==='Space'?' ':k,code:k,windowsVirtualKeyCode:{Tab:9,Enter:13,Space:32}[k],text:type==='keyDown'?text:''})
   await pause(220)
 }
 const functional=[]
 const add=(id,expected,actual)=>functional.push({id,expected,actual,status:equal(actual,expected)?'PASS':'FAIL'})
 const value=(selector,v)=>evaluate('('+function(selector,v){
   const e=document.querySelector(selector)
   Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value').set.call(e,v)
   e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))
   return e.value
 }.toString()+')('+JSON.stringify(selector)+','+JSON.stringify(v)+')')
 const commits=[]
 for(const w of [320,1366]){
   await size(w,w===320?568:768)
   const test=(k,e,a)=>add(k+'-'+w,e,a)
   await visit('/')
   if(w===320){
     await key('Tab');await key('Tab')
     test('menu-focus',true,await evaluate("document.activeElement.matches('nav button:focus-visible')"))
     await key('Enter')
     test('menu-open','true',await evaluate("document.querySelector('nav button').getAttribute('aria-expanded')"))
     await shot('screenshots/menu320')
     await key('Tab')
     test('menu-tab','Inicio',await evaluate("document.activeElement.innerText"))
     await click('nav button')
     test('menu-close','false',await evaluate("document.querySelector('nav button').getAttribute('aria-expanded')"))
     await click('nav a[href="/login"]')
     test('mobile-login','/login',await evaluate('location.pathname'))
   }
   await visit('/login')
   await key('Tab');await pause(250)
   test('email-focus',['email','rgb(37, 99, 235)'],await evaluate("[document.activeElement.id,getComputedStyle(document.querySelector('#email').parentElement).borderColor]"))
   await key('Tab');test('password-tab','password',await evaluate('document.activeElement.id'))
   await key('Tab');await key('Space');test('remember',true,await evaluate("document.querySelector('input[type=checkbox]').checked"))
   const submit=()=>click('form button[type=submit]')
   const alert=()=>evaluate("document.querySelector('[role=alert]')?.innerText??''")
   await submit()
   test('required-email','Correo electrónico requerido',await alert())
   await value('#email','abc')
   await submit();test('email-syntax',true,await evaluate("document.querySelector('#email').validity.typeMismatch"))
   await value('#email','mock@example.com')
   await submit();test('required-password','Contraseña requerida',await alert())
   test('hover',['rgb(44, 93, 244)','1.05'],await evaluate("(()=>{const s=getComputedStyle(document.querySelector('form button'));return [s.backgroundColor,s.scale]})()"))
   await shot('screenshots/login-error-'+w)
   await visit('/registro')
   await submit()
   test('required-fields',5,await evaluate("document.querySelectorAll('input:required:invalid').length"))
   await value('#fullName','Ana María de la Cruz '.repeat(8))
   await value('#birthDate','1999-06-01')
   await value('#email','example')
   await value('#password','sampleA')
   await value('#confirmPassword','sampleB')
   test('mismatch',[true,'Las contraseñas no coinciden.'],await evaluate("[document.querySelector('form button').disabled,document.querySelector('[role=alert]')?.innerText]"))
   await shot('screenshots/register-error-'+w)
   await value('#confirmPassword','sampleA')
   test('match',[false,true],await evaluate("[document.querySelector('form button').disabled,document.querySelector('#email').validity.typeMismatch]"))
   await value('#email','mock@example.com')
   for(const option of ['male','female','other'])test('gender-'+option,option,await value('select',option))
   test('valid',true,await evaluate("document.querySelector('form').checkValidity()"))
   await submit();test('local-route','/dashboard',await evaluate('location.pathname'))
   await pause(1200)
   const point=await evaluate("(()=>{const el=document.querySelector('.recharts-pie-sector path');if(!el)return null;el.scrollIntoView({behavior:'instant',block:'center'});const r=el.getBoundingClientRect();for(let y=r.y;y<r.bottom;y+=4)for(let x=r.x;x<r.right;x+=4)if(document.elementFromPoint(x,y)===el)return {x,y}})()")
   if(point)await call('Input.dispatchMouseEvent',{type:'mouseMoved',...point})
   await pause(450)
   test('tooltip',true,await evaluate("!![...document.querySelectorAll('.recharts-tooltip-wrapper')].find(e=>getComputedStyle(e).visibility==='visible'&&e.innerText.length>0)"))
   await shot('screenshots/tooltip-'+w)
   await click('nav a[href="/dashboard/cuentas"]')
   test('disabled-actions',4,await evaluate("[...document.querySelectorAll('main button[disabled]')].filter(e=>e.getBoundingClientRect().width>0).length"))
   test('scroll', ['auto',true],await evaluate("[getComputedStyle(document.querySelector('main')).overflowY,document.querySelector('main').clientHeight>0]"))
   await call('Emulation.setPageScaleFactor',{pageScaleFactor:2})
   await pause(180)
   test('zoom',2,await evaluate('visualViewport.scale'))
   await shot('screenshots/zoom-'+w)
   await call('Emulation.setPageScaleFactor',{pageScaleFactor:1})
   await visit('/dashboard/cuentas?3')
   await click('main button');test('empty-action','/dashboard/cuentas',await evaluate('location.pathname'))
   save('functional',functional)
 }
 await visit('/dashboard')
 for(let i=0;i<3;i++){
   await click('nav a[href="/dashboard/cuentas"]')
   await click('nav a[href="/dashboard"]')
   await pause(1500)
   commits.push(await evaluate('window.qaCommits?.splice(0)??[]'))
 }
 save('commits',commits);save('functional-log',logs)
 console.log(functional.length,functional.filter(x=>x.status!=='PASS'),commits.map(c=>c.length))

}finally{
 if(ws?.readyState===1&&call)await call('Browser.close').catch(()=>{})
 if(chrome&&chrome.exitCode===null)await Promise.race([once(chrome,'exit'),pause(3000)])
 await server.close()
 if(chrome?.exitCode!==null&&profile.startsWith(join(tmpdir(),'creditplanet-qa-')))rmSync(profile,{recursive:true,force:true,maxRetries:3})
}








