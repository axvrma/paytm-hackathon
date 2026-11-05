import type { Merchant, ScenarioInput, ScenarioResult } from '../types'
export const money=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n)
export const number=(n:number)=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(n)
const round=(n:number)=>Math.round((n+Number.EPSILON)*100)/100
export function evaluate(s:ScenarioInput):ScenarioResult {
  const units=Math.min(s.inventory,s.volume*(1+s.demand_change/100)), price=s.price*(1-s.discount/100)
  const revenue=units*price,gross=revenue-units*s.unit_cost,contribution=price-s.unit_cost
  return {units:round(units),revenue:round(revenue),gross_profit:round(gross),margin:revenue?round(gross/revenue*100):0,cash_requirement:round(s.inventory*s.unit_cost+s.staffing+s.marketing),inventory_exposure:round((s.inventory-units)*s.unit_cost),break_even:contribution>0?round((s.staffing+s.marketing)/contribution):null,operating_profit:round(gross-s.staffing-s.marketing)}
}
export function baseline(m:Merchant):ScenarioInput {
  const volume=m.transactions.slice(-7).reduce((n,t)=>n+t.orders,0)
  return {volume,price:m.unit_price,unit_cost:m.unit_cost,inventory:m.inventory.reduce((n,i)=>n+i.units,0),discount:0,demand_change:0,staffing:m.fixed_costs,marketing:0}
}
export function metrics(m:Merchant) {
  const recent=m.transactions.slice(-7),previous=m.transactions.slice(-14,-7)
  const revenue=recent.reduce((n,t)=>n+t.revenue,0),orders=recent.reduce((n,t)=>n+t.orders,0),last=previous.reduce((n,t)=>n+t.revenue,0)
  const trend=last?(revenue/last-1)*100:0,margin=(m.unit_price-m.unit_cost)/m.unit_price*100
  const atRisk=m.inventory.filter(i=>i.units/i.daily_demand<Math.max(...m.suppliers.map(s=>s.lead_days))).length
  const components={revenue:Math.max(0,Math.min(100,50+trend*2)),margin:Math.max(0,Math.min(100,margin*2)),inventory:100*(1-atRisk/m.inventory.length),liquidity:Math.min(100,m.cash/Math.max(m.fixed_costs,1)*25),operations:Math.max(0,100-m.risks.length*15)}
  return {revenue,orders,aov:orders?revenue/orders:0,margin,trend,atRisk,components,score:Math.round(Object.values(components).reduce((a,b)=>a+b,0)/5)}
}
export function forecast(m:Merchant) {
  const last=new Date(m.transactions.at(-1)!.date+'T00:00:00Z')
  return Array.from({length:7},(_,i)=>{
    const date=new Date(last);date.setUTCDate(date.getUTCDate()+i+1)
    const matches=m.transactions.slice(-14).filter(t=>new Date(t.date+'T00:00:00Z').getUTCDay()===date.getUTCDay())
    const estimate=matches.reduce((n,t)=>n+t.revenue,0)/matches.length*m.seasonal_factor
    return {date:date.toISOString().slice(0,10),estimate:round(estimate),low:round(estimate*.8),high:round(estimate*1.2)}
  })
}
export function cashProjection(m:Merchant) {
  let cash=m.cash
  return forecast(m).map(f=>{cash+=f.estimate*(1-m.unit_cost/m.unit_price)-m.fixed_costs/7;return {...f,cash:round(cash)}})
}
