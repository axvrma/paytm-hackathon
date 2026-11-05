# Six-agent intelligence design

This document describes application agents, not coding-agent workspace instructions.

| Agent | Inputs | Output | Evidence boundary |
| --- | --- | --- | --- |
| Spatial Scout | Merchant location/category | Catchment validation prompt | Location is a synthetic profile; competitor density unknown |
| Temporal Scout | 28 synthetic daily order/revenue rows, hours, weekend assumption | Last-week demand summary | Fixture observation; no actual festival/date claim |
| Climate Scout | Selected rain/heat/mild scenario | Demand sensitivity prompt | Synthetic weather provider, no real forecast |
| Macro-Economics Scout | Supplier cost-change scenarios | Largest cost change and margin pressure | Merchant fixture, not current national inflation |
| Master Synthesizer | Successful scout evidence | Prioritized recommendations and conflicts | Deterministic rules or protected Gemini structured response |
| Adversarial Agent | Actual synthesized recommendations | Specific downside and contingency observations | Rule-based review, no invented probability |

`AgentResult` carries ID, name, purpose, input summary, source, status, observations, timestamp, evidence quality, latency, errors and output. Each observation has a stable evidence ID and a `synthetic`, `modeled` or `assumption` label. Each recommendation includes explicit evidence references, rationale, assumptions, downside, alternative and contingency.

Order: validate merchant → concurrent four scouts → aggregate evidence → synthesize proposals → adversarial review → structured report. A failed scout contributes no usable evidence. All-scout failure produces a data-collection recommendation rather than unsupported business advice.

The local engine mirrors the decision rules for standalone availability. Python is the optional service implementation. Shared financial golden cases and API/browser integration checks detect contract drift; source fixtures are intentionally duplicated for independent packaging and checked for equality in tests.

The GenAI adapter uses [Google's structured-output and asynchronous SDK interfaces](https://googleapis.github.io/python-genai/). Model name is configurable. Pydantic parsing rejects missing/extra fields; evidence IDs must exist in the supplied observations. A model cannot supply verified-measurement impact categories. Unavailable/invalid output falls back with an explicit disclosure. Validation cannot guarantee semantic truth; outputs still require human review, and no live measurement is implied.

Technical traces contain input summaries, public synthetic observations, source labels, result summaries, durations and validation status. They never expose API credentials, provider exceptions or private reasoning.

A live-weather implementation can replace the synthetic provider at the scout boundary. No provider, real weather or external neighborhood integration is enabled by default.
