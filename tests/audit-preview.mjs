import { preview } from 'vite'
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
const server=await preview({preview:{host:'127.0.0.1',port:4199,strictPort:true}})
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


 const {gzipSync}=await import('node:zlib')
 const fs=await import('node:fs')
 const perf={browser:await call('Browser.getVersion'),files:[],runs:[],memory:[],interaction:[]}
 const persist=()=>writeFileSync(dir+'performance.json',JSON.stringify(perf,null,2))
 for(const path of fs.readdirSync('dist',{recursive:true}).filter(x=>fs.statSync('dist/'+x).isFile())){
   const b=fs.readFileSync('dist/'+path)
   perf.files.push({path,bytes:b.length,gzip:gzipSync(b).length})
 }
 await call('Network.enable')
 await call('Network.setCacheDisabled',{cacheDisabled:true})
 await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+function(){
   window.metrics={lcp:null,shifts:[],long:[],supported:PerformanceObserver.supportedEntryTypes}
   for(const type of ['largest-contentful-paint','layout-shift','longtask']){
     if(metrics.supported.includes(type))new PerformanceObserver(list=>{
       for(const e of list.getEntries()){
         if(type==='largest-contentful-paint')metrics.lcp=e.startTime
         else if(type==='layout-shift'&&!e.hadRecentInput)metrics.shifts.push([e.startTime,e.value])
         else if(type==='longtask')metrics.long.push([e.startTime,e.duration])
       }
     }).observe({type,buffered:true})
   }
 }.toString()+')()'})
 for(const [width,height] of [[390,844],[1366,768]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
   for(const path of ['/','/login','/registro','/dashboard','/dashboard/cuentas']){
     for(let run=1;run<=3;run++){
       await call('Page.navigate',{url:server.resolvedUrls.local[0]+path.slice(1)})
       await wait("location.pathname==="+JSON.stringify(path)+"&&document.readyState==='complete'&&!!document.querySelector('#root h1,#root h2')")
       await pause(2200)
       const sample=await evaluate('('+function(){
         const n=performance.getEntriesByType('navigation')[0],fcp=performance.getEntriesByName('first-contentful-paint')[0]?.startTime
         let cls=0,sum=0,start=0,last=0
         for(const [at,v] of metrics.shifts){if(at-last>1000||at-start>5000){sum=0;start=at}last=at;sum+=v;cls=Math.max(cls,sum)}
         const blocked=metrics.long.filter(([at])=>at>=fcp).reduce((acc,[,d])=>acc+Math.max(0,d-50),0)
         return {fcp,lcp:metrics.lcp,cls,blocked,load:n.loadEventEnd,window:performance.now(),long:metrics.long,
           images:performance.getEntriesByType('resource').filter(e=>/\.(png|svg)/.test(e.name)).map(e=>[e.name.split('/').pop(),e.transferSize,e.duration]),
           heap:performance.memory?.usedJSHeapSize,supported:metrics.supported}
       }.toString()+')()')
       perf.runs.push({width,path,run,...sample});persist()
     }
     console.log(width,path)
   }
 }
 const memory=async()=>{await call('HeapProfiler.collectGarbage');return {...await call('Memory.getDOMCounters'),heap:(await call('Runtime.getHeapUsage')).usedSize}}
 await call('Network.setCacheDisabled',{cacheDisabled:false})
 perf.memory.push(await memory())
 for(let i=0;i<12;i++){
   const path=i%2?'/dashboard/cuentas':'/dashboard'
   const latency=await evaluate('('+function(path){
     return new Promise(resolve=>{
       const a=document.querySelector('nav a[href="'+path+'"]'),start=performance.now()
       a.click()
       requestAnimationFrame(()=>requestAnimationFrame(()=>resolve([performance.now()-start,location.pathname])))
     })
   }.toString()+')('+JSON.stringify(path)+')')
   perf.interaction.push(latency)
   await pause(300)
   if(i%2){await pause(450);perf.memory.push(await memory())}
 }
 persist()

}finally{
 if(ws?.readyState===1&&call)await call('Browser.close').catch(()=>{})
 if(chrome&&chrome.exitCode===null)await Promise.race([once(chrome,'exit'),pause(3000)])
 await new Promise(done=>server.httpServer.close(done))
 if(chrome?.exitCode!==null&&profile.startsWith(join(tmpdir(),'creditplanet-qa-')))rmSync(profile,{recursive:true,force:true,maxRetries:3})
}






