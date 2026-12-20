import { createServer } from 'vite'
import { spawn } from 'node:child_process'
import { readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { setTimeout as pause } from 'node:timers/promises'
import { isDeepStrictEqual as equal } from 'node:util'

const dir='reports/2.7.6/'
mkdirSync(dir,{recursive:true})
const profile=mkdtempSync(join(tmpdir(),'creditplanet-qa-'))
import {execFileSync} from 'node:child_process'
const base=process.env.REFERENCE?mkdtempSync(join(dir,'head-')):null
if(base){
 const archive=execFileSync('git',['archive','--format=tar','2556bab','src','public','index.html','vite.config.ts','package.json'],{maxBuffer:64000000})
 execFileSync('tar',['-xf','-','-C',base],{input:archive})
}
const server=await createServer({root:base||process.cwd(),cacheDir:'node_modules/.vite-isolation',server:{host:'127.0.0.1',hmr:false,port:5195},
  plugins:[{name:'qa-users',enforce:'pre',transform(code,id){
        if(process.env.DETAIL&&id.endsWith('/bank-accounts.mock.ts'))return code+"\nif(location.pathname.endsWith('/cuentas')){mockBankAccounts[0].name='ReservaInternacionalSinEspaciosParaEmergenciasFamiliares';mockBankAccounts[0].initialBalance=9876541165.88;mockBankAccounts[2].initialBalance=8765431754.86;mockBankAccounts[3].initialBalance=0;mockBankAccounts[1].initialBalance=0}"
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
 const sizes=[[320,568],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080]]
 const save=()=>writeFileSync(dir+'matrix.json',JSON.stringify(rows,null,2))
 const shot=async id=>{
   const pic=await call('Page.captureScreenshot',{captureBeyondViewport:false})
   writeFileSync(dir+id+'.png',Buffer.from(pic.data,'base64'))
 }
 const visit=async path=>{
   await call('Page.navigate',{url:server.resolvedUrls.local[0]+path})
   await wait("document.readyState==='complete' && document.querySelector('#root')?.innerText.length>20 && location.pathname+location.search==="+JSON.stringify('/'+path))
   await evaluate('document.fonts.ready.then(()=>true)')
 }
 const browser=await call('Browser.getVersion')
 console.log(browser.product)
 if(!process.env.REFERENCE){
 await visit('dashboard')
 const files=readdirSync('src',{recursive:true}).filter(x=>/\.(tsx?|css|jsx?)$/.test(x))
 const lines=files.flatMap(file=>readFileSync('src/'+file,'utf8').split(/\r?\n/).map((s,i)=>({at:'src/'+file.replaceAll('\\','/')+':'+(i+1),s})))
 const css=readFileSync('src/index.css','utf8').match(/@theme static\s*\{([^}]+)\}/)[1]
 const tokens=[...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([,k,v])=>[k,v])
 const refs=lines.flatMap(({at,s})=>[...s.matchAll(/var\(\s*(--[\w-]+)/g)].map(m=>[at,m[1]]))
 const hex=lines.flatMap(({at,s})=>[...s.matchAll(/(?:\[:?|["'\s,(])#([a-z0-9]+)(?=[\]"',;_\s)])/ig)].filter(m=>!s.includes('href="#')&&!s.includes('url(#')).map(m=>[at,'#'+m[1].toLowerCase()]))
 const classes=[...new Set(lines.flatMap(({s})=>[...s.matchAll(/\b(?:text|bg|border|outline|ring|fill|stroke|divide|decoration|placeholder|from|via|to)-[a-z][a-z0-9-]*/g)].map(m=>m[0])))]
 const audit=await evaluate('('+function(tokens,refs,hex,classes){
   const style=getComputedStyle(document.documentElement)
   const get=k=>style.getPropertyValue(k).trim()
   return {tokens:tokens.map(([k,v])=>[k,v,get(k),CSS.supports('color',v)]),missing:refs.filter(([,k])=>!get(k)),invalid:hex.filter(([,v])=>!CSS.supports('color',v)),classes:classes.map(c=>[c,get('--color-'+c.slice(c.indexOf('-')+1))])}
 }.toString()+')(...'+JSON.stringify([tokens,refs,hex,classes])+')')
 Object.assign(audit,{browser,files:files.length,refs,legacy:lines.filter(x=>x.s.includes('containerClassName')),hex})
 writeFileSync(dir+'audit.json',JSON.stringify(audit,null,2))
 console.log('audit',tokens.length,audit.classes.filter(x=>!x[1]).map(x=>x[0]),audit.invalid.slice(0,5),audit.missing.length)
 await evaluate("import('/tests/design-probe.jsx').then(()=>true)")
 await wait("!!document.querySelector('#probe svg')")
 const icons=await evaluate('('+function(){
   const color=v=>{const p=document.createElement('span');p.style.color=v;document.body.append(p);const c=getComputedStyle(p).color;p.remove();return c}
   return [...document.querySelectorAll('#probe>section')].map((e,i)=>{
     const svg=e.querySelector('svg'),parent=svg.parentElement
     const [type,fg,bg]=[['default','#2563eb','icon-background'],['custom','#16a34a','income-soft'],['income','#16a34a','green-50'],['expense','#ef4444','red-50'],['transfer','#0759f0','blue-50'],['deposit','#0284c7','sky-50'],['withdrawal','#64748b','slate-100']][i]
     const expected={color:color(fg),bg:color('var(--color-'+bg+')'),classes:['bg-'+bg],paint:true,text:i>1?color(fg):null}
     const paints=[...svg.querySelectorAll('path,line,polyline,circle,rect')].flatMap(p=>[getComputedStyle(p).stroke,getComputedStyle(p).fill]).filter(v=>v!=='none')
     const actual={color:paints.find(v=>v===color(fg))??paints[0],bg:getComputedStyle(parent).backgroundColor,classes:[...parent.classList].filter(c=>c.startsWith('bg-')),paint:[...svg.querySelectorAll('path,line,polyline,circle,rect')].some(p=>[getComputedStyle(p).stroke,getComputedStyle(p).fill].includes(color(fg))),text:i>1?getComputedStyle(e.querySelector('.text-right p')).color:null}
     return {type,expected,actual,paints,inherited:getComputedStyle(svg).color}
   })
 }.toString()+')()')
 for(const item of icons)item.status=equal(item.expected,item.actual)?'PASS':'FAIL'
 console.log(icons.filter(i=>i.status==='FAIL'))
 writeFileSync(dir+'icons.json',JSON.stringify(icons,null,2))
 await shot('icons')
 }

 if(process.env.DETAIL){
   const detail=[]
   const baseline=!!process.env.REFERENCE
   for(const route of ['', 'registro','login','dashboard','dashboard/cuentas']){
     await visit(route)
     await pause(500)
     for(const [width,height] of (route==='dashboard/cuentas'?sizes:sizes.slice(0,4))){
       await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
       await evaluate("window.scrollTo({top:0,left:0,behavior:'instant'});true")
       await pause(350)
       const id=(baseline?'before-':'detail-')+(route.replace('/','-')||'landing')+'-'+width
       const item=await evaluate('('+function(){
         const r=e=>e.getBoundingClientRect(),s=e=>getComputedStyle(e)
         const btn=[...document.querySelectorAll('nav a')].find(e=>e.innerText==='Iniciar sesión'&&r(e).width)
         const nav=[...document.querySelectorAll('nav a')].filter(e=>r(e).width)
         const rect=btn&&r(btn)
         const center=rect&&document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
         const root=document.documentElement
         const field=document.querySelector('input[type=date]')
         return {width:root.clientWidth,overflow:root.scrollWidth-root.clientWidth,
           hit:center?.tagName,accessible:btn?.contains(center),navGaps:nav.slice(1).map((e,i)=>r(e).left-r(nav[i]).right),
           field:field&&[r(field).width,field.scrollWidth],font:s(document.body).fontFamily,
           h1:document.querySelector('h1')&&s(document.querySelector('h1')).fontSize,
           compressed:[...document.querySelectorAll('svg[class*="size-"]')].filter(e=>r(e).width&&Math.abs(r(e).width-r(e).height)>1).map(e=>[r(e).width,r(e).height]),
           truncated:[...document.querySelectorAll('.truncate')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth).map(e=>e.innerText)}
       }.toString()+')()')
       if(route==='dashboard/cuentas')item.accounts=await evaluate('('+snapshot.toString()+')()')
       if(route==='dashboard')await evaluate("document.querySelector('main').scrollTop=99999;true")
       await shot(id)
       if(!route&&width===320){
         for(const [target,suffix] of [['footer','footer'],['main section','stats']]){
           await evaluate("document.querySelector('"+target+"').scrollIntoView({behavior:'instant',block:'center'});true")
           await pause(150);await shot(id+'-'+suffix)
         }
       }
       if(route==='registro'||route==='login'){
         item.border=await evaluate("getComputedStyle(document.querySelector('form input').parentElement).borderColor")
         await evaluate("document.querySelector('form input').focus();true")
         await pause(280)
         item.focus=await evaluate("getComputedStyle(document.querySelector('form input').parentElement).borderColor")
         await evaluate("document.activeElement.blur();true")
       }
       detail.push({id,route,width,...item})
       writeFileSync(dir+(baseline?'before':'detail')+'.json',JSON.stringify(detail,null,2))
       if(!route)console.log(id,item)
     }
   }
 }else{
 function inspect(){
   const visible=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().width>0)
   const rect=e=>e.getBoundingClientRect(),cs=e=>getComputedStyle(e)
   const main=document.querySelector('main'),root=document.documentElement
   const all=visible('#root *:not(svg *)').filter(e=>!e.closest('.recharts-wrapper'))
   const label=e=>[e.tagName,e.getAttribute('class')?.trim().replace(/\s+/g,' '),e.innerText?.slice(0,55)]
   const intentional=e=>e.closest('nav,table')&&cs(e.closest('nav')||e.closest('table').parentElement).overflowX==='auto'
   const outside=all.filter(e=>(rect(e).left< -1||rect(e).right>innerWidth+1)&&!intentional(e)).map(label)
   const clipped=all.filter(e=>e.children.length===0&&e.innerText?.trim()&&e.clientWidth&&e.scrollWidth>e.clientWidth+1&&!intentional(e)).map(label)
   const deformed=all.filter(e=>e.matches('svg[class*="size-"]')&&Math.abs(rect(e).width-rect(e).height)>1).map(e=>[...label(e),rect(e).width,rect(e).height])
   const overlaps=[]
   for(const e of all.filter(e=>cs(e).display.includes('flex')||cs(e).display==='grid')){
     const children=[...e.children].filter(c=>c.getClientRects().length&&cs(c).position==='static'&&rect(c).width)
     children.forEach((x,i)=>children.slice(i+1).forEach(y=>{
       const a=rect(x),b=rect(y)
       if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)overlaps.push([label(x),label(y)])
     }))
   }
   const palette={},mismatch=[]
   for(const e of all){
     for(const c of e.classList){
       const m=c.match(/^(bg|text|border|outline)-([a-z][\w-]*)$/)
       if(!m)continue
       const token=cs(root).getPropertyValue('--color-'+m[2]).trim()
       if(!token)continue
       const prop={bg:'backgroundColor',text:'color',border:'borderTopColor',outline:'outlineColor'}[m[1]]
       palette[c]=cs(e)[prop]
       if(token.startsWith('#')){
         const p=document.createElement('span');p.style.color=token;document.body.append(p)
         if(cs(p).color!==cs(e)[prop]&&!(c==='bg-icon-background'&&innerWidth>=768&&e.classList.contains('md:bg-transparent')&&cs(e)[prop]==='rgba(0, 0, 0, 0)'))mismatch.push([c,token,cs(e)[prop],label(e)])
         p.remove()
       }
     }
   }
   const active=visible('nav [aria-current=page]')[0]
   return {viewport:[innerWidth,innerHeight],overflow:[root.scrollWidth-innerWidth,main?main.scrollWidth-main.clientWidth:0],outside:outside.slice(0,8),clipped,deformed,overlaps:overlaps.slice(0,6),palette,mismatch,active:active?[active.innerText,cs(active).backgroundColor,cs(active).color]:null,top:Math.min(...all.filter(e=>e.matches('form,h1,h2')).map(e=>rect(e).top)),text:document.body.innerText.slice(0,220)}
 }
 for(const [route,n] of [['',0],['login',0],['registro',0],...['dashboard','dashboard/cuentas'].flatMap(r=>[1,2,3].map(i=>[r,i]))]){
   const start=logs.length
   await visit(route+(n?'?'+n:''))
   await pause(route==='dashboard'?2200:350)
   for(const [width,height] of sizes){
     const id=(route.replace('/','-')||'landing')+'-'+n+'-'+width
     await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1})
     await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
     await evaluate("window.scrollTo({top:0,behavior:'instant'});document.querySelector('main')?.scrollTo(0,0);document.querySelector('nav')?.scrollTo(0,0);true")
     await pause(460)
     const s=await evaluate('('+inspect.toString()+')()')
     if(n)s.dashboard=await evaluate('('+snapshot.toString()+')()')
     await shot(id)
     const point=await evaluate("(()=>{const el=[...document.querySelectorAll('"+(n?"nav a:not([aria-current])":"a[class*=scale-105],button[class*=scale-105]")+"')].find(e=>e.getClientRects().length);if(!el)return null;window.target=el;el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {x:r.x+r.width/2,y:r.y+r.height/2,before:[s.backgroundColor,s.color,s.scale],classes:el.className}})()")
     if(point){
       await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x,y:point.y})
       await pause(410)
       s.hover={...point,after:await evaluate("(()=>{const s=getComputedStyle(target);return [s.backgroundColor,s.color,s.scale,target.matches(':hover')]})()")}
       if([320,1366].includes(width))await shot(id+'-hover')
     }
     const result={id,route,n,width,height,...s,logs:logs.slice(start)}
     rows.push(result);save()
     console.log(id,s.overflow,s.outside.length,s.clipped.length,s.deformed.length,s.overlaps.length,s.mismatch.length,s.hover?.after[3])
   }
 }

 }
}finally{
 if(ws?.readyState===1&&call)await call('Browser.close').catch(()=>{})
 if(chrome&&chrome.exitCode===null)await Promise.race([once(chrome,'exit'),pause(3000)])
 await server.close();if(base&&base.startsWith(join(dir,'head-')))rmSync(base,{recursive:true,force:true,maxRetries:3})
 if(chrome?.exitCode!==null&&profile.startsWith(join(tmpdir(),'creditplanet-qa-')))rmSync(profile,{recursive:true,force:true,maxRetries:3})
}


