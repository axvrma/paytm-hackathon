import type { Agent, Merchant, Recommendation, Report } from "../types";
export const agentNames = [
  "Spatial Scout",
  "Temporal Scout",
  "Climate Scout",
  "Macro-Economics Scout",
  "Master Synthesizer",
  "Adversarial Agent",
];
const ids = [
  "spatial",
  "temporal",
  "climate",
  "macro",
  "synthesizer",
  "adversarial",
];
export function scout(index: number, m: Merchant): Agent {
  const text = [
    `${m.location}: catchment and competitor density are unverified. Validate demand before expanding inventory.`,
    `${m.transactions.slice(-7).reduce((n, t) => n + t.orders, 0)} orders in the final 7 synthetic days. Weekend demand assumption: +${Math.round(m.weekend_lift * 100)}%. Hours: ${m.hours}.`,
    `${m.weather} weather scenario; test demand sensitivity. No live weather provider is connected.`,
    `Largest supplier cost change in the fixture: ${Math.max(...m.suppliers.map((s) => s.price_change))}%. Test margin sensitivity before placing an order.`,
  ][index];
  return {
    id: ids[index],
    name: agentNames[index],
    purpose: [
      "Location and catchment assumptions",
      "Store-specific demand patterns",
      "Weather scenario sensitivity",
      "Supplier cost and margin pressure",
    ][index],
    input_summary: `${m.name} · ${m.category}`,
    source: "Synthetic merchant fixture",
    status: "completed",
    observations: [
      {
        id: `${ids[index]}-1`,
        text,
        kind: index === 0 || index === 2 ? "assumption" : "synthetic",
      },
    ],
    evidence_quality: "synthetic",
    timestamp: new Date().toISOString(),
    latency_ms: 0,
    errors: [],
    output: text,
  };
}
export function synthesize(m: Merchant): Recommendation[] {
  const rows = [
    {
      id: "stock",
      title: "Review the next replenishment",
      category: "Inventory",
      priority: "High" as const,
      summary:
        "Use cover days and supplier lead times to prioritize a small replenishment.",
      steps: [
        "Count the lowest-cover category.",
        "Confirm supplier availability and lead time.",
        "Model a staged order in the Decision Lab.",
      ],
      evidence: ["temporal-1", "spatial-1"],
      assumption: "Demand may be lower than the synthetic history suggests.",
      downside: "A larger order could tie up cash in slow stock.",
      alternative: "Use a smaller trial order.",
      contingency: "Stage the order and review sell-through after two days.",
    },
    {
      id: "margin",
      title: "Protect your contribution margin",
      category: "Margins",
      priority: "High" as const,
      summary: `Test the fixture’s ${Math.max(...m.suppliers.map((s) => s.price_change))}% supplier cost increase before accepting new terms.`,
      steps: [
        "Compare two supplier quotes.",
        "Model a cost increase without changing prices.",
        "Set a minimum contribution margin for the order.",
      ],
      evidence: ["macro-1"],
      assumption: "Supplier changes are hypothetical fixture inputs.",
      downside: "Increasing retail prices may reduce demand.",
      alternative: "Reduce the order or negotiate delivery frequency.",
      contingency:
        "Keep a second supplier option and avoid an untested price increase.",
    },
    {
      id: "demand",
      title: "Plan a measured demand experiment",
      category: "Demand",
      priority: "Medium" as const,
      summary:
        "Compare a small promotion with your current plan before committing inventory or marketing spend.",
      steps: [
        "Choose a single category and seven-day test.",
        "Compare the discount against a demand increase.",
        "Define a stop condition if contribution falls.",
      ],
      evidence: ["temporal-1", "climate-1"],
      assumption: "Weather and incremental demand are unverified assumptions.",
      downside: "A promotion may grow revenue while reducing gross profit.",
      alternative: "Test a display change without a discount.",
      contingency:
        "Cap marketing spend and stop the offer if contribution declines.",
    },
  ];
  return rows.map(({ assumption, ...r }) => ({
    ...r,
    impact:
      "Insufficient data for a verified financial impact. Compare assumptions in the Decision Lab.",
    impact_type: "Illustrative example",
    assumptions: [assumption],
    reasoning:
      "Derived from the cited scenario observations; review the assumptions before acting.",
    evidence_quality: r.evidence.length === 1 ? "limited" : "synthetic",
  }));
}
function challenge(item: Recommendation): [string, string] {
  const context = (item.category + " " + item.title).toLowerCase();
  if (["inventory", "stock", "replenish"].some((w) => context.includes(w)))
    return [
      "A larger order can tie up cash if demand falls or the supplier delivers late.",
      "Stage the purchase, confirm delivery dates, and review sell-through before the next order.",
    ];
  if (["margin", "cost", "supplier"].some((w) => context.includes(w)))
    return [
      "A retail price increase may reduce demand; a cheaper supplier may introduce delivery risk.",
      "Compare contribution at lower demand, retain a backup quote, and trial the terms before committing.",
    ];
  if (
    ["demand", "promotion", "discount", "sales"].some((w) =>
      context.includes(w),
    )
  )
    return [
      "A promotion can increase revenue while reducing gross profit if the demand response is too small.",
      "Cap the test budget, compare a no-discount alternative, and stop if contribution declines.",
    ];
  return [
    "The proposal depends on unverified assumptions and may create costs before the benefit is known.",
    "Validate the evidence, set a small commitment limit, and retain the baseline as a fallback.",
  ];
}
export async function runLocal(
  m: Merchant,
  signal: AbortSignal,
  onAgent: (a: Agent) => void,
): Promise<Report> {
  const check = () => {
    if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
  };
  const agents = await Promise.all(
    [0, 1, 2, 3].map(async (index) => {
      check();
      const start = performance.now();
      const a = scout(index, m);
      a.latency_ms = Math.round((performance.now() - start) * 100) / 100;
      onAgent(a);
      return a;
    }),
  );
  check();
  const start = performance.now(),
    recommendations = synthesize(m);
  const master: Agent = {
    id: "synthesizer",
    name: agentNames[4],
    purpose: "Ground and prioritize recommendations",
    input_summary: "4 scout observations",
    source: "Deterministic synthesis",
    status: "completed",
    observations: [],
    evidence_quality: "synthetic",
    timestamp: new Date().toISOString(),
    latency_ms: Math.round((performance.now() - start) * 100) / 100,
    errors: [],
    output: `${recommendations.length} validated recommendations`,
  };
  onAgent(master);
  agents.push(master);
  const riskStart = performance.now();
  for (const r of recommendations) {
    [r.downside, r.contingency] = challenge(r);
  }
  const risk: Agent = {
    ...master,
    id: "adversarial",
    name: agentNames[5],
    latency_ms: Math.round((performance.now() - riskStart) * 100) / 100,
    purpose: "Challenge the actual proposed decisions",
    input_summary: `${recommendations.length} proposed recommendations`,
    source: "Deterministic risk rules",
    observations: recommendations.map((r) => ({
      id: `adversarial-${r.id}`,
      text: `${r.title}: ${r.downside} Contingency: ${r.contingency}`,
      kind: "assumption",
    })),
    evidence_quality: "limited",
    output:
      "Each proposal independently reviewed for downside, alternative and contingency.",
  };
  onAgent(risk);
  agents.push(risk);
  check();
  return {
    id: crypto.randomUUID(),
    merchant_id: m.id,
    timestamp: new Date().toISOString(),
    agents,
    recommendations,
    conflicts: [
      "Stronger modeled demand may support more stock, while supplier cost pressure and unverified weather favor a smaller commitment.",
    ],
    mode: "demo",
    disclosure:
      "Synthetic inputs. Advisory only. Deterministic rules; no AI provider invoked.",
  };
}
