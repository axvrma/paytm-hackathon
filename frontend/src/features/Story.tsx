import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, Code2, Clock3, Trophy } from "lucide-react";
import PublicHeader from "../components/PublicHeader";
import { Badge, Panel } from "../components/ui";
export default function Story() {
  return (
    <div className="public-page">
      <PublicHeader />
      <main id="main-content" className="story-page">
        <div className="story-header">
          <span className="eyebrow">THE ENGINEERING CASE STUDY / TRACK 2</span>
          <h1>
            Eight hours.
            <br />
            450 projects.
            <br />
            <span>
              One idea that reached
              <br />
              the final round.
            </span>
          </h1>
          <p>
            Business Shield began as an exploration of proactive intelligence
            for Indian MSMEs. Here is what the original prototype established,
            and how the product is evolving.
          </p>
          <div className="row wrap">
            <Badge tone="accent">Top 8 finalist</Badge>
            <Badge>8-hour original build</Badge>
            <Badge>Independently maintained</Badge>
          </div>
        </div>
        <div className="story-stat-strip">
          <div>
            <Trophy size={22} />
            <strong>Top 8 / 450</strong>
            <span>Final-round selection</span>
          </div>
          <div>
            <Clock3 size={22} />
            <strong>8 hours</strong>
            <span>Same-day challenge</span>
          </div>
          <div>
            <Code2 size={22} />
            <strong>Six-agent concept</strong>
            <span>One coherent recommendation</span>
          </div>
        </div>
        <div className="story-body">
          <section>
            <span className="eyebrow">01 / THE CHALLENGE</span>
            <h2>Build something useful. In one day.</h2>
            <p>
              The Paytm Hackathon offered a same-day, eight-hour build window.
              Abhishek Verma’s Track 2 entry explored an opportunity for Indian
              businesses: helping a merchant understand what could affect
              operations, and what to do about it.
            </p>
            <p>
              The constrained format called for a focused proof of concept that
              could make the architecture and product idea tangible within
              hours.
            </p>
          </section>
          <section>
            <span className="eyebrow">02 / THE IDEA</span>
            <h2>Beyond a transaction dashboard.</h2>
            <p>
              A sales total tells a merchant what happened. Business Shield asks
              a second question: what could happen next? Its Virtual COO concept
              combines internal patterns with explicit external scenarios,
              recommends a response, and tests how that response could fail.
            </p>
            <p>
              The focus is practical decision support for grocery stores, cafés,
              apparel shops, electronics retailers and other small businesses.
            </p>
          </section>
          <section>
            <span className="eyebrow">03 / THE PROTOTYPE</span>
            <h2>Six perspectives, assembled under pressure.</h2>
            <p>
              The original prototype used simulated scouting inputs for Spatial,
              Temporal, Climate and Macro-Economics scouts. An Adversarial Agent
              supplied a counter-scenario, and Gemini served as the Master
              Synthesizer for structured recommendations. A FastAPI WebSocket
              feed demonstrated operational events.
            </p>
            <Panel className="story-architecture">
              <div>Merchant context</div>
              <span>↓</span>
              <div className="row wrap">
                <Badge>Spatial</Badge>
                <Badge>Temporal</Badge>
                <Badge>Climate</Badge>
                <Badge>Macro-Economics</Badge>
              </div>
              <span>↓</span>
              <div>Gemini synthesis + adversarial analysis</div>
              <span>↓</span>
              <div>Diagnostic recommendations & action feed</div>
            </Panel>
            <p>
              The prototype demonstrated the concept with synthetic inputs. It
              did not establish live neighborhood monitoring, connected bank
              data, or verified financial forecasting.
            </p>
          </section>
          <section>
            <span className="eyebrow">04 / THE OUTCOME</span>
            <h2>A place among the finalists.</h2>
            <p>
              The project was selected among the Top 8 from 450 projects,
              qualifying for the final round. It was appreciated by Paytm’s
              senior technology leadership. These historical details were
              supplied by the creator.
            </p>
            <div className="story-quote">
              “Built in just eight hours. Selected among the Top 8 out of 450
              projects. Appreciated by Paytm’s senior technology leadership. Now
              evolving into a complete AI-powered business intelligence
              experience.”<span>Project story supplied by the creator</span>
            </div>
            <details className="evidence-slot">
              <summary>Historical evidence & event material</summary>
              <p>
                Authentic event photos, certificates or other creator-provided
                material can be added here when available. No event imagery or
                endorsements have been fabricated.
              </p>
            </details>
          </section>
          <section>
            <span className="eyebrow">05 / THE ENGINEERING EVOLUTION</span>
            <h2>The concept stays. The foundation grows.</h2>
            <p>
              Business Shield 2.0 is a subsequent modernization. Its operational
              dashboard, financial scenario engine, inspectable evidence
              pipeline, browser-local demo, decision workflows and reporting
              were developed after the hackathon. They were not part of the
              original eight-hour build.
            </p>
            <p>
              The modern pipeline runs independent scouts concurrently, grounds
              recommendations in their observations, and challenges the
              resulting proposals in a dedicated adversarial stage. Financial
              quantities are computed deterministically. Optional Gemini
              synthesis is protected behind server-side access and cost limits.
            </p>
            <div className="story-comparison">
              <div>
                <h3>Original eight-hour prototype</h3>
                <ul>
                  <li>Six-agent concept</li>
                  <li>Simulated scouting data</li>
                  <li>Gemini synthesis and risk analysis</li>
                  <li>WebSocket-based action feed</li>
                </ul>
              </div>
              <div>
                <h3>Subsequent modernization</h3>
                <ul>
                  <li>Credential-free interactive demo</li>
                  <li>Scenario comparison and sensitivity</li>
                  <li>Evidence and execution inspection</li>
                  <li>Action workflows and exports</li>
                  <li>Typed contracts and modular services</li>
                </ul>
              </div>
            </div>
          </section>
          <section>
            <span className="eyebrow">06 / ENGINEERING LESSONS</span>
            <h2>What this project makes tangible.</h2>
            <p>
              The contrast between the prototype and the modern version offers
              concrete lessons, without attributing personal statements to the
              creator:
            </p>
            <ul className="lesson-list">
              <li>
                <strong>Rapid prototyping:</strong> choose the smallest
                end-to-end flow that communicates the idea.
              </li>
              <li>
                <strong>Architecture under constraints:</strong> separate
                inputs, synthesis and presentation so the prototype can evolve.
              </li>
              <li>
                <strong>AI orchestration:</strong> evidence validation and
                fallbacks matter as much as a model call.
              </li>
              <li>
                <strong>Human-centered design:</strong> translate technical
                signals into a manageable next step.
              </li>
              <li>
                <strong>Building under uncertainty:</strong> label assumptions
                and give decisions a contingency.
              </li>
              <li>
                <strong>Presentation and technical depth:</strong> make the
                achievement memorable and the implementation inspectable.
              </li>
            </ul>
          </section>
          <section className="story-credits">
            <span className="eyebrow">CREATOR & CREDITS</span>
            <h2>Created by Abhishek Verma.</h2>
            <p>
              Business Shield is independently maintained. Paytm Hackathon is
              its origin; the project does not imply official Paytm ownership,
              certification, affiliation or endorsement.
            </p>
            <div className="row wrap">
              <a href="https://axvrma.com" className="button">
                axvrma.com <ArrowUpRight size={15} />
              </a>
              <a
                href="https://github.com/axvrma/paytm-hackathon"
                className="button"
              >
                View source <ArrowUpRight size={15} />
              </a>
              <Link to="/app" className="button primary">
                Explore the demo <ArrowRight size={15} />
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
