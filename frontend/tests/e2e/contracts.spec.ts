import { test, expect } from "@playwright/test";
import { reportSchema, resultSchema, merchantSchema } from "../../src/types";
import { evaluate, baseline } from "../../src/lib/engine";
import { z } from "zod";
test.skip(
  !process.env.E2E_API_BASE_URL,
  "Enable with E2E_API_BASE_URL and a running backend.",
);
test("Python responses satisfy frontend schemas and equations", async ({
  request,
}) => {
  const origin = process.env.E2E_API_BASE_URL!,
    headers = { "X-Demo-Session": crypto.randomUUID() };
  const response = await request.get(origin + "/api/v1/merchants/demo"),
    merchants = z.array(merchantSchema).parse(await response.json());
  for (const merchant of merchants) {
    const analysis = await request.post(origin + "/api/v1/diagnostics", {
      headers,
      data: { merchant, mode: "demo" },
    });
    expect(analysis.status()).toBe(200);
    const report = reportSchema.parse(await analysis.json());
    expect(report.merchant_id).toBe(merchant.id);
    expect(report.agents).toHaveLength(6);
    const s = baseline(merchant),
      result = await request.post(origin + "/api/v1/scenarios/evaluate", {
        data: s,
      });
    expect(resultSchema.parse(await result.json())).toEqual(evaluate(s));
  }
});
