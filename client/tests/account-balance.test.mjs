import { test } from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

// Same Node loader as 2.6.5.2. Importing that test would also execute it.
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith('@/')) spec = new URL('../src/' + spec.slice(2), import.meta.url).href
    if ((spec.startsWith('file:') || spec.startsWith('.')) && !spec.endsWith('.ts')) spec += '.ts'
    if (spec.startsWith('dayjs/')) spec += '.js'
    return next(spec, ctx)
  }
})
const { getAccountTransactions } = await import('@/utils/transaction')
const { getAccountBalance, getTotalBalanceByCurrency, getBalancesByCurrency } = await import('@/utils/bank-account')

// Fixtures and expected values use integer cents. Production receives monetary units.
const catalog = { 1: ['PEN',10000], 2: ['PEN',5000], 3: ['PEN',0], 4: ['USD',2000], 5: ['USD',0] }
const moves = {
  1: ['income',1,2505], 2: ['expense',1,1001], 3: ['deposit',1,50],
  4: ['withdrawal',1,4], 5: ['transfer',1,1500,2], 6: ['transfer',2,700,1],
  7: ['transfer',2,300,3], 8: ['income',3,101], 9: ['expense',4,99],
  10: ['transfer',4,500,5], 11: ['deposit',5,1], 12: ['expense',1,10000],
  13: ['income',3,10], 14: ['income',3,20], 15: ['expense',3,30],
  16: ['deposit',3,987654321098], 17: ['withdrawal',3,987654321097],
  18: ['deposit',3,100000000000000]
}
for(let id=101;id<=1100;id++) moves[id]=['income',3,1]
const mixed = [7,1,5,3,6,2,4,8,9,10,11]
const reference = { 1:10750, 2:5500, 3:401, 4:1401, 5:501 }
const sources = {
  SEL:'src/utils/transaction.ts:49-61',
  BAL:'src/utils/bank-account.ts:41-55',
  CUR:'src/utils/bank-account.ts:57-79',
  SIM:'src/utils/bank-account.ts:41-79'
}
function fixture(ids, order, edits) {
  const accounts = ids.map(id=>{
    const [currency, initial] = catalog[id]
    return {id, userId:1, currency, initialBalance:initial/100, name:'Account '+id, type:'Ahorros'}
  })
  const transactions = order.map(id=>{
    const [type,accountId,cents,destinationAccountId] = edits[id] ?? moves[id]
    return {id,type,accountId,amount:cents/100,date:'2026-12-10T15:00:00Z',description:'Entry '+id,
      ...(destinationAccountId ? {destinationAccountId} : {})}
  })
  return { accounts, transactions }
}
function measure({accounts,transactions},mode,target) {
  if (mode==='SEL') return getAccountTransactions(transactions,target).map(t=>t.id)
  if (mode==='BAL') return {balance:getAccountBalance(accounts.find(a=>a.id===target),transactions)}
  const values = getBalancesByCurrency(accounts,transactions)
  const result = { ...values, directPEN:getTotalBalanceByCurrency(accounts,transactions,'PEN'),
    directUSD:getTotalBalanceByCurrency(accounts,transactions,'USD'), sumPEN:0, sumUSD:0 }
  for(const a of accounts){
    const value=getAccountBalance(a,transactions)
    result['account'+a.id]=value
    result['sum'+a.currency]+=value
  }
  return result
}
function expected(mode,ids,want){
  if(mode==='SEL') return want
  if(mode==='BAL') return {balance:want}
  const values={PEN:0,USD:0}
  for(const id of ids){
    values['account'+id]=want[id]
    values[catalog[id][0]]+=want[id]
  }
  return {...values,directPEN:values.PEN,directUSD:values.USD,sumPEN:values.PEN,sumUSD:values.USD}
}
function scenario(id,title,order,want,{ids=[1,2,3,4,5],target=1,edits={},baseline=false}={}){
  const mode=id.split('-')[0]
  test(id+' '+title,t=>{
    // Arrange
    const steps=baseline ? [[[2,5],{}, {1:7499,2:6500,3:0,4:2000,5:0}]] : []
    steps.push([order,edits,want])
    const evidence={id,title,source:sources[mode],target,steps:[]}
    const errors=[]
    for(const [sequence,changes,oracle] of steps){
      const input=fixture(ids,sequence,changes)
      const copy=structuredClone(input)
      const goal=expected(mode,ids,oracle)
      const row={ids,order:sequence.length>100 ? (sequence[0]===18?'18, 101…1100':'101…1100, 18') : sequence,
        edits:changes,expected:goal}
      evidence.steps.push(row)
      try {
        // Act
        const actual=measure(input,mode,target)
        row.actual=actual
        // Assert
        assert.deepStrictEqual(input,copy)
        row.unchanged=true
        if(mode==='SEL'){
          assert.deepStrictEqual(actual,goal)
          assert.equal(new Set(actual).size,actual.length)
          continue
        }
        const scale=Math.max(...copy.accounts.map(a=>a.initialBalance),...copy.transactions.map(x=>x.amount),0)
        row.deltaCents={}
        for(const [key,cents] of Object.entries(goal)){
          const amount=actual[key],units=cents/100
          const tolerance=Math.min(0.0001,Math.max(1e-9,Math.max(scale,Math.abs(units))*Number.EPSILON*8))
          const delta=Math.round(amount*100)-cents
          row.deltaCents[key]=delta
          if(!Number.isFinite(amount)||delta!==0||Math.abs(amount-units)>tolerance)
            errors.push(key+' = '+amount+' vs '+units+' (Δ '+delta+' cent., tol. '+tolerance+')')
        }
      }catch(error){errors.push(error.message)}
    }
    evidence.errors=errors
    t.diagnostic('CPDATA '+JSON.stringify(evidence))
    assert.equal(errors.length,0,errors.join('; '))
  })
}
scenario('SEL-01','Lista vacía',[],[])
scenario('SEL-02','Cuenta sin actividad',[8,9,10],[])
scenario('SEL-03','Envío entre registros ajenos',[8,5,9],[5])
scenario('SEL-04','Recepción entre registros ajenos',[9,6,8],[6])
scenario('SEL-05','Transferencias de terceros dentro del conjunto propio',[7,10],[])
scenario('SEL-06','Cinco tipos en orden de entrada',mixed,[1,5,3,6,2,4])
scenario('SEL-07','Orden inverso desde la cuenta 2',[...mixed].reverse(),[6,5,7],{target:2})
scenario('BAL-01','Inicial positivo',[],10000)
scenario('BAL-02','Inicial cero',[],0,{target:3})
scenario('BAL-03','Ingreso desde cero',[8],101,{target:3})
scenario('BAL-04','Gasto hasta cero',[12],0)
scenario('BAL-05','Solo movimientos ajenos',[7,8,9,10],10000)
scenario('BAL-06','Envío y recepción',[5,6],9200)
scenario('BAL-07','Cinco tipos',mixed,reference[1])
scenario('BAL-08','Mismos registros invertidos',[...mixed].reverse(),reference[1])
scenario('BAL-09','Diez y veinte céntimos menos treinta',[13,14,15],0,{target:3})
scenario('BAL-10','Retiro que deja un céntimo',[16,17],1,{target:3})
scenario('CUR-01','Sin cuentas',[],{},{ids:[]})
scenario('CUR-02','Solo PEN',[1,2,5,6,7,8,3,4],reference,{ids:[1,2,3]})
scenario('CUR-03','Solo USD',[9,10,11],reference,{ids:[4,5]})
scenario('CUR-04','Ambas monedas',mixed,reference)
scenario('CUR-05','Orden inverso de cuentas',mixed,reference,{ids:[5,4,3,2,1]})
scenario('CUR-06','Sin movimientos',[],{1:10000,2:5000,3:0,4:2000,5:0})
scenario('CUR-07','Solo actividad USD',[9,10,11],{...reference,1:10000,2:5000,3:0})
scenario('CUR-08','Solo actividad PEN',mixed.slice(0,8),{...reference,4:2000,5:0})
function simulate(id,title,order,first,second,edits={}){
  scenario('SIM-'+id,title,order,{1:first,2:second,3:0,4:2000,5:0},{baseline:true,edits})
}
simulate('01','Agregar ingreso',[2,5,1],10004,6500)
simulate('02','Agregar gasto',[2,5,9],7499,6400,{9:['expense',2,100]})
simulate('03','Eliminar gasto',[5],8500,6500)
simulate('04','Cambiar gasto',[2,5],7249,6500,{2:['expense',1,1251]})
simulate('05','Eliminar transferencia',[2],8999,5000)
simulate('06','Cambiar transferencia',[2,5],6999,7000,{5:['transfer',1,2000,2]})
simulate('07','Reasignar gasto',[2,5],8500,5499,{2:['expense',2,1001]})
const pennies=Array.from({length:1000},(_,i)=>101+i)
const large={1:10000,2:5000,3:100000000001000,4:2000,5:0}
scenario('CUR-09','Depósito grande antes de mil céntimos',[18,...pennies],large)
scenario('CUR-10','Depósito grande después de mil céntimos',[...pennies,18],large)

