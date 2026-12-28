# AI-Sanad — AI Telemetry Specification

## Overview

AI-Sanad measures every model call in the reasoning pipeline. This satisfies **Requirement 4**
(telemetry at every layer) and feeds **Requirement 5** (optimization based on telemetry). The numbers
are shown to readers, not hidden behind a debug switch.

The code: `updateTele` and `drawLayer` in `src/main.js` measure and display, `insights` and `totals` in
`src/record.js` interpret.

---

## Metrics Per Layer

| Metric | Description | Where |
|--------|-------------|-------|
| Input tokens | What the model read, as reported by its provider | Card footer |
| Output tokens | What the model wrote, including any hidden reasoning | Card footer |
| Seconds | From sending the request to having the answer | Card heading |
| Efficiency | Output ÷ input. Red below 0.6 | Card heading and footer |
| Model group, provider, exact model | Who answered | Card heading |
| Sources | The works the layer drew on, and how many passages it was given | Card heading |

A finished layer looks like this:

```
2   LAYER 2 — ARGUMENT BUILDER                                    PRINTED
    C — Complication · SCIPAB Framework
    Three evidence-backed arguments in your defence
    By AI Scholar · Al-Tabari & Al-Kashshaf · 8 passages supplied · 4.2s ·
    Primary (LOCAL) · google/gemma-4-26B-A4B-it · eff: 0.24
    ──────────────────────────────────────────────────────────────
    [the arguments]
    ──────────────────────────────────────────────────────────────
    ↑ 1842 in   ↓ 451 out   eff 0.24   [Copy]
```

A dash means that the provider did not report a number.

---

## The Telemetry Bar

Five running totals above the pipeline. They cover every call of the run, including the fallacy scan,
the Socratic questions, the score card and the coach.

| Cell | Value |
|------|-------|
| ↑ Input | All input tokens |
| ↓ Output | All output tokens |
| ⚡ Total | Input + output |
| ⏱ Time | Seconds since Run, without the time spent waiting for the reader's Socratic answers |
| ⚖ Efficiency | Output ÷ input |

---

## Requirement 5 — Telemetry-Driven Optimization

After every run, `insights()` checks what was measured and prints what it found, with the layer
concerned and a remedy that exists in the app.

| Finding | Fires when | Suggests |
|---------|------------|----------|
| ■ Stopped after N of 5 layers | The reader pressed Stop | Run again from the first layer |
| ⚠ N of 5 layers did not answer | A layer failed or was skipped | Run again, or choose another model in Settings |
| ✂ Cut off at the length limit | A model hit its token limit | A shallower depth, or a model that thinks less before it answers |
| ⚖ One model answered for two groups | The same model wrote, for example, Layers 2 and 3 | Another free-tier key, or different models in Settings |
| ⏱ Slow run | More than 60 seconds in total | A shallower depth or a faster model, naming the slowest layer and its model |
| 📊 Layer N read N tokens | One layer read more than 6,000 tokens | A shallower depth. Some free tiers stop at 8,000 tokens a minute |
| ↔ N tokens written for every 100 read | Efficiency below 0.6 over the whole run | The next deeper Argument Depth |
| ✓ Healthy run | No ⚠ ✂ ⚖ ⏱ finding, and not stopped | Nothing |

The last line gives the totals and the pace, in layers per minute.

---

## Reading the Efficiency Ratio

Efficiency is low by design here, and lowest in the last layers: each one re-reads the evidence and the
layers before it, while the length of its answer stays the same. At the default depth of 20-50 words,
0.05 to 0.3 is normal. Depth changes it most:

| Argument depth | Words per layer |
|----------------|-----------------|
| Compact | 10-20 |
| Brief (default) | 20-50 |
| Standard | 120-180 |
| Deep | 220-280 |

Compare runs of the same depth. A sudden drop in one layer usually means a very short or cut-off answer.

---

## Data Flow

```
runLayer() ─ starts the clock
     │
     ▼
ask() ─ POST /api/local or /api/free-chat, with the prompt
     │
     ▼
The server asks the model, or the next free-tier provider if one fails or takes over 10 s
     │
     ▼
{ text, model, provider, usage: { prompt_tokens, completion_tokens }, finish_reason }
     │
     ├── on the layer:  text, model, in, out, cutShort, seconds
     └── on the run:    tokensIn, tokensOut, seconds → telemetry bar
     │
     ▼
After the last layer → insights(record) → "Telemetry Insights & Optimization"
     │
     └── the record goes to the archive and the exports, telemetry included
```
