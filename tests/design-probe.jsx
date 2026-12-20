import React from 'react'
import {createRoot} from 'react-dom/client'
import {Bank} from '@/assets/icons'
import {Icon} from '@/components/ui'
import TransactionItem from '@/pages/dashboard/components/TransactionItem'
import {mockTransactions} from '@/mocks/transactions.mock'
import {mockBankAccounts} from '@/mocks/bank-accounts.mock'
const node=document.createElement('div')
node.id='probe'
node.style.cssText='position:fixed;inset:0;background:white;z-index:9999;color:#2563eb;padding:12px;overflow:auto'
document.body.append(node)
createRoot(node).render(<>
<section style={{display:'flex'}}><Icon icon={Bank} className="size-5"/>currentColor</section>
<section style={{display:'flex'}}><Icon icon={Bank} className="size-5" backgroundClassName={'bg-'+'income-soft'} color="var(--color-income)"/>var()</section>
{['income','expense','transfer','deposit','withdrawal'].map(type=><section key={type}><TransactionItem accounts={mockBankAccounts} transaction={mockTransactions.find(t=>t.type===type)}/></section>)}
</>)
