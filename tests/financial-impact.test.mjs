import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { arch, release, platform } from 'node:os'

// Resolve the project's TypeScript imports without changing the application.
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith('@/')) spec = new URL('../src/' + spec.slice(2), import.meta.url).href
    if ((spec.startsWith('file:') || spec.startsWith('.')) && !spec.endsWith('.ts')) spec += '.ts'
    if (spec.startsWith('dayjs/')) spec += '.js'
    return next(spec, ctx)
  }
})
const { mockUsers: users } = await import('@/mocks/users.mock')
const { mockTransactions: transactions } = await import('@/mocks/transactions.mock')
const { mockBankAccounts: accounts } = await import('@/mocks/bank-accounts.mock')
const { getTransactionImpact: impact, getAccountBalance: balance, getBalancesByCurrency: balances } = await import('@/utils/bank-account')
const { isIncome, isExpense, getTotalIncome, getTotalExpenses, getNetBalance, getAccountTransactions, getUserTransactions } = await import('@/utils/transaction')

const bank = 'src/utils/bank-account.ts'
const tx = 'src/utils/transaction.ts'
const refs = [bank,tx,'src/types/transaction.types.ts','src/types/bank-account.types.ts',
  ...['users','transactions','bank-accounts'].map(n=>'src/mocks/'+n+'.mock.ts')]
