import fs from 'node:fs'
import {createServer} from 'vite'
const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'})
const rows=[]
try{
 const tx=await server.ssrLoadModule('/src/utils/transaction.ts')
 const bank=await server.ssrLoadModule('/src/utils/bank-account.ts')
 for(const n of [4,40,400]){
 const accounts=Array.from({length:n},(_,i)=>({id:i+1,name:'Cuenta '+i,userId:1,type:'Ahorros',currency:'PEN',initialBalance:10000}))
 const list=Array.from({length:10000},(_,i)=>({id:i+1,accountId:1+i%n,date:'2026-12-12T12:00:00Z',amount:1.01,type:'expense',description:'Data'}))
 for(let k=0;k<3;k++){
  const start=performance.now(),a=bank.getBalancesByCurrency(accounts,list)
  const rowsSum=accounts.reduce((s,x)=>s+Math.round(bank.getAccountBalance(x,list)*100),0)
  const count=accounts.reduce((s,x)=>s+tx.getRecentTransactions(tx.getAccountTransactions(list,x.id),1).length,0)
  rows.push({n,k,ms:performance.now()-start,actual:[Math.round(a.PEN*100),rowsSum,count],expected:[n*1000000-1010000,n*1000000-1010000,n]})
 }
 }
 fs.writeFileSync('reports/2.9/accounts-scale.json',JSON.stringify(rows))
 console.log(rows.map(x=>[x.n,x.ms]))
}finally{await server.close()}
