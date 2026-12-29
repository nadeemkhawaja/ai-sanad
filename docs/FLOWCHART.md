# AI-Sanad — Pipeline Flowchart

## System Overview

AI-Sanad runs its layers one after another. Each layer gets the full text of the layers it builds on,
and all of them get the same evidence. Telemetry is captured at every model call. The Flowchart tab in
the app shows the same diagram.

```
┌─────────────────────────────────────────────────────┐
│                    YOUR QUESTION                    │
│     Topic · Position · Persona · Tone · Depth       │
└──────────────────────┬──────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 0 — FALLACY SCAN (optional)      [TELEMETRY] │
│  SCIPAB: S — Situation                    Primary   │
│  Flaws in how the question is framed                │
└──────────────────────┬──────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────┐
│  EVIDENCE SEARCH                      no model used │
│  Up to 8 verses and hadith from the library, plus   │
│  matching passages from the reader's documents      │
└──────────────────────┬──────────────────────────────┘
                       │  the same evidence goes to Layers 1-5
                       ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 1 — CONTEXT ANALYSIS             [TELEMETRY] │
│  SCIPAB: S — Situation                    Secondary │
│  4-5 key factors, hidden assumptions, no side taken │
└──────────────────────┬──────────────────────────────┘
                       │  + L1
                       ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 2 — ARGUMENT BUILDER             [TELEMETRY] │
│  SCIPAB: C — Complication                 Primary   │
│  3 arguments: claim, evidence, example              │
└──────────────────────┬──────────────────────────────┘
                       ├─────────────┐
                       │             ▼
                       │  ┌──────────────────────────┐
                       │  │ SOCRATIC DRILL (optional)│
                       │  │ 2 questions, the reader  │
                       │  │ answers        Primary   │
                       │  └──────────┬───────────────┘
                       │◄────────────┘
                       │  + L1, L2, the reader's answers
                       ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 3 — COUNTER-ARGUMENT             [TELEMETRY] │
│  SCIPAB: I — Implication                  Tertiary  │
│  3 compelling counter-arguments, no strawmen        │
└──────────────────────┬──────────────────────────────┘
                       │  + L2, L3
                       ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 4 — SELF-CRITIQUE                [TELEMETRY] │
│  SCIPAB: P — Position                     Secondary │
│  3-4 honest weaknesses, each with an improvement    │
└──────────────────────┬──────────────────────────────┘
                       │  + L1, L2, L3, L4
                       ▼
┌─────────────────────────────────────────────────────┐
│  LAYER 5 — FINAL STRATEGY & VERDICT     [TELEMETRY] │
│  SCIPAB: A — Action + B — Benefit         Primary   │
│  When each side wins, then FINAL VERDICT            │
└──────────────┬────────────────────┬─────────────────┘
               ▼                    ▼
┌─────────────────────────┐ ┌─────────────────────────┐
│  SCORE CARD             │ │  COACHING NOTES         │
│  4 scores and an        │ │  Strength · Weakness ·  │
│  overall score, 0-100   │ │  Quick win, ≤ 50 words  │
│  Primary                │ │  Primary                │
└──────────────┬──────────┘ └───────┬─────────────────┘
               └─────────┬──────────┘
                         ▼
┌─────────────────────────────────────────────────────┐
│  TELEMETRY INSIGHTS          Req. 5 · no model used │
│  Failed or cut-off layers, one model in two groups, │
│  slow runs, heavy layers, low efficiency            │
└──────────────────────┬──────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────┐
│  ARCHIVE & EXPORT                                   │
│  PDF · Markdown · Text · JSON · Copy · Share link   │
└─────────────────────────────────────────────────────┘
```

## Context Chain

```
evidence ───────────────────────────► L1, L2, L3, L4, L5
L1 ─────────────────────────────────► L2
L1 + L2 + Socratic answers ─────────► L3
L2 + L3 ────────────────────────────► L4
L1 + L2 + L3 + L4 ──────────────────► L5
excerpts of L1, L2, L3, L5 ─────────► score card
excerpts of L2, L3, L4 ─────────────► coaching notes
```

Layers receive full text, not summaries. That is what makes it a chain of reasoning: Layer 3 answers
the arguments that Layer 2 really made. A layer that failed is left out of the chain. Nothing is put
in its place.

## Which model answers

Primary, secondary and tertiary are three independent model groups. See the Models section of the
[README](../README.md). The metrics are described in [TELEMETRY.md](TELEMETRY.md).
