import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { z } from "zod";
import { merchants } from "../data/merchants";
import { resetWorkspaceSession } from "../services/api";
import {
  actionSchema,
  merchantSchema,
  reportSchema,
  savedScenarioSchema,
  type Action,
  type Merchant,
  type Report,
  type SavedScenario,
} from "../types";
const stateSchema = z.object({
  version: z.literal(2),
  reset_count: z.number().default(0),
  merchant_id: z.string(),
  theme: z.enum(["dark", "light"]),
  reports: z.array(reportSchema).max(40),
  actions: z.array(actionSchema).max(250),
  scenarios: z.array(savedScenarioSchema).max(100),
  overrides: z.record(z.string(), merchantSchema),
  dismissed: z.array(z.string()),
});
type State = z.infer<typeof stateSchema>;
const initial: State = {
  version: 2,
  reset_count: 0,
  merchant_id: "grocery",
  theme: "dark",
  reports: [],
  actions: [],
  scenarios: [],
  overrides: {},
  dismissed: [],
};
const KEY = "business-shield-v2";
function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? stateSchema.parse(JSON.parse(raw)) : initial;
  } catch {
    return initial;
  }
}
type Context = {
  state: State;
  merchant: Merchant;
  selectMerchant: (id: string) => void;
  toggleTheme: () => void;
  addReport: (r: Report) => void;
  addAction: (data: Partial<Action> & { title: string }) => void;
  updateAction: (a: Action) => void;
  deleteAction: (id: string) => void;
  saveScenario: (s: SavedScenario) => void;
  deleteScenario: (id: string) => void;
  dismiss: (id: string) => void;
  reset: () => void;
  updateMerchant: (m: Merchant) => void;
  notice: string;
  notify: (s: string) => void;
};
const Context = createContext<Context | null>(null);
export function Provider({ children }: { children: ReactNode }) {
  const [state, set] = useState(read),
    [notice, notify] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      queueMicrotask(() =>
        notify(
          "Browser storage is unavailable. Changes will last for this visit only.",
        ),
      );
    }
    document.documentElement.dataset.theme = state.theme;
  }, [state]);
  const merchant =
    state.overrides[state.merchant_id] ||
    merchants.find((m) => m.id === state.merchant_id) ||
    merchants[0];
  const value: Context = {
    state,
    merchant,
    notice,
    notify,
    selectMerchant: (id) => set((s) => ({ ...s, merchant_id: id })),
    toggleTheme: () =>
      set((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" })),
    addReport: (r) =>
      set((s) => ({ ...s, reports: [r, ...s.reports].slice(0, 40) })),
    addAction: (data) => {
      const now = new Date().toISOString();
      const action = actionSchema.parse({
        id: crypto.randomUUID(),
        merchant_id: merchant.id,
        description: "",
        priority: "Medium",
        category: "Operations",
        owner: "Store owner",
        target_date: "",
        recommendation_id: null,
        status: "Planned",
        notes: "",
        history: [`${now}: Created`],
        ...data,
        completed_at:
          data.status === "Completed" ? data.completed_at || now : null,
      });
      set((s) => ({ ...s, actions: [action, ...s.actions].slice(0, 250) }));
      notify("Action added to your local workspace.");
    },
    updateAction: (a) => {
      const updated = {
        ...a,
        completed_at:
          a.status === "Completed"
            ? a.completed_at || new Date().toISOString()
            : null,
        history: [
          ...a.history,
          `${new Date().toISOString()}: Updated · ${a.status}`,
        ],
      };
      set((s) => ({
        ...s,
        actions: s.actions.map((old) => (old.id === a.id ? updated : old)),
      }));
    },
    deleteAction: (id) =>
      set((s) => ({ ...s, actions: s.actions.filter((a) => a.id !== id) })),
    saveScenario: (item) => {
      set((s) => ({
        ...s,
        scenarios: [item, ...s.scenarios.filter((x) => x.id !== item.id)].slice(
          0,
          100,
        ),
      }));
      notify("Scenario saved locally.");
    },
    deleteScenario: (id) =>
      set((s) => ({ ...s, scenarios: s.scenarios.filter((x) => x.id !== id) })),
    dismiss: (id) =>
      set((s) => ({
        ...s,
        dismissed: [...new Set([...s.dismissed, `${merchant.id}:${id}`])],
      })),
    updateMerchant: (m) => {
      set((s) => ({
        ...s,
        overrides: { ...s.overrides, [m.id]: m },
        reports: s.reports.filter((r) => r.merchant_id !== m.id),
        dismissed: s.dismissed.filter((id) => !id.startsWith(m.id + ":")),
      }));
      notify(
        "Merchant assumptions updated. Previous analyses cleared; run diagnostics to refresh the evidence.",
      );
    },
    reset: () => {
      resetWorkspaceSession();
      set({
        ...initial,
        theme: state.theme,
        reset_count: state.reset_count + 1,
      });
      notify("Demo reset. All local changes cleared.");
    },
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
// Shared application state hook; separate provider avoids exporting mutable singleton state.
// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing provider");
  return value;
}
