import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import cases from '../../tests/scenario-cases.json'
import fixture from '../data/merchants.json'
import { merchantSchema, reportSchema, scenarioSchema } from '../types'
import { baseline, evaluate, forecast, metrics } from './engine'
import { runLocal } from '../services/demo'
const merchants=z.array(merchantSchema).parse(fixture)
describe('deterministic model',()=>{
  for(const c of cases)it(c.name,()=>{expect(evaluate(scenarioSchema.parse(c.input))).toEqual(c.expected)})
  it('uses distinct, internally consistent merchant history',()=>{
    for(const m of merchants){const v=metrics(m);expect(v.aov).toBe(m.unit_price);expect(baseline(m).volume).toBe(v.orders);expect(v.score).toBeGreaterThanOrEqual(0);expect(v.score).toBeLessThanOrEqual(100)}
    expect(new Set(merchants.map(m=>metrics(m).revenue)).size).toBe(4)
  })
  it('models matching weekdays with declared sensitivity',()=>{const m=merchants[0],f=forecast(m);expect(f).toHaveLength(7);expect(f[0].date).toBe('2026-11-02');const expected=(m.transactions[14].revenue+m.transactions[21].revenue)/2*m.seasonal_factor;expect(f[0].estimate).toBeCloseTo(expected,2);expect(f.every(r=>r.low<=r.estimate&&r.estimate<=r.high)).toBe(true)})
  it('executes six agents and grounds every recommendation',async()=>{const seen:string[]=[];const result=await runLocal(merchants[1],new AbortController().signal,a=>seen.push(a.id));expect(seen).toHaveLength(6);expect(reportSchema.safeParse(result).success).toBe(true);const refs=result.agents.flatMap(a=>a.observations.map(o=>o.id));expect(result.recommendations.every(r=>r.evidence.every(e=>refs.includes(e)))).toBe(true);const again=await runLocal(merchants[1],new AbortController().signal,()=>{});expect(again.recommendations).toEqual(result.recommendations)})
  it('cancels stale local diagnostics',async()=>{const c=new AbortController();c.abort();await expect(runLocal(merchants[0],c.signal,()=>{})).rejects.toThrow('Cancelled')})
})
