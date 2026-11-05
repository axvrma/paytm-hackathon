import { z } from "zod";
export const merchantSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  location: z.string(),
  hours: z.string(),
  unit_price: z.number().positive(),
  unit_cost: z.number().nonnegative(),
  cash: z.number().nonnegative(),
  fixed_costs: z.number().nonnegative(),
  weekend_lift: z.number(),
  weather: z.enum(["rain", "heat", "mild"]),
  seasonal_factor: z.number(),
  demand_trend: z.string(),
  risks: z.array(z.string()),
  transactions: z
    .array(
      z.object({ date: z.string(), orders: z.number(), revenue: z.number() }),
    )
    .min(14),
  inventory: z
    .array(
      z.object({
        name: z.string(),
        units: z.number(),
        daily_demand: z.number().positive(),
        unit_cost: z.number(),
        expiry_days: z.number().nullable(),
      }),
    )
    .min(1),
  suppliers: z
    .array(
      z.object({
        name: z.string(),
        lead_days: z.number(),
        price_change: z.number(),
      }),
    )
    .min(1),
  categories: z.record(z.string(), z.number()),
});
export type Merchant = z.infer<typeof merchantSchema>;
export const scenarioSchema = z.object({
  volume: z.number().min(0).max(1e7),
  price: z.number().positive().max(1e6),
  unit_cost: z.number().min(0).max(1e6),
  inventory: z.number().min(0).max(1e7),
  discount: z.number().min(0).max(90),
  demand_change: z.number().min(-100).max(200),
  staffing: z.number().min(0).max(1e8),
  marketing: z.number().min(0).max(1e8),
});
export type ScenarioInput = z.infer<typeof scenarioSchema>;
export const resultSchema = z.object({
  units: z.number(),
  revenue: z.number(),
  gross_profit: z.number(),
  margin: z.number(),
  cash_requirement: z.number(),
  inventory_exposure: z.number(),
  break_even: z.number().nullable(),
  operating_profit: z.number(),
});
export type ScenarioResult = z.infer<typeof resultSchema>;
export const recommendationSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  priority: z.enum(["High", "Medium", "Low"]),
  summary: z.string(),
  steps: z.array(z.string()),
  impact: z.string(),
  impact_type: z.enum(["Modeled estimate", "Illustrative example"]),
  assumptions: z.array(z.string()),
  evidence: z.array(z.string()),
  reasoning: z.string(),
  downside: z.string(),
  alternative: z.string(),
  contingency: z.string(),
  evidence_quality: z.enum(["synthetic", "limited"]),
});
export type Recommendation = z.infer<typeof recommendationSchema>;
export const agentSchema = z.object({
  id: z.string(),
  name: z.string(),
  purpose: z.string(),
  input_summary: z.string(),
  source: z.string(),
  status: z.enum(["completed", "failed", "fallback"]),
  observations: z.array(
    z.object({
      id: z.string(),
      text: z.string(),
      kind: z.enum(["synthetic", "modeled", "assumption"]),
    }),
  ),
  evidence_quality: z.enum(["synthetic", "limited"]),
  timestamp: z.string(),
  latency_ms: z.number(),
  errors: z.array(z.string()),
  output: z.string(),
});
export type Agent = z.infer<typeof agentSchema>;
export const reportSchema = z.object({
  id: z.string(),
  merchant_id: z.string(),
  timestamp: z.string(),
  agents: z.array(agentSchema),
  recommendations: z.array(recommendationSchema),
  conflicts: z.array(z.string()),
  mode: z.enum(["demo", "ai", "fallback"]),
  disclosure: z.string(),
});
export type Report = z.infer<typeof reportSchema>;
export const statuses = [
  "Suggested",
  "Planned",
  "In Progress",
  "Completed",
  "Dismissed",
] as const;
export const actionSchema = z.object({
  id: z.string(),
  merchant_id: z.string(),
  title: z.string().min(1).max(120),
  description: z.string().max(2000),
  priority: z.enum(["High", "Medium", "Low"]),
  category: z.string(),
  owner: z.string().max(80),
  target_date: z.string(),
  recommendation_id: z.string().nullable(),
  status: z.enum(statuses),
  notes: z.string().max(4000),
  completed_at: z.string().nullable(),
  history: z.array(z.string()),
});
export type Action = z.infer<typeof actionSchema>;
export const eventSchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  title: z.string(),
  category: z.string(),
  severity: z.string(),
  metric: z.string(),
  action: z.string(),
  evidence: z.string(),
  source: z.literal("Simulated Event"),
});
export type BusinessEvent = z.infer<typeof eventSchema>;
export const savedScenarioSchema = z.object({
  id: z.string(),
  merchant_id: z.string(),
  name: z.string().min(1).max(80),
  input: scenarioSchema,
});
export type SavedScenario = z.infer<typeof savedScenarioSchema>;
