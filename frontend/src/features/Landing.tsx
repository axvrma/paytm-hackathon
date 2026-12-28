import { startLandingAnalytics } from "../landingAnalytics";
import { useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShieldCheck,
  MapPin,
  CalendarDays,
  CloudRain,
  TrendingUp,
  ShieldAlert,
  Sparkles,
  Github,
} from "lucide-react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";
import { Badge, Brand } from "../components/ui";
import { merchants } from "../data/merchants";
import { metrics, money } from "../lib/engine";
function ProductPreview() {
  const m = merchants[0],
    v = metrics(m);
  return (
    <div className="product-preview">
      <div className="preview-top">
        <span className="preview-dots">
          <i />
          <i />
          <i />
        </span>
        <span>Business Shield / Overview</span>
        <Badge tone="accent">Interactive demo inside</Badge>
      </div>
      <div className="preview-layout">
        <aside>
          <ShieldCheck size={23} />
          <span className="active">Overview</span>
          <span>Intelligence</span>
          <span>Decision Lab</span>
          <span>Actions</span>
          <span>Reports</span>
          <small>Demo workspace</small>
        </aside>
        <div className="preview-main">
          <div className="row between">
            <div>
              <p className="eyebrow">GREEN BASKET · BENGALURU</p>
              <h2 className="preview-title">Good decisions start here.</h2>
            </div>
            <span className="preview-avatar">GB</span>
          </div>
          <div className="preview-metrics">
            <div>
              <span>Revenue · last 7 fixture days</span>
              <strong>{money(v.revenue)}</strong>
              <small>↗ {v.trend.toFixed(1)}% vs previous week</small>
            </div>
            <div>
              <span>Gross margin</span>
              <strong>{v.margin.toFixed(1)}%</strong>
              <small>Synthetic merchant data</small>
            </div>
            <div>
              <span>Business health</span>
              <strong>
                {v.score}
                <em>/100</em>
              </strong>
              <small>Transparent heuristic</small>
            </div>
          </div>
          <div className="preview-chart">
            <div className="row between">
              <strong>Revenue overview</strong>
              <span className="muted tiny">28 synthetic days</span>
            </div>
            <svg
              viewBox="0 0 700 150"
              role="img"
              aria-label="Revenue trend derived from the grocery demo fixture"
            >
              <defs>
                <linearGradient
                  id="preview-gradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#24c4e8" stopOpacity=".25" />
                  <stop offset="100%" stopColor="#24c4e8" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[25, 65, 105, 145].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="700"
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray="3 6"
                />
              ))}
              <path
                d={`M 0 150 ${m.transactions.map((t, i) => `L ${(i * 700) / 27} ${145 - t.revenue / 220}`).join(" ")} L 700 150 Z`}
                fill="url(#preview-gradient)"
              />
              <polyline
                points={m.transactions
                  .map((t, i) => `${(i * 700) / 27},${145 - t.revenue / 220}`)
                  .join(" ")}
                fill="none"
                stroke="#24c4e8"
                strokeWidth="2.5"
              />
            </svg>
            <div className="row between tiny muted">
              <span>05 OCT</span>
              <span>12 OCT</span>
              <span>19 OCT</span>
              <span>01 NOV</span>
            </div>
          </div>
          <div className="preview-insight">
            <span>✦</span>
            <div>
              <strong>Your next move, with a fallback plan.</strong>
              <p>
                Review inventory cover before committing to a larger supplier
                order.
              </p>
            </div>
            <Badge tone="warning">Review</Badge>
          </div>
        </div>
      </div>
      <Link to="/app" className="preview-open">
        Explore the actual workspace <ArrowUpRight size={16} />
      </Link>
    </div>
  );
}
export default function Landing() {
  useEffect(() => {
    if (import.meta.env.PROD) return startLandingAnalytics(import.meta.env.VITE_GA_MEASUREMENT_ID);
  }, []);
  return (
    <div className="public-page">
      <PublicHeader />
      <main id="main-content">
        <section className="hero">
          <div className="hero-gridlines" aria-hidden="true" />
          <div className="hero-copy">
            <span className="hero-eyebrow">
              <span /> FROM AN 8-HOUR HACKATHON TO AN AI BUSINESS COPILOT
            </span>
            <h1>
              Know tomorrow.
              <br />
              <span>Act today.</span>
            </h1>
            <p>
              Business Shield transforms business signals into clear
              recommendations, helping Indian merchants anticipate change
              instead of reacting to it.
            </p>
            <div className="hero-actions">
              <Link className="button primary large" to="/app">
                Explore Live Demo <ArrowUpRight size={18} />
              </Link>
              <Link className="story-cta" to="/story">
                See the Hackathon Story <ArrowRight size={16} />
              </Link>
            </div>
            <div className="hero-reassurance">
              <span>
                <Check size={14} />
                No signup
              </span>
              <span>
                <Check size={14} />
                No API key
              </span>
              <span>
                <Check size={14} />
                Your own demo workspace
              </span>
            </div>
          </div>
          <div className="hero-note">
            <span className="vertical-rule" />
            <p>YOUR AI VIRTUAL COO</p>
            <span>
              See what’s coming.
              <br />
              Know what to do.
            </span>
          </div>
          <ProductPreview />
        </section>
        <section className="achievement-section">
          <div className="achievement-intro">
            <span className="eyebrow">SMALL WINDOW. STRONG FIRST SIGNAL.</span>
            <h2>
              An eight-hour idea.
              <br />A place in the final round.
            </h2>
            <p>
              Built by Abhishek Verma during the Paytm Hackathon. Now
              independently evolving into a complete business intelligence
              experience.
            </p>
            <Link className="text-link" to="/story">
              Read the engineering story <ArrowRight size={16} />
            </Link>
          </div>
          <div className="achievements">
            <div>
              <span className="eyebrow">FINAL-ROUND SELECTION</span>
              <strong>
                Top 8<span>/ 450</span>
              </strong>
              <p>Selected among the Top 8 projects from 450 submissions.</p>
            </div>
            <div>
              <span className="eyebrow">THE ORIGINAL BUILD</span>
              <strong>
                8<span>hours</span>
              </strong>
              <p>Built during a same-day hackathon challenge.</p>
            </div>
            <div className="recognition">
              <Sparkles size={21} />
              <h3>Leadership recognition</h3>
              <p>Appreciated by Paytm’s senior technology leadership.</p>
            </div>
          </div>
        </section>
        <section className="product-section">
          <div className="section-label">
            <span>01 / THE OPERATING COMPANION</span>
            <span>BUILT FOR INDIAN MSMEs</span>
          </div>
          <div className="product-section-heading">
            <h2>
              Your business has signals.
              <br />
              Give them a shared perspective.
            </h2>
            <p>
              An intelligent operating companion for small businesses.
              Anticipate risks, discover opportunities, and turn insights into
              confident decisions.
            </p>
          </div>
          <div className="feature-editorial">
            <div>
              <span className="feature-number">01</span>
              <h3>See the whole picture.</h3>
              <p>
                Four scouts connect location assumptions, sales patterns,
                synthetic weather and supplier costs. Inspect exactly where each
                signal comes from.
              </p>
              <div className="scout-mini">
                {[MapPin, CalendarDays, CloudRain, TrendingUp].map(
                  (Icon, i) => (
                    <span key={i}>
                      <Icon size={21} />
                    </span>
                  ),
                )}
                <ArrowRight size={18} />
                <Sparkles size={21} />
              </div>
              <Link to="/app/intelligence" className="text-link">
                Explore the pipeline <ArrowUpRight size={15} />
              </Link>
            </div>
            <div>
              <span className="feature-number">02</span>
              <h3>Try the decision first.</h3>
              <p>
                Model a discount, supplier cost or inventory change. Compare the
                financial trade-offs using explicit equations, then challenge
                the downside.
              </p>
              <div className="mini-scenario">
                <span>Price × demand − costs</span>
                <span>
                  BASELINE <ArrowRight size={14} /> PROPOSED
                </span>
              </div>
              <Link to="/app/decisions" className="text-link">
                Open the Decision Lab <ArrowUpRight size={15} />
              </Link>
            </div>
            <div>
              <span className="feature-number">03</span>
              <h3>Move with a plan B.</h3>
              <p>
                The Adversarial Agent challenges recommendations before you turn
                them into tasks. Every action needs your judgment; nothing moves
                money.
              </p>
              <div className="contingency-mini">
                <ShieldAlert size={20} />
                <span>
                  Downside considered.
                  <br />
                  <strong>Contingency included.</strong>
                </span>
              </div>
              <Link to="/app/actions" className="text-link">
                See the Action Center <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </section>
        <section className="evolution">
          <div>
            <span className="eyebrow">THE NEXT CHAPTER</span>
            <h2>
              8 hours to
              <br />
              Business Shield 2.0.
            </h2>
            <p>
              The original prototype proved the idea. This evolution gives it
              the structure, transparency, and product experience to explore it
              seriously.
            </p>
            <Link to="/story" className="button">
              See the engineering evolution <ArrowRight size={16} />
            </Link>
          </div>
          <div className="evolution-comparison">
            <div>
              <Badge>The hackathon prototype</Badge>
              <h3>A focused proof of concept.</h3>
              <p>
                Six-agent concept · Gemini synthesis · simulated inputs ·
                diagnostic recommendations · adversarial analysis · WebSocket
                action feed.
              </p>
            </div>
            <ArrowDownIcon />
            <div>
              <Badge tone="accent">The modern experience</Badge>
              <h3>A complete decision workspace.</h3>
              <p>
                Operational dashboard · scenario planning · inspectable evidence
                · configurable merchants · local workflows · reliable demo ·
                modular architecture.
              </p>
            </div>
          </div>
        </section>
        <section className="closing-cta">
          <span className="eyebrow">LESS REACTING. MORE READY.</span>
          <h2>
            Your next move
            <br />
            starts with a clearer view.
          </h2>
          <Link className="button primary large" to="/app">
            Step into the demo <ArrowUpRight size={18} />
          </Link>
          <p>Four fictional businesses. Real interactions. No setup.</p>
        </section>
      </main>
      <footer className="public-footer">
        <Brand />
        <div>
          <p>
            Created by{" "}
            <a href="https://axvrma.com">
              Abhishek Verma <ArrowUpRight size={12} />
            </a>
          </p>
          <p>
            Independent project. Originated at the Paytm Hackathon; no official
            affiliation or endorsement.
          </p>
        </div>
        <a
          href="https://github.com/axvrma/paytm-hackathon"
          aria-label="View source on GitHub"
        >
          <Github size={22} />
        </a>
      </footer>
    </div>
  );
}
function ArrowDownIcon() {
  return <div className="evolution-arrow">↓</div>;
}
