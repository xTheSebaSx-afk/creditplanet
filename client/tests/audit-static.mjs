import fs from 'node:fs'
import ts from 'typescript'
import {build, createServer} from 'vite'
import {execFileSync} from 'node:child_process'
import {relative,resolve} from 'node:path'
const d='reports/2.9/',load=f=>JSON.parse(fs.readFileSync(d+f+'.json')),save=(f,x)=>fs.writeFileSync(d+f+'.json',JSON.stringify(x,null,2))
const files=Object.keys(load('original')),imports=load('imports').filter(x=>!x.probe),cycles=[],seen=new Set()
function visit(f,stack=[]){
 if(stack.includes(f)){cycles.push(stack.concat(f));return}
 if(seen.has(f))return
 seen.add(f)
 for(const x of imports.filter(x=>x.file===f))visit(x.ts,[...stack,f])
}
visit('src/main.tsx')
const unused=files.filter(x=>!seen.has(x))
for(const f of files)visit(f)
const config=ts.parseJsonConfigFileContent(ts.readConfigFile('tsconfig.app.json',ts.sys.readFile).config,ts.sys,process.cwd())
const opt={...config.options,strict:true,noEmit:true}
const git=execFileSync('git',['ls-files','src'],{encoding:'utf8'}).trim().split(/\r?\n/)
const rel=f=>relative(process.cwd(),f).replaceAll('\\','/')
const diag=program=>ts.getPreEmitDiagnostics(program).filter(x=>x.file?.fileName.includes('src')).map(x=>[rel(x.file.fileName),x.file.getLineAndCharacterOfPosition(x.start).line+1,x.code,ts.flattenDiagnosticMessageText(x.messageText,' ')])
const strict=diag(ts.createProgram(config.fileNames,opt))
const host=ts.createCompilerHost(opt)
host.useCaseSensitiveFileNames=()=>true;host.getCanonicalFileName=f=>f
host.fileExists=f=>rel(f).startsWith('src/')?git.includes(rel(f)):ts.sys.fileExists(f)
host.directoryExists=f=>rel(f).startsWith('src/')?git.some(x=>x.startsWith(rel(f)+'/')):ts.sys.directoryExists(f)
const check=diag(ts.createProgram(git.filter(x=>/\.tsx?$/.test(x)).map(x=>resolve(x)),opt,host))
const patterns=/\b(?:useEffect|useState|useContext|useAuth|useMemo|useCallback|addEventListener|setInterval|setTimeout|any|unknown|key|as|alt|onClick|onSubmit|disabled|aria-label|sort|push|splice|reverse|axios|cookieParser)\b/
const source=files.map(f=>[f,fs.readFileSync(f,'utf8').split(/\r?\n/)])
const signals=source.flatMap(([f,lines])=>lines.flatMap((s,i)=>patterns.test(s)?[[f,i+1,s.trim().slice(0,150)]]:[]))
const blocks=new Map()
for(const [f,lines] of source.filter(([f])=>!f.includes('/assets/')&&!f.includes('/mocks/'))){
 for(let i=0;i<lines.length-6;i++){
 const k=lines.slice(i,i+7).map(s=>s.trim()).join(' ')
 if(k.length>120)blocks.set(k,[...(blocks.get(k)||[]),[f,i+1]])
 }
}
const clones=[...blocks.values()].filter(x=>x.length>1)
const luma=c=>c.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0)
const contrast=['73788c','2563eb','ff2d00','16a34a','ef4444','496dfc','2c5df4'].map(x=>[x,1.05/(.05+luma(x))])
const summary={files:files.length,imports:imports.length,cycles,unused,strict,check,clones,contrast,signals}
save('static',summary)
console.log('static',files.length,cycles,unused,strict.slice(0,5),check.length,check.slice(0,1),clones.length,contrast)
console.log(signals.filter(x=>!x[0].includes('/assets/')&&/any|unknown|sort|alt=|as |splice|push|reverse|useEffect/.test(x[2])))
const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'})
try{
 const tx=await server.ssrLoadModule('/src/utils/transaction.ts')
 const bank=await server.ssrLoadModule('/src/utils/bank-account.ts')
 const runs=[]
 for(const n of [100,1000,10000]){
   const arr=Array.from({length:n},(_,i)=>({id:i+1,accountId:1+i%4,type:'expense',date:'2026-12-10T12:00:00Z',amount:1.01,description:'Data',category:'Comida'}))
   const accounts=Array.from({length:4},(_,i)=>({id:i+1,userId:1,currency:'PEN',initialBalance:10000,type:'Ahorros',name:'Cuenta '+i}))
   for(let k=0;k<3;k++){
     const start=performance.now(),month=tx.getMonthlyTransactions(arr,2026,12),end=performance.now()
     const total=bank.getBalancesByCurrency(accounts,arr),e=performance.now()
     const recent=tx.getRecentTransactions(month),t=performance.now()
     runs.push({n,k,month:end-start,balance:e-end,sort:t-e,expected:[n,4000000-101*n,n],actual:[month.length,Math.round(total.PEN*100),recent[0].id]})
   }
   save('scale',runs);console.log('scale',runs.at(-1))
 }
}finally{await server.close()}
const weights={}
await build({build:{write:false},plugins:[{name:'audit-weight',generateBundle(_,bundle){
 for(const chunk of Object.values(bundle))if(chunk.type==='chunk')for(const [id,m] of Object.entries(chunk.modules)){
 const key=id.replaceAll('\\','/').split('node_modules/')[1]?.split('/')[0]||'app/runtime'
 weights[key]=(weights[key]||0)+m.renderedLength
 }
}}]})
save('weights',Object.entries(weights).sort((a,b)=>b[1]-a[1]))
console.log(load('weights').slice(0,12))

