# AI-Sanad — SCIPAB Framework

## What is SCIPAB?

SCIPAB is a structured reasoning framework for building and evaluating arguments. It stands for:

| Letter | Stage | Question it answers here | Layer |
|--------|-------|--------------------------|-------|
| **S** | Situation | What is really being asked, and what is disputed? | 0 and 1 |
| **C** | Complication | What is the strongest case for this position? | 2 |
| **I** | Implication | How does that case hold up against real opposition? | 3 |
| **P** | Position | Where is it honestly weak? | 4 |
| **A** | Action | When does each side win? | 5 |
| **B** | Benefit | What has the reasoner gained? | 5, score card, coaching |

Every layer card shows its SCIPAB stage, so readers see the structure while it is being built.

## How AI-Sanad Maps SCIPAB to Layers

### S — Situation (Layers 0 and 1)

**Layer 0 — Fallacy Scan** (optional, on by default)
Before any argument is built, AI Scholar scans the framing of the question for logical fallacies.
If it finds a false dichotomy, a loaded question or a hasty generalisation, readers see an alert
with a better framing. The run goes on with the question as it was asked.

**Evidence search**
The question and all its positions are looked up in the Quran and hadith library, and in the
reader's own documents. Every layer after this gets the same passages, for both sides.

**Layer 1 — Context Analysis**
Maps the debate without taking a position: 4-5 key factors, hidden assumptions, and the neutral
ground on which both sides can argue.

---

### C — Complication (Layer 2)

**Layer 2 — Argument Builder**
Builds the strongest case for the reader's chosen position: three arguments, each with a claim,
evidence and an example. It has the full text of Layer 1, so the arguments are about the actual
debate rather than the label of the topic.

---

### I — Implication (Layer 3)

**Layer 3 — Counter-Argument**
Tests that case against the opposition at its strongest: three counter-arguments, no strawmen. It
has the full text of Layers 1 and 2, and it runs on a different model group from Layer 2, so the
model is not attacking its own work.

**Socratic Drill** (optional, off by default)
Between Layers 2 and 3, AI Scholar can ask the reader two questions that expose hidden assumptions.
The answers go to Layer 3 as part of the position it has to counter.

---

### P — Position (Layer 4)

**Layer 4 — Self-Critique**
Audits the Layer 2 arguments with the counter-arguments in hand: 3-4 honest weaknesses, each with a
way to improve. This is the intellectual honesty checkpoint. A strong argument can name its limits.

---

### A — Action (Layer 5, first half)

**Layer 5 — Final Strategy**
Synthesises all four earlier layers and states the conditions under which each side wins. It draws on
every source at once, gives heavy weight to Sahih Muslim among the hadith, and treats the Quran as the
final authority: no cited hadith may contradict it.

---

### B — Benefit (Layer 5, second half, then score and coaching)

**Layer 5 — Verdict**
Ends with a bold FINAL VERDICT. This is the conclusion of a reasoning exercise, not a religious ruling.

**Score Card**
Four scores from 0 to 100 (Argument Strength, Evidence Quality, Logical Coherence, Persuasiveness), an
overall score, and one tip.

**Coaching Notes**
Three sentences, 50 words at most: Key Strength, Biggest Weakness, Quick Win.

---

## When a layer fails

A layer that gets no answer is printed as FAILED, with the reason. Its text is not replaced by a
guess, and the layers after it are written without it. Layer 4 is skipped when there are no Layer 2
arguments to critique, and Layer 5 when no earlier layer answered.

## Why SCIPAB?

The framework leaves no room for reasoning shortcuts. A pipeline that jumps from claim to verdict
without testing or critique produces convincing-sounding but brittle arguments. SCIPAB makes every
argument pass through:

1. Honest problem definition (are we even arguing the right thing?)
2. Best-case construction (what is the strongest version of this position?)
3. Stress testing (how does it hold up under opposition?)
4. Honest weakness acknowledgement (where is it actually vulnerable?)
5. Informed action (when does each side win, knowing all of this?)
6. Benefit (what did the reasoner learn?)

This is the structure that separates rhetoric from reasoning.
