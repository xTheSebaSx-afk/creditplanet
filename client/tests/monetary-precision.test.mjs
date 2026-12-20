import { test } from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith('@/')) spec = new URL('../src/' + spec.slice(2), import.meta.url).href
    if ((spec.startsWith('file:') || spec.startsWith('.')) && !spec.endsWith('.ts')) spec += '.ts'
    if (spec.startsWith('dayjs/')) spec += '.js'
    return next(spec, ctx)
  }
})
const { toMinorUnits, fromMinorUnits, formatCurrency } = await import('@/utils/currency')
const { getAccountBalance, getBalancesByCurrency, getTotalBalanceByCurrency } = await import('@/utils/bank-account')
const { getTotalIncome, getTotalExpenses, getNetBalance, getExpensesByCategory } = await import('@/utils/transaction')
const { mockBankAccounts } = await import('@/mocks/bank-accounts.mock')
const { mockTransactions } = await import('@/mocks/transactions.mock')

// Independent decimal oracle for amounts in the tested range.
function cents(value) {
  const [whole, fraction = ''] = String(Math.abs(value)).split('.')
  assert.ok(fraction.length <= 2 && /^\d+$/.test(whole))
  const result = Number(whole + fraction.padEnd(2,'0')) * Math.sign(value)
  assert.ok(Number.isSafeInteger(result))
  return result
}
function check(id, title, functions, data, expected, act, monetary = true) {
  test(id+' '+title, t => {
    // Arrange
    const input = structuredClone(data)
    const evidence = { id, title, functions, expected, input: JSON.stringify(data, (_,v) =>
      Array.isArray(v) && v.length > 100 ? {length:v.length,first:v[0],second:v[1],last:v.at(-1)} : v) }
    try {
      // Act
      const actual = act(input)
      evidence.actual = actual
      // Assert
      assert.deepStrictEqual(input,data)
      evidence.unchanged = true
      if (monetary) {
        evidence.deltaCents = Object.fromEntries(Object.keys(expected).map(k=>[k,cents(actual[k])-cents(expected[k])]))
        assert.ok(Object.values(evidence.deltaCents).every(n=>n===0))
      }
      assert.deepStrictEqual(actual,expected)
    } catch(error) {
      evidence.error = error.message
      throw error
    } finally {
      t.diagnostic('CPDATA '+JSON.stringify(evidence))
    }
  })
}

const pairs = [[0,0],[0.01,1],[0.10,10],[0.20,20],[0.29,29],[0.57,57],[1.01,101],
  [25.29,2529],[100.57,10057],[999999999.99,99999999999],[1000000000000.01,100000000000001],
  [-0.29,-29],[-25.57,-2557]]
for (const [i,[units,minor]] of pairs.entries()) {
  check('UNIT-'+(i+1),'Conversión reversible '+units,['toMinorUnits','fromMinorUnits'],
    {units,minor},{minor,units,safe:true,back:units,roundTrip:minor},x=>{
      const result = toMinorUnits(x.units)
      return {minor:result,units:fromMinorUnits(x.minor),safe:Number.isSafeInteger(result),
        back:fromMinorUnits(result),roundTrip:toMinorUnits(fromMinorUnits(x.minor))}
    },false)
}
check('FMT-01','Formato es-PE y moneda predeterminada',['formatCurrency'],1234.5,
  ['S/\u00a01,234.50','S/\u00a01,234.50','USD\u00a01,234.50'],
  n=>[formatCurrency(n),formatCurrency(n,'PEN'),formatCurrency(n,'USD')],false)

const account = (initialBalance,id=1,currency='PEN') =>
  ({id,userId:1,initialBalance,currency,name:'Account '+id,type:'Ahorros'})
const entries = specs => specs.map(([type,amount,category],i)=>({
  type,amount,id:i+1,accountId:1,date:'2026-12-15T12:00:00Z',description:'Entry '+(i+1),
  ...(category ? {category} : {}),...(type==='transfer'?{destinationAccountId:2}:{})
}))
const cash = [['deposit',0.57],['withdrawal',0.29],['transfer',0.1]]
for (const [id,title,start,ops,end] of [
  ['01','Inicial decimal intacto',100.29,[],100.29],
  ['02','Inicial más ingreso, gasto y depósito',100.29,[['income',50.57],['expense',20.07],['deposit',10.5]],141.29],
  ['03','Diez y veinte céntimos',0,[['income',0.1],['income',0.2]],0.3],
  ['04','Depósito y retiro pequeños',0,[['deposit',0.57],['withdrawal',0.29]],0.28],
  ['05','Gasto pequeño hasta cero',0.29,[['expense',0.29]],0]
]) check('ACCDEC-'+id,title,['getAccountBalance'],{a:account(start),list:entries(ops)},
  {balance:end},({a,list})=>({balance:getAccountBalance(a,list)}))