const hashes = () => Object.fromEntries(refs.map(f=>[f,createHash('sha256').update(readFileSync(f)).digest('hex')]))
const initial = hashes()
const source = structuredClone({users,accounts,transactions})
const cases = []
const date = '2026-12-10T15:00:00Z'
const make = (type,amount,id=1) => ({id,type,amount,accountId:1,date,description:'Test',...(type==='transfer'?{destinationAccountId:2}:{})})
const totals = list => [getTotalIncome(list),getTotalExpenses(list),getNetBalance(list)]
const stats = tx+':19-46'
const core = bank+':10-39'
const regression = bank+':41-79, '+tx+':49-61,114-123'
const json = (x,n) => JSON.stringify(x,(_,v)=>v===undefined?'undefined':typeof v==='number'&&!Number.isFinite(v)?String(v):v,n)
function compare(actual,expected,scale=0) {
  if (typeof expected==='number') {
    const tolerance = Math.min(0.0001,Math.max(1e-9,Math.max(scale,Math.abs(expected))*Number.EPSILON*8))
    assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<=tolerance,actual+' ≠ '+expected)
  } else if (Array.isArray(expected)) {
    assert.equal(actual.length,expected.length)
    expected.forEach((v,i)=>compare(actual[i],v))
  } else assert.deepStrictEqual(actual,expected)
}
function check(id,location,input,expected,act,observation=null) {
  test(id,()=>{
    // Arrange
    const before=structuredClone(input)
    const record={id,location,input:before,expected,observation,status:'fallido',error:null}
    cases.push(record)
    try {
      // Act
      record.actual=act(input)
      // Assert
      assert.deepStrictEqual(input,before)
      if (id.startsWith('IND-')) {
        compare(record.actual.slice(0,2),expected.slice(0,2))
        compare(record.actual[2],expected[2],Math.max(expected[0],expected[1]))
        assert.equal(cents(record.actual[2]),cents(expected[2]))
      } else if (!observation) compare(record.actual,expected)
      record.status=observation?'observado':'aprobado'
    } catch(error) {
      record.error=error.message
      throw error
    }
  })
}
// Independent reference in integer cents, before exercising the production calculations.
check('REF-01','src/mocks/*.mock.ts:3',[36,6,3],[36,6,3],()=>[transactions.length,accounts.length,users.length])
const expectedBalances=[3045.10,1004.70,705.01,800,3594.50,590.01]
const reference=[
  [1,'PEN',18,4849.8,3330,780.2,2549.8],[1,'USD',6,705.01,450,94.99,355.01],
  [2,'PEN',7,3594.5,3450,1205.5,2244.5],[2,'USD',5,590.01,200,79.99,120.01],
  [3,'PEN',0,0,0,0,0],[3,'USD',0,0,0,0,0]
]
const cents=n=>Math.round(n*100)
const ledger=new Map(accounts.map(a=>[a.id,cents(a.initialBalance)]))
for(const t of transactions){
  const amount=cents(t.amount)
  ledger.set(t.accountId,ledger.get(t.accountId)+amount*({income:1,expense:-1,deposit:1,withdrawal:-1,transfer:-1}[t.type]))
  if(t.type==='transfer')ledger.set(t.destinationAccountId,ledger.get(t.destinationAccountId)+amount)
}
check('REF-02','src/mocks/*.mock.ts:3','Cuentas 1–6 y movimientos originales',expectedBalances,()=>[...ledger.values()].map(v=>v/100))
for(const [uid,currency,count,total,inc,exp,net] of reference){
  const selected=accounts.filter(a=>a.userId===uid&&a.currency===currency)
  const list=transactions.filter(t=>selected.some(a=>a.id===t.accountId))
  check('REF-'+uid+currency,'src/mocks/*.mock.ts:3',list.map(t=>t.id),[count,total,inc,exp,net],()=>{
    const sum=type=>list.reduce((s,t)=>s+(t.type===type?cents(t.amount):0),0)
    const i=sum('income'),e=sum('expense')
    return [list.length,selected.reduce((s,a)=>s+ledger.get(a.id),0)/100,i/100,e/100,(i-e)/100]
  })
}
const rules=[
  ['income',1,0,true,false],['expense',-1,0,false,true],['deposit',1,0,false,false],
  ['withdrawal',-1,0,false,false],['transfer',-1,1,false,false]
]
for(const [type,sign,credit,income,expense] of rules) {
  for(const value of [100,12.34,0.01,9876543210.98]) {
    check('IMP-'+type+'-'+value,core+', '+stats,make(type,value),
      [sign*value,credit*value,0,income,expense],t=>[impact(t,1),impact(t,2),impact(t,4),isIncome(t),isExpense(t)])
  }
}
const sets=[
 ['empty',[],[0,0,0]],['income',[['income',125]],[125,0,125]],['expense',[['expense',99]],[0,99,-99]],
 ['cash',[['deposit',250],['withdrawal',75]],[0,0,0]],
 ['transfers',[['transfer',150],['transfer',5.05]],[0,0,0]],
 ['mixed',[['income',120.50],['expense',12.35],['deposit',1000],['withdrawal',25],['transfer',5]],[120.5,12.35,108.15]],
 ['negative',[['expense',80],['income',10]],[10,80,-70]],
 ['zero',[['income',49.99],['expense',49.99]],[49.99,49.99,0]],
 ['float',[['income',0.1],['income',0.2],['expense',0.3]],[0.3,0.3,0]],
 ['large',[['income',9876543210.98],['expense',9876543210.97]],[9876543210.98,9876543210.97,0.01]]
]
for(const [key,items,want] of sets){
  const list=items.map(([type,v],i)=>make(type,v,i+1))
  check('IND-'+key,stats,list,want,totals)
  if (key === 'large') {
    // Independent integer oracle. Object comparison in check() is strict.
    const expectedCents = 987654321098 - 987654321097
    check('NET-large', tx+':28-58', list, {
      income: 9876543210.98, expense: 9876543210.97, net: 0.01, netCents: expectedCents
    }, transactions => {
      const [income, expense, net] = totals(transactions)
      return { income, expense, net, netCents: net * 100 }
    })
  } else {
    check('NET-'+key,tx+':43-47',list,true,l=>getNetBalance(l)===getTotalIncome(l)-getTotalExpenses(l))
  }
}
for(const value of [0.01,250.35,500]){
  const pair=accounts.slice(0,2)
  check('INV-transfer-'+value,regression,[make('transfer',value)],[1500,1,1,1],l=>[
    balances(pair,l).PEN,getUserTransactions(l,pair).length,...pair.map(a=>getAccountTransactions(l,a.id).length)])
}
check('INV-neutral',stats,[make('income',3),make('expense',2,2),make('deposit',999,3),make('withdrawal',999,4)],[3,2,1],totals)
for(const [uid,n,k] of [[1,24,4],[2,12,2],[3,0,0]]){
  const own=accounts.filter(a=>a.userId===uid)
  check('USR-'+uid,regression,{uid,ids:own.map(a=>a.id)},[k,n,true,true],()=>{
    const rows=getUserTransactions(transactions,own)
    return [own.length,rows.length,rows.every(t=>own.some(a=>a.id===t.accountId)),new Set(rows.map(t=>t.id)).size===n]
  })
  for(const [,currency,count,total,inc,exp,net] of reference.filter(r=>r[0]===uid)){
    const all=getUserTransactions(transactions,own)
    const selected=all.filter(t=>own.some(a=>a.id===t.accountId&&a.currency===currency))
    check('REG-'+uid+currency,stats+', '+regression,selected.map(t=>t.id),[count,total,inc,exp,net],
      ()=>[selected.length,balances(own,all)[currency],...totals(selected)])
  }
}
for(const a of accounts)check('ACC-'+a.id,regression,a,expectedBalances[a.id-1],x=>balance(x,transactions))
for(const t of transactions.filter(t=>t.type==='transfer')){
  const own=accounts.filter(a=>a.userId===1)
  check('INV-id-'+t.id,regression,t,[1,0,true],x=>[
    getUserTransactions(transactions,own).filter(y=>y.id===x.id).length,
    impact(x,x.accountId)+impact(x,x.destinationAccountId),
    x.accountId!==x.destinationAccountId&&[x.accountId,x.destinationAccountId].every(id=>own.some(a=>a.id===id&&a.currency==='PEN'))])
}
const transfer=make('transfer',15)
const invalid=[
 ['zero',make('income',0),'Pendiente','Definir si se acepta cero.'],
 ['negative',make('expense',-15),'Pendiente','Definir signo permitido y tratamiento de reversos.'],
 ['NaN',make('income',NaN),'Validación ausente','Valor no finito. Respuesta de rechazo por definir.'],
 ['Infinity',make('expense',Infinity),'Validación ausente','Valor no finito. Respuesta de rechazo por definir.'],
 ['missing-account',{...make('income',15),accountId:999},'Precondición','No existe la cuenta 999 en el catálogo.'],
 ['missing-destination',{...make('expense',15),type:'transfer'},'Precondición','Una transferencia requiere destino.'],
 ['same',{...transfer,destinationAccountId:1},'Precondición','Las cuentas deben ser distintas.'],
 ['other-user',{...transfer,destinationAccountId:5},'Precondición','Los titulares deben coincidir.'],
 ['other-currency',{...transfer,destinationAccountId:3},'Precondición','Las monedas deben coincidir.'],
 ['unknown',make('unrecognized',15),'Validación ausente','Tipo fuera de la unión TypeScript.'],
 ['overdraft',make('withdrawal',1001),'Pendiente','No hay política de sobregiro definida.']
]
for(const [key,t,kind,rule] of invalid){
  check('OBS-'+key,core+', '+stats+', src/types/transaction.types.ts:1-17',t,rule,x=>({
    source:impact(x,x.accountId),destination:x.destinationAccountId?impact(x,x.destinationAccountId):null,
    unrelated:impact(x,4),income:isIncome(x),expense:isExpense(x),totals:totals([x]),
    account1:balance(accounts[0],[x]),user1:balances(accounts.filter(a=>a.userId===1),[x])
  }),kind)
}
check('INV-immutable',core+', '+stats,'Objetos y arrays originales',true,()=>{
  assert.deepStrictEqual({accounts,users,transactions},source)
  assert.deepStrictEqual(initial,hashes())
  return true
})

