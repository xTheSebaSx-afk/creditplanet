import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import React, { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'

const read = path => readFileSync(path,'utf8')
const root = new URL('../src/',import.meta.url)
// Observe the props calculated by the real DashboardPage before the four-item UI limit.
registerHooks({
  resolve(spec,ctx,next) {
    if(spec.startsWith('@/')) spec=new URL(spec.slice(2),root).href
    if(spec.startsWith('@pages/')) spec=new URL('pages/'+spec.slice(7),root).href
    if(spec.startsWith('dayjs/')) spec+='.js'
    if(spec.startsWith('.') || spec.startsWith(root.href)){
      const base=new URL(spec,ctx.parentURL).href
      if(base.startsWith(root.href)){
        for(const suffix of ['.ts','.tsx','/index.ts','/index.tsx']){
          if(existsSync(new URL(base+suffix)))return {url:base+suffix,shortCircuit:true}
        }
      }
    }
    return next(spec,ctx)
  },
  load(url,ctx,next){
    if(!url.startsWith(root.href))return next(url,ctx)
    const path=fileURLToPath(url)
    const source=read(path)
    const code=url.endsWith('/BudgetSummary.tsx') ?
      'export let captured; export default function Capture({budgets}){captured=budgets;return null}' :
      /\/(ExpensesChart|RecentTransactions|SummaryCard)\.tsx$/.test(url) ?
      'export default function Placeholder(){return null}' :
      ts.transpileModule(source,{fileName:path,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
    return {format:'module',source:code,shortCircuit:true}
  }
})
const {mockUsers:users,mockCurrentUser:current}=await import('@/mocks/users.mock')
const {mockBudgets:budgets}=await import('@/mocks/dashboard.mock')
const {mockTransactions:tx}=await import('@/mocks/transactions.mock')
const {mockBankAccounts:accounts}=await import('@/mocks/bank-accounts.mock')
const orig=structuredClone({users,budgets,tx,accounts})
const bank=await import('@/utils/bank-account')
const tr=await import('@/utils/transaction')
const {default:Context}=await import('@/contexts/auth/AuthContext')
const {default:Provider}=await import('@/contexts/auth/AuthProvider')
const {default:useAuth}=await import('@/contexts/auth/useAuth')
const {default:Dashboard}=await import('@pages/dashboard/DashboardPage')
const capture=await import('@pages/dashboard/components/BudgetSummary')
const NativeDate=Date
const instant=Date.parse('2026-12-15T17:00:00Z')
globalThis.Date=class extends NativeDate {
  constructor(...args){super(...(args.length?args:[instant]))}
  static now(){return instant}
}
after(()=>{globalThis.Date=NativeDate})

function verify(id,title,input,expected,act){
  test(id+' '+title,t=>{
    const result={id,title,input,expected}
    try{
      result.actual=act()
      assert.deepStrictEqual(result.actual,expected)
    }catch(e){result.error=e.message;throw e}
    finally{t.diagnostic('ISODATA '+JSON.stringify(result))}
  })
}
function Probe(){return h('span',null,useAuth().user.fullName)}
function RawProbe(){return h('span',null,String(React.useContext(Context)===undefined))}
const own=i=>bank.getUserBankAccounts(accounts,i)
const filtered=(i,c)=>tr.getUserTransactions(tx,own(i).filter(a=>!c||a.currency===c))
const ids=a=>a.map(x=>x.id)
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const consumers=['layouts/dashboard/DashboardLayout','pages/dashboard/DashboardPage','pages/accounts/AccountsPage'].map(p=>read('src/'+p+'.tsx'))
verify('AUTH-01','Contrato y valor inicial','AuthContext sin proveedor',[true,'<span>true</span>'],()=>{
  const s=read('src/contexts/auth/AuthContext.ts')
  return [/user\s*:\s*User\b/.test(s)&&/createContext<AuthContextValue\s*\|\s*undefined>/.test(s),render(h(RawProbe))]
})
verify('AUTH-02','Referencia real de user','AuthProvider',[true,true],()=>{
  let value
  function Consumer(){value=React.useContext(Context);return null}
  render(h(Provider,null,h(Consumer)))
  return [value.user===current,current===users[0]]
})
verify('AUTH-03','Renderizado de children','hijo centinela','<b>child</b>',()=>render(h(Provider,null,h('b',null,'child'))))
verify('AUTH-04','Hook en React','Provider y tres valores de contexto',[users[0],...users],()=>{
  const values=[]
  function Consumer(){values.push(useAuth().user);return null}
  render(h(Provider,null,h(Consumer)))
  for(const user of users)render(h(Context.Provider,{value:{user}},h(Consumer)))
  return values
})
verify('AUTH-05','Hook sin proveedor','React SSR','Contexto sin proveedor',()=>{
  try{return render(h(Probe))}catch(e){return e.message}
})
verify('AUTH-06','Jerarquía de rutas','App.tsx',true,()=>/<BrowserRouter>\s*<AuthProvider>\s*<AppRoutes\s*\/>\s*<\/AuthProvider>\s*<\/BrowserRouter>/.test(read('src/App.tsx')))
verify('AUTH-07','Uso del hook','Layout, Dashboard, Cuentas',[true,true,true],()=>consumers.map(s=>/import useAuth from/.test(s)&&/useAuth\(\)/.test(s)))
verify('AUTH-08','Sin usuario importado directamente','Tres consumidores',[],()=>consumers.filter(s=>/mockCurrentUser|users\.mock/.test(s)))
verify('AUTH-09','Utilidades independientes','src/utils',[],()=>readdirSync('src/utils').filter(f=>/AuthContext|useAuth|from\s*['"]react/.test(read('src/utils/'+f))))
verify('AUTH-10','Usuarios intactos tras render','Tres usuarios',true,()=>{assert.deepEqual(users,orig.users);return true})

const budgetExpected=[
 {Personal:150,Vivienda:0,Transporte:18.5,Comida:135.9,Entretenimiento:85.9,Salud:0,'Educación':180,Servicios:209.9},
 {Comida:180.5,Vivienda:950,Entretenimiento:0},{}
]
const dashboardBudgets=i=>{
  render(h(Context.Provider,{value:{user:users[i-1]}},h(Dashboard)))
  return capture.captured
}
const consumption=i=>Object.fromEntries(dashboardBudgets(i).map(b=>[b.name,b.current]))
for(const i of [1,2,3]){
  verify('ISO-ACC-0'+i,'Cuentas propias',i,[[1,2,3,4],[5,6],[]][i-1],()=>ids(own(i)))
  verify('ISO-TXN-0'+i,'Movimientos propios',i,[range(1,24),range(25,36),[]][i-1],()=>ids(filtered(i)))
  verify('ISO-BUD-0'+i,'Presupuestos entregados por DashboardPage',i,Array([8,3,0][i-1]).fill(i),()=>dashboardBudgets(i).map(b=>b.userId))
}
verify('ISO-ACC-04','Cuentas homónimas','BCP Personal',[[1],[5]],()=>[1,2].map(i=>ids(own(i).filter(a=>a.name==='BCP Personal'))))
verify('ISO-ACC-05','Sin movimientos','BBVA Sueldo',[0,800,800],()=>{
  const a=own(1).find(a=>a.id===4)
  return [tr.getAccountTransactions(tx,4).length,a.initialBalance,bank.getAccountBalance(a,tx)]
})
verify('ISO-ACC-06','Saldo por ID y moneda','Cuentas 1 a 6',[[1,'PEN',3045.10],[2,'PEN',1004.70],[3,'USD',705.01],[4,'PEN',800],[5,'PEN',3594.50],[6,'USD',590.01]],()=>accounts.map(a=>[a.id,a.currency,bank.getAccountBalance(a,filtered(a.userId))]))
verify('ISO-TXN-04','Intersección vacía',[1,2],[],()=>ids(filtered(1)).filter(id=>ids(filtered(2)).includes(id)))
const transfers=list=>list.filter(x=>x.type==='transfer')
verify('ISO-TXN-05','Propiedad de transferencias',[1,2,3],[[4,16],[],[]],()=>[1,2,3].map(i=>ids(transfers(filtered(i)))))
verify('ISO-TXN-06','Una aparición por ID',[4,16],[1,1],()=>[4,16].map(id=>filtered(1).filter(t=>t.id===id).length))
verify('ISO-TXN-07','Impactos y neutralidad','origen, destino, ingresos y gastos',[[-500,500,0,0],[-120,120,0,0]],()=>transfers(filtered(1)).map(t=>[bank.getTransactionImpact(t,t.accountId),bank.getTransactionImpact(t,t.destinationAccountId),tr.getTotalIncome([t]),tr.getTotalExpenses([t])]))
verify('ISO-TXN-08','Transferencias por cuenta',[1,2,3],[[4,16],[4,16],[]],()=>[1,2,3].map(i=>ids(transfers(tr.getAccountTransactions(tx,i)))))
verify('ISO-TXN-09','PEN y USD por titular',[1,2,3],[[range(1,18),range(19,24)],[range(25,31),range(32,36)],[[],[]]],()=>[1,2,3].map(i=>['PEN','USD'].map(c=>ids(filtered(i,c)))))
verify('ISO-TXN-10','Filtros sin mutación','Cuentas y movimientos',true,()=>{assert.deepEqual(tx,orig.tx);assert.deepEqual(accounts,orig.accounts);return true})
verify('ISO-BUD-04','Categorías compartidas','Comida, Vivienda y Entretenimiento',[[135.9,0,85.9],[180.5,950,0]],()=>[1,2].map(i=>{const b=consumption(i);return [b.Comida,b.Vivienda,b.Entretenimiento]}))
function withTransactions(extra,act){
  const length=tx.length
  try{tx.push(...extra);return act()}finally{tx.length=length}
}
const extra=(id,accountId,type,date='2026-12-12T15:00:00Z')=>({id,accountId,type,date,amount:1,category:'Comida',description:'Control',...(type==='transfer'?{destinationAccountId:2}:{})})
verify('ISO-BUD-05','Consumo PEN propio del mes','Original y controles en USD y fuera de diciembre en Lima',[budgetExpected,budgetExpected],()=>{
  const all=()=>[1,2,3].map(consumption)
  return [all(),withTransactions([extra(101,3,'expense'),extra(102,1,'expense','2026-12-01T04:59:59Z'),extra(103,5,'expense','2027-01-01T05:00:00Z')],all)]
})
verify('ISO-BUD-06','Excluir operaciones sin gasto','Comida, cuenta 1, un sol por tipo',budgetExpected[0],()=>withTransactions(['income','deposit','withdrawal','transfer'].map((t,i)=>extra(104+i,1,t)),()=>consumption(1)))
verify('ISO-BUD-07','Presupuestos sin gasto','Vivienda, Salud y Entretenimiento',[0,0,0],()=>[consumption(1).Vivienda,consumption(1).Salud,consumption(2).Entretenimiento])
verify('ISO-BUD-08','Objetos originales intactos','Presupuestos, usuarios y movimientos',true,()=>{assert.deepEqual({users,budgets,tx,accounts},orig);return true})
for (const [uid,expected] of [
  [1,[4,24,4849.8,705.01,3330,780.2,2549.8,18,[18,12,17,11,16],8]],
  [2,[2,12,3594.5,590.01,3450,1205.5,2244.5,7,[31,30,29,28,27],3]],
  [3,[0,0,0,0,0,0,0,0,[],0]]
])verify('FIN-0'+uid,'Integración mensual y saldos históricos',uid,expected,()=>{
  const all=filtered(uid),b=bank.getBalancesByCurrency(own(uid),all)
  const pen=tr.getMonthlyTransactions(filtered(uid,'PEN'),2026,12)
  return [own(uid).length,all.length,b.PEN,b.USD,tr.getTotalIncome(pen),tr.getTotalExpenses(pen),tr.getNetBalance(pen),pen.length,ids(tr.getRecentTransactions(pen,5)),dashboardBudgets(uid).length]
})

