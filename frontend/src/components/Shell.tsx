import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  ChartNoAxesCombined,
  ChevronDown,
  CircleHelp,
  FlaskConical,
  LayoutDashboard,
  ListChecks,
  MapPin,
  Menu,
  Moon,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sun,
  X,
  FileText,
} from "lucide-react";
import { useApp } from "../app/state";
import { merchants } from "../data/merchants";
import { backendConfigured } from "../services/api";
import { Badge, Brand, Modal } from "./ui";
const nav = [
  ["/app", "Overview", LayoutDashboard],
  ["/app/intelligence", "Intelligence", ChartNoAxesCombined],
  ["/app/decisions", "Decision Lab", FlaskConical],
  ["/app/actions", "Action Center", ListChecks],
  ["/app/reports", "Reports", FileText],
  ["/story", "About the Project", CircleHelp],
] as const;
export default function Shell() {
  const {
      state,
      merchant,
      selectMerchant,
      toggleTheme,
      reset,
      notice,
      notify,
      updateMerchant,
    } = useApp(),
    [mobile, setMobile] = useState(false),
    [settings, setSettings] = useState(false),
    [resetOpen, showReset] = useState(false),
    [mode, setMode] = useState<"demo" | "ai">("demo"),
    [token, setToken] = useState("");
  const location = useLocation(),
    latest = state.reports.find((r) => r.merchant_id === merchant.id);
  return (
    <div className="app-shell">
      <aside
        className={`sidebar ${mobile ? "mobile-open" : ""}`}
        aria-label="Workspace navigation"
      >
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-button mobile-only"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X size={20} />
          </button>
        </div>
        <span className="sidebar-label">WORKSPACE</span>
        <nav>
          {nav.map(([to, label, Icon]) => (
            <NavLink
              end={to === "/app"}
              key={to}
              to={to}
              onClick={() => setMobile(false)}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "Decision Lab" && <span className="nav-new">LAB</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-note">
            <span className="row">
              <ShieldCheck size={17} />
              <strong>Your private demo</strong>
            </span>
            <p>
              Fictional business. Real decisions.
              <br />
              Changes stay in this browser.
            </p>
            <button
              onClick={(e) => {
                e.currentTarget.focus();
                showReset(true);
              }}
              className="text-link"
            >
              <RotateCcw size={13} /> Reset Demo
            </button>
          </div>
          <a
            className="creator"
            href="https://axvrma.com"
            target="_blank"
            rel="noreferrer"
          >
            <span className="avatar">AV</span>
            <span>
              Abhishek Verma<small>CREATOR & ENGINEER</small>
            </span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </aside>
      {mobile && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation overlay"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="workspace">
        <header className="topbar">
          <button
            className="icon-button mobile-only"
            aria-label="Open navigation"
            aria-expanded={mobile}
            onClick={() => setMobile(true)}
          >
            <Menu size={22} />
          </button>
          <div className="merchant-control">
            <span className="store-avatar">
              {merchant.name
                .split(" ")
                .map((s) => s[0])
                .slice(0, 2)
                .join("")}
            </span>
            <label>
              <span className="tiny muted">YOUR BUSINESS</span>
              <select
                aria-label="Select merchant"
                value={merchant.id}
                onChange={(e) => selectMerchant(e.target.value)}
              >
                {merchants.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} · {m.category}
                  </option>
                ))}
              </select>
            </label>
            <ChevronDown size={14} />
          </div>
          <span className="top-location">
            <MapPin size={14} />
            {merchant.location}
          </span>
          <div className="topbar-right">
            <Badge tone="accent">
              {mode === "demo" ? "Demo Mode" : "AI Mode"}
            </Badge>
            <span className="analysis-status">
              <span className="status-dot" />
              {latest ? "Analysis ready" : "Ready to analyze"}
            </span>
            <button
              className="icon-button"
              aria-label="Toggle theme"
              onClick={toggleTheme}
            >
              {state.theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="icon-button"
              aria-label="Settings"
              onClick={(e) => {
                e.currentTarget.focus();
                setSettings(true);
              }}
            >
              <Settings2 size={18} />
            </button>
          </div>
        </header>
        <div className="workspace-breadcrumb">
          <span>Workspace</span>
          <span>/</span>
          <strong>
            {nav.find((n) => n[0] === location.pathname)?.[1] || "Overview"}
          </strong>
          <span className="breadcrumb-right">
            <Activity size={12} /> LOCAL DEMO · SYNTHETIC DATA
          </span>
        </div>
        <main id="main-content" className="workspace-main">
          <Outlet
            key={`${merchant.id}-${location.pathname}-${state.reset_count}`}
            context={{ mode, token }}
          />
        </main>
        <footer className="workspace-footer">
          <span>
            Business Shield 2.0{" "}
            <span className="muted">/ Your AI Virtual COO</span>
          </span>
          <span>Advisory insights. Human decisions.</span>
        </footer>
      </div>
      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => notify("")}
          >
            <X size={15} />
          </button>
        </div>
      )}
      {resetOpen && (
        <Modal
          title="Reset your demo workspace?"
          onClose={() => showReset(false)}
        >
          <p>
            This clears your local analyses, saved scenarios, merchant edits and
            action history. You’ll return to the original grocery demo.
          </p>
          <div className="row">
            <button className="button" onClick={() => showReset(false)}>
              Keep my work
            </button>
            <button
              className="button primary"
              onClick={() => {
                reset();
                showReset(false);
              }}
            >
              Reset Demo
            </button>
          </div>
        </Modal>
      )}
      {settings && (
        <Modal title="Workspace settings" onClose={() => setSettings(false)}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                price = Number(f.get("price")),
                cost = Number(f.get("cost")),
                cash = Number(f.get("cash")),
                factor = Number(f.get("factor")),
                units = Number(f.get("inventory"));
              if (!Number.isFinite(price + cost + cash + factor + units))
                return;
              updateMerchant({
                ...merchant,
                unit_price: price,
                unit_cost: cost,
                cash,
                transactions: merchant.transactions.map((t) => ({
                  ...t,
                  orders: Math.round(t.orders * factor),
                  revenue: Math.round(t.orders * factor) * price,
                })),
                inventory: merchant.inventory.map((i, index) =>
                  index === 0 ? { ...i, units } : i,
                ),
              });
              setSettings(false);
            }}
          >
            <div className="settings-mode">
              <h3>Analysis mode</h3>
              <label>
                Mode
                <select
                  aria-label="Analysis mode"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as "demo" | "ai")}
                >
                  <option value="demo">Demo · deterministic rules</option>
                  <option value="ai" disabled={!backendConfigured}>
                    AI · protected backend required
                  </option>
                </select>
              </label>
              {mode === "ai" && (
                <label>
                  Operator access token
                  <input
                    type="password"
                    autoComplete="off"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                  />
                  <small>
                    Kept in memory for this visit. Configure Gemini credentials
                    on the server.
                  </small>
                </label>
              )}
              <p className="small muted">
                {backendConfigured
                  ? "Backend configured. Demo mode remains available without credentials."
                  : "Standalone demo: all features work locally. Configure VITE_API_BASE_URL to connect FastAPI."}
              </p>
            </div>
            <h3>Merchant assumptions</h3>
            <div className="parameter-grid">
              <label>
                Unit selling price (₹)
                <input
                  type="number"
                  name="price"
                  min="0.01"
                  max="1000000"
                  step="0.01"
                  required
                  defaultValue={merchant.unit_price}
                />
              </label>
              <label>
                Unit cost (₹)
                <input
                  type="number"
                  name="cost"
                  min="0"
                  max="1000000"
                  step="0.01"
                  required
                  defaultValue={merchant.unit_cost}
                />
              </label>
              <label>
                Available cash (₹)
                <input
                  type="number"
                  name="cash"
                  min="0"
                  max="1000000000"
                  required
                  defaultValue={merchant.cash}
                />
              </label>
              <label>
                Sales history multiplier
                <input
                  type="number"
                  name="factor"
                  min="0.1"
                  max="3"
                  step="0.05"
                  required
                  defaultValue="1"
                />
              </label>
              <label>
                {merchant.inventory[0].name} inventory (units)
                <input
                  type="number"
                  name="inventory"
                  min="0"
                  max="100000"
                  required
                  defaultValue={merchant.inventory[0].units}
                />
              </label>
            </div>
            <p className="small muted">
              Sales edits multiply the current synthetic history; inventory
              edits affect the first category. Changes apply only to this
              merchant in your browser.
            </p>
            <button type="submit" className="button primary">
              Save assumptions
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
