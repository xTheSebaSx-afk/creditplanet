import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'

const read = path => readFileSync(path,'utf8')
const root = new URL('../src/',import.meta.url)
// Observe the props calculated by the real DashboardPage before the four-item UI limit.
registerHooks({
  resolve(spec,ctx,next) {
    if(spec.startsWith('@/')) spec=new URL(spec.slice(2),root).href
    if(spec==='@icons') spec=new URL('assets/icons/index',root).href
    else if(spec.startsWith('@icons/')) spec=new URL('assets/icons/'+spec.slice(7),root).href
    else if(spec.startsWith('@pages/')) spec=new URL('pages/'+spec.slice(7),root).href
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
    let source=read(path)
    // Count calls without replacing either financial calculation.
    if(url.endsWith('/utils/date.ts')) source=source.replace('return dayjs(date)',
      'if(date===undefined) globalThis.trace.reads++; return dayjs(date)')
    if(url.endsWith('/utils/transaction.ts')) source=source.replace(
      /(function getMonthlyTransactions[^{}]+\{)/,'$1 globalThis.trace.filters.push([year,month]);')
    const modules={
      'bank-accounts.mock.ts':'export const mockBankAccounts=globalThis.fixture.accounts',
      'transactions.mock.ts':'export const mockTransactions=globalThis.fixture.transactions',
      'dashboard.mock.ts':'export const mockBudgets=globalThis.fixture.budgets',
      'SummaryCard.tsx':'export default p=>{ globalThis.trace.cards[p.variant]=p.amount; return null }',
      'ExpensesChart.tsx':'export default p=>{ globalThis.trace.categories=p.data; return null }',
      'BudgetSummary.tsx':'export default p=>{ globalThis.trace.budgets=p.budgets; return null }',
      'RecentTransactions.tsx':'export default ()=>null'
    }
    const code=url.endsWith('/assets/icons/index.ts')?'export const Arrow=()=>null,Bank=0,Card=0,Changes=0,Wallet=0':
      url.endsWith('/components/ui/index.ts')?'export const Icon=()=>null':
      modules[url.split('/').pop()]??ts.transpileModule(source,{fileName:path,compilerOptions:{
        jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
    return {format:'module',source:code,shortCircuit:true}
  }
})

function entry(id,date,accountId=1,type='expense',cents=1){
  return {id,date,accountId,type,amount:cents/100,description:'Entry '+id,category:'Comida'}
}
const dates=[
  ['2026-12-01T04:59:59.999Z','2026-11-30 23:59:59.999'],
  ['2026-12-01T05:00:00.000Z','2026-12-01 00:00:00.000'],
  ['2027-01-01T04:59:59.999Z','2026-12-31 23:59:59.999'],
  ['2027-01-01T05:00:00.000Z','2027-01-01 00:00:00.000'],
  ['2027-12-15T12:00:00.000Z','2027-12-15 07:00:00.000'],
  ['2027-03-01T04:59:59.999Z','2027-02-28 23:59:59.999'],
  ['2027-03-01T05:00:00.000Z','2027-03-01 00:00:00.000'],
  ['2028-02-29T05:00:00.000Z','2028-02-29 00:00:00.000'],
  ['2028-03-01T04:59:59.999Z','2028-02-29 23:59:59.999'],
  ['2028-03-01T05:00:00.000Z','2028-03-01 00:00:00.000']
]
const transactions=[
  entry(1,'2026-10-21T15:00:00Z',1,'expense',101),
  entry(2,'2026-11-01T05:00:00Z',1,'income',2034),
  entry(3,dates[0][0],1,'expense',333),
  entry(4,dates[1][0],1,'income',4001),
  entry(5,dates[1][0],1,'expense',710),
  entry(6,dates[1][0],2,'expense',205),
  entry(7,dates[1][0],3,'expense',999)
]
const accounts=['PEN','USD','PEN'].map((currency,i)=>({id:i+1,userId:i===2?2:1,
  currency,initialBalance:i===1?50:100,name:'Account '+i,type:'Ahorros'}))
const budgets=[1,2].map(userId=>({userId,name:'Comida',max:100,current:0}))
globalThis.fixture={accounts,transactions,budgets}
const {MemoryRouter}=await import('react-router-dom')
const {getFinancialDate}=await import('@/utils/date')
const tr=await import('@/utils/transaction')
const bank=await import('@/utils/bank-account')
const {default:Provider}=await import('@/contexts/auth/AuthProvider')
const {default:Dashboard}=await import('@pages/dashboard/DashboardPage')
const {default:Summary}=await import('@pages/accounts/components/BankAccountSummary')
const NativeDate=Date,zone=process.env.TZ
function restore(){
  globalThis.Date=NativeDate
  if(zone===undefined)delete process.env.TZ
  else process.env.TZ=zone
}
after(()=>{restore();delete globalThis.fixture;delete globalThis.trace})
function check(id,input,expected,act){
  test(id,t=>{
    const record={id,input,expected}
    try{
      globalThis.trace={reads:0,filters:[],cards:{}}
      record.actual=act()
      assert.deepEqual(record.actual,expected)
    }catch(e){record.error=e.message;throw e}
    finally{restore();t.diagnostic('TIME '+JSON.stringify(record))}
  })
}
for(const [tz,offset] of [['UTC',0],['Asia/Tokyo',-540],['America/Los_Angeles',480]]){
  const list=dates.map(([date],i)=>entry(i+1,date))
  const before=structuredClone(list)
  const groups={'2026-11':[1],'2026-12':[2,3],'2027-01':[4],'2027-12':[5],
    '2027-02':[6],'2027-03':[7],'2028-02':[8,9],'2028-03':[10],'2028-04':[]}
  check('CAL-'+tz,{tz,dates:dates.map(x=>x[0])},
    {offset,local:dates.map(x=>x[1]),groups,unchanged:true},()=>{
      process.env.TZ=tz
      const local=list.map(x=>getFinancialDate(x.date).format('YYYY-MM-DD HH:mm:ss.SSS'))
      const selected=Object.fromEntries(Object.keys(groups).map(k=>[k,
        tr.getMonthlyTransactions(list,...k.split('-').map(Number)).map(x=>x.id)]))
      return {offset:new Date(dates[0][0]).getTimezoneOffset(),local,groups:selected,
        unchanged:JSON.stringify(list)===JSON.stringify(before)}
    })
}
const cents=x=>Math.round(x*100)
// PEN = 10000 - 101 + 2034 - 333 + 4001 - 710. USD = 5000 - 205.
const balances=[14891,4795]
const own=accounts.slice(0,2),history=transactions.slice(0,6)
for(const [month,income,expense,net] of [[10,0,101,-101],[11,2034,333,1701],[12,4001,710,3291],[9,0,0,0]]){
  check('HIST-'+month,{month,year:2026,accounts:own,transactions:history},
    {balances,income,expense,net,food:expense},()=>{
      const filtered=tr.getMonthlyTransactions(history.filter(x=>x.accountId===1),2026,month)
      const totals=bank.getBalancesByCurrency(own,history)
      return {balances:[cents(totals.PEN),cents(totals.USD)],income:cents(tr.getTotalIncome(filtered)),
        expense:cents(tr.getTotalExpenses(filtered)),net:cents(tr.getNetBalance(filtered)),
        food:cents(tr.getExpensesByCategory(filtered).find(x=>x.category==='Comida')?.amount??0)}
    })
}
const periods=[
  [2026,11,'noviembre 26',2,11600,5000,2034,333,1701],
  [2026,12,'diciembre 26',3,...balances,4001,710,3291],
  [2026,12,'diciembre 26',3,...balances,4001,710,3291],
  [2027,1,'enero 27',0,...balances,0,0,0]
]
for(const [i,[year,month,label,count,pen,usd,income,expense,net]] of periods.entries()){
  const instant=dates[i][0]
  const reference={reads:1,filters:[[year,month]]}
  const available=transactions.filter(x=>Date.parse(x.date)<=Date.parse(instant))
  const input={instant,accounts,transactions:available,budgets}
  function clock(){
    globalThis.Date=class extends NativeDate{
      constructor(...args){super(...(args.length?args:[NativeDate.parse(instant)]))}
      static now(){return NativeDate.parse(instant)}
    }
  }
  check('DASH-'+(i+1),input,{...reference,header:month+'/'+year,pen,income,expense,net,
    categories:expense?[['Comida',expense]]:[],budgets:[[1,'Comida',expense]]},()=>{
    clock()
    const original=transactions.slice()
    try{
      transactions.splice(0,transactions.length,...available)
      const html=render(h(Provider,null,h(Dashboard)))
      const {reads,filters,cards,categories,budgets}=globalThis.trace
      return {reads,filters,header:html.match(/<span[^>]*>([^<]+)<\/span>/)?.[1],
        pen:cents(cards.balance),income:cents(cards.income),expense:cents(cards.expense),net:cents(cards.savings),
        categories:categories.map(x=>[x.category,cents(x.amount)]),budgets:budgets.map(x=>[x.userId,x.name,cents(x.current)])}
    }finally{transactions.splice(0,transactions.length,...original)}
  })
  check('BANK-'+(i+1),{instant,accounts:own,transactions:available.filter(x=>x.accountId!==3)},
    {...reference,label,count,pen,usd},()=>{
      clock()
      const html=render(h(MemoryRouter,null,h(Summary,{accounts:own,transactions:available.filter(x=>x.accountId!==3)})))
      const amounts=[...html.matchAll(/<p[^>]*>([^<]+)<\/p>/g)].map(x=>x[1])
      const money=s=>cents(Number(s.replace(/[^\d.-]/g,'')))
      const {reads,filters}=globalThis.trace
      return {reads,filters,label:html.match(/Movimientos de ([^<]+)/)?.[1],count:Number(amounts.at(-1)),
        pen:money(amounts[0]),usd:money(amounts[1])}
    })
}

