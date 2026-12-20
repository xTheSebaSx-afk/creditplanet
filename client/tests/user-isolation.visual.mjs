import { createServer } from 'vite'
import { spawn } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { setTimeout as pause } from 'node:timers/promises'
import { isDeepStrictEqual as equal } from 'node:util'

const dir='reports/2.6.5.4.5/'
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
 for(const [index,user] of users.entries()){
   for(const [width,height] of [[390,844],[768,1024],[1366,768]]){
     const id='VIS-'+(index+1)+'-'+width,errors=[],pictures=[]
     const start=logs.length
     await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
     const suffix=index?'?'+(index+1):''
     await call('Page.navigate',{url:server.resolvedUrls.local[0]+'dashboard'+suffix})
     await wait("document.querySelector('main h2')?.innerText==='Resumen' && location.search==="+JSON.stringify(suffix))
     const check=(key,actual,expected)=>{if(!equal(actual,expected))errors.push({key,actual,expected})}
     const snap=async(route,save=true)=>{
       await evaluate('document.fonts.ready.then(()=>true)')
       await pause(route==='dashboard'&&user.count?2400:350)
       const s=await evaluate('('+snapshot.toString()+')()')
       check('header',s.name,user.name)
       check('display',s.visibleName.includes(user.name),width>=768)
       check('otherName',users.some(u=>u!==user&&s.visibleName.includes(u.name)),false)
       check('viewport',s.viewport,[width,height])
       check('overflow',s.overflow,[0,0]); check('clipped',s.clipped,[])
       check('scroll',s.vertical,'auto')
       if(width<768)check('nav',s.nav,'auto')
       if(save){
         let pos=0
         for(let n=0;n<8;n++){
           const file=id+'-'+route+'-'+n+'.png'
           const pic=await call('Page.captureScreenshot',{captureBeyondViewport:false})
           writeFileSync(dir+file,Buffer.from(pic.data,'base64'))
           pictures.push(file)
           if(pos+s.scroll[0]>=s.scroll[1]-1)break
           pos=await evaluate("(()=>{const m=document.querySelector('main');m.scrollTop+=m.clientHeight-32;return m.scrollTop})()")
           await pause(150)
         }
         await evaluate("document.querySelector('main').scrollTop=0")
       }
       return s
     }
     const dashboard=await snap('dashboard')
     check('period',dashboard.text.includes('12/2026'),true)
     check('summary',dashboard.summary,user.summary.map(x=>'S/ '+x))
     check('recent',dashboard.recent,user.recent)
     const categories=[['Comida 135.90','Personal 150.00','Servicios 209.90','Transporte 18.50','Entretenimiento 85.90','Educación 180.00'],['Vivienda 950.00','Comida 180.50','Transporte 75.00'],[]][index]
     const plotted=[...dashboard.text.split('Presupuestos')[0].matchAll(/(\S+) S\/ ([\d,.]+) [\d.]+%/gu)].map(m=>m[1]+' '+m[2])
     check('categories',plotted,categories)
     check('sectors',dashboard.sectors,categories.length)
     const amounts=[['−65.40','−180.00','+180.00','−85.90','120.00'],['−75.00','+250.00','+150.00','−300.00','−180.50'],[]][index]
     check('recentAmounts',[...dashboard.text.split('Últimos movimientos').at(-1).matchAll(/([+−]?)S\/ ([\d,.]+)/g)].map(m=>m[1]+m[2]),amounts)
     check('budgets',dashboard.budgets,user.budgets)
     for(const item of ['movimientos','presupuestos','gastos'])check('empty '+item,dashboard.text.includes('No hay '+item+' registrados.'),index===2)
     const navigate=async path=>{
       await evaluate(`document.querySelector('nav a[href="${path}"]').click()`)
       await wait(`location.pathname==='${path}' && document.querySelector('main h2')?.innerText==='${path==='/dashboard'?'Resumen':'Cuentas'}'`)
     }
     await navigate('/dashboard/cuentas')
     const accounts=await snap('accounts')
     check('accountRows',accounts.accountRows,user.accounts)
     check('table',accounts.table,width>=1280&&index!==2?1:0)
     check('empty accounts',accounts.text.includes('Todavía no tienes cuentas bancarias'),index===2)
     if(index!==2){
       for(const v of ['Saldo total en cuentas S/ '+user.summary[0]+' USD '+user.usd,'Total de cuentas '+user.accounts.length+' Cuentas registradas','diciembre 26 '+user.count+' Ver movimientos'])
        check(v,accounts.text.includes(v),true)
     }
     for(const u of users.filter(u=>u!==user&&u.count)){
       for(const amount of [...u.summary,...u.accounts.map(a=>a[1]),u.usd])check('foreign '+amount,(dashboard.text+accounts.text).includes(amount),false)
     }
     await navigate('/dashboard')
     const back=await snap('return',false)
     check('return',back.text,dashboard.text)
     const consoleLog=logs.slice(start)
     check('console',consoleLog.filter(x=>x[0]==='error'),[])
     const result={id,expected:user,dashboard,accounts,returned:back.text===dashboard.text,pictures,consoleLog,errors,status:errors.length?'FAIL':'PASS'}
     rows.push(result)
     console.log(id,result.status,errors.map(x=>x.key))
     writeFileSync(dir+'visual.json',JSON.stringify(rows,null,2))
   }
 }
 if(rows.some(r=>r.errors.length))process.exitCode=1
}finally{
 if(ws?.readyState===1&&call)await call('Browser.close').catch(()=>{})
 if(chrome&&chrome.exitCode===null)await Promise.race([once(chrome,'exit'),pause(3000)])
 await server.close()
 if(chrome?.exitCode!==null&&profile.startsWith(join(tmpdir(),'creditplanet-qa-')))rmSync(profile,{recursive:true,force:true,maxRetries:3})
}