const large=1_000_000_000_000
const totals=['getTotalBalanceByCurrency','getBalancesByCurrency']
for (const [i,[values,currency,total]] of [
  [[0.1,0.2],'PEN',0.3],[[0.1,0.2,0.3],'USD',0.6],[[25.29,50.57],'PEN',75.86],
  [[1000,500.25],'USD',1500.25],[[large,...Array(10).fill(0.01)],'PEN',large+0.1]
].entries()){
  const accounts=values.map((n,j)=>account(n,j+1,currency))
  check('SUM-'+(i+1),'Consolidación '+currency+' en ambos órdenes',totals,accounts,
    {PEN:0,USD:0,[currency]:total,direct:total,reversed:total},list=>{
      const both=getBalancesByCurrency(list,[])
      assert.deepStrictEqual(Object.keys(both).sort(),['PEN','USD'])
      const reversed=list.toReversed()
      assert.deepStrictEqual(getBalancesByCurrency(reversed,[]),both)
      return {...both,direct:getTotalBalanceByCurrency(list,[],currency),
        reversed:getTotalBalanceByCurrency(reversed,[],currency)}
    })
}
const indicators=['getTotalIncome','getTotalExpenses','getNetBalance']
function stats(list){
  const income=getTotalIncome(list),expense=getTotalExpenses(list),net=getNetBalance(list)
  assert.equal(cents(net),cents(income)-cents(expense))
  return {income,expense,net}
}
const many=type=>[[type,large,'Hogar'],...Array.from({length:1000},()=>[type,0.01,'Hogar'])]
const near=[['income',9876543210.98],['expense',9876543210.97]]
for(const [id,title,specs,income,expense,net] of [
  ['01','Ingresos decimales',[['income',0.1],['income',0.2]],0.3,0,0.3],
  ['02','Gastos decimales',[['expense',0.29],['expense',0.57]],0,0.86,-0.86],
  ['05','Neto positivo',[['income',0.3],['expense',0.1]],0.3,0.1,0.2],
  ['06','Neto negativo',[['income',0.1],['expense',0.3]],0.1,0.3,-0.2],
  ['10','Ingreso grande y mil céntimos',many('income'),large+10,0,large+10],
  ['11','Gasto grande y mil céntimos',many('expense'),0,large+10,-large-10],
  ['13a','Diferencia positiva de un céntimo',near,9876543210.98,9876543210.97,0.01],
  ['13b','Diferencia negativa de un céntimo',near.map(([type],i)=>[type,near[1-i][1]]),9876543210.97,9876543210.98,-0.01]
]) check('IND-'+id,title,indicators,entries(specs),{income,expense,net},list=>{
  const result=stats(list)
  assert.deepStrictEqual(stats(list.toReversed()),result)
  return result
})
const mixed=[['expense',0.1,'Hogar'],['income',25],['expense',0.29,'Viajes'],['expense',0.2,'Hogar'],
  ['expense',0.57,'Viajes'],['expense',0.01],['expense',0.09],...cash]
for(const [id,title,specs,expected] of [
  ['01','Vacío',[],{}],['02','Sin gastos',[['income',5],...cash],{}],
  ['03','Un gasto',[['expense',25.29,'Hogar']],{Hogar:25.29}],
  ['04','Varias categorías, sin categoría y exclusiones',mixed,{Hogar:0.3,Viajes:0.86,'Sin categoría':0.1}],
  ['05','Gasto grande y mil céntimos',many('expense'),{Hogar:large+10}]
]) check('CAT-'+id,title,['getExpensesByCategory','getTotalExpenses'],entries(specs),expected,list=>{
  function byName(rows){
    const result=getExpensesByCategory(rows)
    assert.ok(Array.isArray(result))
    assert.equal(result.length,Object.keys(expected).length)
    for(const item of result)assert.deepStrictEqual(Object.keys(item).sort(),['amount','category'])
    assert.equal(result.reduce((sum,item)=>sum+cents(item.amount),0),cents(getTotalExpenses(rows)))
    return Object.fromEntries(result.map(x=>[x.category,x.amount]))
  }
  const result=byName(list)
  assert.deepStrictEqual(byName(list.toReversed()),result)
  return result
})
check('INV-08','Efectivo, transferencia y cuenta ajena',[...indicators,...totals,'getAccountBalance'],
  {accounts:[account(1),account(2,2),account(3,3)],list:entries(cash)},
  {income:0,expense:0,net:0,source:1.18,destination:2.1,other:3,before:6.28,PEN:6.28,USD:0},
  ({accounts,list})=>{
    const [source,destination,other]=accounts.map(a=>getAccountBalance(a,list))
    const before=getTotalBalanceByCurrency(accounts,list.slice(0,2),'PEN')
    const both=getBalancesByCurrency(accounts,list)
    assert.equal(cents(both.PEN),cents(source)+cents(destination)+cents(other))
    return {...stats(list),source,destination,other,before,...both}
  })

// Independent UTC window for December in Lima (UTC-05).
for(const [uid,currency,count,balance,income,expense,net] of [
  [1,'PEN',18,4849.8,3330,780.2,2549.8],[1,'USD',6,705.01,450,94.99,355.01],
  [2,'PEN',7,3594.5,3450,1205.5,2244.5],[2,'USD',5,590.01,200,79.99,120.01],
  [3,'PEN',0,0,0,0,0],[3,'USD',0,0,0,0,0]
]){
  const accounts=mockBankAccounts.filter(a=>a.userId===uid&&a.currency===currency)
  const list=mockTransactions.filter(t=>accounts.some(a=>a.id===t.accountId))
  check('DEC-'+uid+currency,'Diciembre en Lima y saldo histórico',[...indicators,'getTotalBalanceByCurrency'],
    {accounts,list},{count,balance,income,expense,net},x=>{
      const month=x.list.filter(t=>Date.parse(t.date)>=Date.UTC(2026,11,1,5)&&Date.parse(t.date)<Date.UTC(2027,0,1,5))
      return {count:month.length,balance:getTotalBalanceByCurrency(x.accounts,x.list,currency),...stats(month)}
    })
}