after(()=>{
  const phase='2.6.5.2',dir='reports/'+phase
  const run=(cmd)=>{
    const r=spawnSync(cmd,{shell:true,encoding:'utf8',windowsHide:true})
    return {cmd,exit:r.status,output:(r.stdout+r.stderr).replace(/\x1b\[[0-9;]*[mK]/g,'').trim()}
  }
  const env={node:process.version,os:platform()+' '+release()+' '+arch(),npm:run('npm --version').output,commit:run('git rev-parse --short HEAD').output,branch:run('git branch --show-current').output,timezone:'America/Lima',utc:new Date().toISOString()}
  const commands=['git status -sb','npm ls vitest --depth=0','node --experimental-strip-types --test tests/financial-impact.test.mjs']
  const checks=['npm run build','npm run lint'].map(run)
  const status=Object.fromEntries(['aprobado','fallido','observado','bloqueado','no ejecutado'].map(s=>[s,cases.filter(c=>c.status===s).length]))
  const files=['tests/financial-impact.test.mjs',dir+'/report.md',dir+'/results.json']
  const functions=['getTransactionImpact','isIncome','isExpense','getTotalIncome','getTotalExpenses','getNetBalance']
  const helpers=['getAccountTransactions','getAccountBalance','getBalancesByCurrency','getUserTransactions']
  const objective='Validar impacto, clasificación e indicadores financieros con datos seleccionados, sin cambiar producción.'
  const notes=[
    'Primera ejecución con tolerancia basada solo en el resultado — 69 aprobados, 1 fallo IND-large y 11 observaciones. En src/utils/transaction.ts:46, 9876543210.98 menos 9876543210.97 produjo 0.010000228881835938. Esperado invariable 0.01. El umbral inicial de 1e-9 ignora la resolución binaria de ambos operandos (2^-19 ≈ 0.000001907). Segunda ejecución con criterio de escala para todos los netos IND y comprobación adicional de céntimos. Esta diferencia no cambia un céntimo.',
    'REF compara primero el libro independiente en céntimos con la referencia. ACC comprueba saldos individuales. USR devuelve cantidad de cuentas, movimientos, pertenencia e IDs únicos. REG y REF por moneda devuelven cantidad, saldo, ingresos, gastos y neto. Las entradas numéricas de esos grupos son IDs originales.',
    'IMP devuelve impactos sobre 1, 2 y 4, seguido de isIncome e isExpense. La cuenta 2 solo es destino en transferencias. IND y totals devuelven ingresos, gastos y neto. NET verifica la identidad. INV-transfer devuelve saldo combinado y conteos del usuario, origen y destino. INV-id verifica unicidad, suma de impactos y vínculo válido.',
    'Cada prueba comprueba la preservación de su entrada. INV-immutable contrasta arrays y objetos con copias profundas y hashes de archivos. Los indicadores reciben el conjunto previamente seleccionado. Se usan los mocks completos del período de referencia. No se evalúa el filtrado temporal.',
    'Tolerancia absoluta en unidades monetarias = min(0.0001, max(1e-9, 8 × EPSILON × escala)). Escala = magnitud esperada, ampliada para la resta IND al máximo de ingresos, gastos y magnitud del neto. Además se exige igualdad en céntimos en IND. Se guardan los valores brutos. NaN, Infinity y undefined se serializan como texto.',
    'Los casos OBS ejercitan entradas fuera de contrato o sin política. La columna esperado recoge la restricción o decisión pendiente. El ejecutor verifica inmutabilidad y registra la salida sin certificar su validez financiera. user1 muestra el efecto hipotético de pasar el dato sin validar. No se infiere comportamiento de la interfaz ni del backend.',
    'Sin pruebas visuales, autenticación ni persistencia. No se validaron exhaustivamente las funciones auxiliares. Las capturas no aplican. No se instalaron dependencias. El build regenera dist y cachés locales.'
  ]
  const findings=[
    ['Alta potencial','OBS-same, OBS-missing-destination',bank+':14-23','El origen se evalúa primero. Sin destino válido, se descuentan 15 sin contrapartida. Exigir destino distinto y existente antes del cálculo.'],
    ['Alta potencial','OBS-other-user, OBS-other-currency, OBS-missing-account',bank+':10-28','La función recibe IDs, sin catálogo. Con cuentas 1 y 5 se pierde saldo del usuario 1. Con 1 y 3 se restan PEN y se suman USD. Comprobar existencia, titularidad y moneda donde se disponga de ambas entidades.'],
    ['Alta potencial','OBS-NaN, OBS-Infinity, OBS-unknown',bank+':30-38, '+tx+':27-46','Los valores no finitos se propagan. Un tipo desconocido sale del switch sin retorno y el saldo pasa a NaN. Validar tipos e importes finitos en el límite de entrada antes de calcular.'],
    ['Media','OBS-zero, OBS-negative, OBS-overdraft',bank+':30-53, '+tx+':35-46','Un gasto negativo aumenta saldo y reduce gastos. Cero no cambia el saldo. El retiro de 1001 deja −1. Acordar políticas de signos, cero y sobregiro antes de exigir rechazo.'],
    ['Informativa','IND-float, IND-large',tx+':27-46','0.1 + 0.2 = '+(0.1+0.2)+'. La representación binaria y la resta de números próximos generan residuos. Conservar pruebas con tolerancia y acordar una política de precisión antes de cambiar producción.']
  ]
  for(const c of cases.filter(c=>c.status==='fallido'))findings.push(['Alta',c.id,c.location,c.error+' Revisar contra el oráculo independiente.'])
  if(checks[1].exit!==0)findings.push(['Media','Lint','Ver salida exacta de ESLint','Revisar las reglas y líneas indicadas por ESLint independientemente del impacto financiero.'])
  const summary=status.aprobado+' aprobados, '+status.fallido+' fallidos, '+status.observado+' observaciones independientes. '+(status.fallido?'Revisar discrepancias antes de aceptar la fase.':'Sin desviaciones detectadas en el dominio válido ensayado.')
  const report={firstRun:{passed:69,failed:1,observed:11,id:'IND-large',expected:0.01,actual:0.010000228881835938,tolerance:1e-9},phase,objective,summary,status,env,commands,checks,functions,helpers,files,initial,final:hashes(),notes,findings,cases}
  let md=['# CreditPlanet · '+phase+' · Impacto financiero',objective,summary,'## Entorno y evidencia',json(env),commands.map(s=>'- `'+s+'`').join('\n'),'## Alcance',refs.map(f=>'- '+f).join('\n'),'Funciones principales — '+functions.join(', '),'Apoyo para regresiones e invariantes — '+helpers.join(', '),...notes,'## Hallazgos y decisiones pendientes',...findings.map(([level,id,line,body])=>'**'+level+' · '+id+'**  \n'+line+'  \n'+body),'## Validación del proyecto',...checks.map(r=>'### '+r.cmd+' · salida '+r.exit+'\n\n~~~text\n'+r.output+'\n~~~'),'## Archivos creados',files.join(' · '),'## Matriz de ejecución'].join('\n\n')
  const cell=x=>json(x).replaceAll('|','&#124;')
  for(const [s,n] of Object.entries(status)){
    md+='\n\n### '+s+' · '+n+'\n'
    if(!n)continue
    md+='\n| ID | Entrada | Esperado | Obtenido | Estado | Fuente | Error |\n|---|---|---|---|---|---|---|\n'
    for(const c of cases.filter(x=>x.status===s))md+='| '+[c.id,cell(c.input),cell(c.expected),cell(c.actual),c.observation||s,c.location,c.error||'—'].join(' | ')+' |\n'
  }
  mkdirSync(dir,{recursive:true})
  writeFileSync(files[1],md+'\n')
  writeFileSync(files[2],json(report,2)+'\n')
})

