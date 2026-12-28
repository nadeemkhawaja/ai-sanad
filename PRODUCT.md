# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

AI-Sanad serves four audiences at once, and the user confirmed all four are primary — no single one may be optimized at the expense of the others:

- **Curious Muslims in self-study.** Exploring a contested question on their own, with no formal training. The app's default answer depth is deliberately "Brief (20–50 words)" and its default tone is "simple, plain English — short sentences, everyday words, and explain any Arabic or technical term in brackets the first time it appears." This audience sets the readability floor.
- **Students of knowledge.** Madrasa students and serious autodidacts who already read terms like *Isnad*, *Naskh*, *Tadlis*, *Matn*, and *Fada'il al-A'mal* without gloss. The topic catalog is written at their level. This audience sets the depth ceiling.
- **Debaters and dawah workers.** Preparing to argue a position in public. They are the users of the Arena (AI vs AI), Live Debate, Score Card, and Coaching Notes features — rehearsal, not just reading.
- **The author, self-hosting.** Nadeem Khawaja runs this on a private LAN host (`systemd` unit, port 3210) as a working tool, not only as a published product.

The practical tension to design for: the same screen must be legible to a reader with no training and substantive to a reader with formal training. Progressive disclosure is the resolution, not averaging the two.

## Product Purpose

AI-Sanad takes a question from classical or contemporary Islamic discourse and reasons through it in five visible layers rather than returning a single opaque answer:

- **L0 — Fallacy Scan.** Checks the framing of the question itself before any argument is built; offers a reframe when the topic contains a false dichotomy, loaded question, or hasty generalisation.
- **L1 — Context.** Maps the debate landscape without taking a position: key factors, hidden assumptions, neutral ground.
- **L2 — Arguments.** Builds the strongest case for the chosen position, each argument with claim, evidence, and example.
- **L3 — Counter-argument.** Steel-mans the opposition, one counter per L2 argument. Optional Socratic drilling sits between L2 and L3.
- **L4 — Self-critique.** Honestly audits the weaknesses in its own L2 arguments and concedes what L3 got right.
- **L5 — Verdict.** Synthesizes all prior layers into a final ruling, followed by a Score Card (Argument Strength, Evidence Quality, Logical Coherence, Persuasiveness, 0–100) and Coaching Notes.

Success is a user who leaves understanding *why* a position holds or fails and where the honest weaknesses are — not a user who leaves with a ruling they take on trust. The reasoning being inspectable is the product; the answer alone is not.

## Positioning

The visible adversarial pipeline is the mechanism a neighboring product could not truthfully copy. Three properties compound:

1. **The argument is stress-tested against itself, in the open.** Most Islamic Q&A tools return an answer. This one shows the counter-argument and its own self-critique as first-class output, not as a hedge appended to a conclusion.
2. **Layers run on deliberately different models.** Layers 0, 2, and 5 use the Primary model, Layers 1 and 4 the Secondary, and Layer 3 a Tertiary of its own — so context-mapping, opposition, and critique come from a genuinely independent perspective rather than a model grading its own work. When one model ends up answering for two groups, the run says so. The role, provider, and exact model are printed on every layer.
3. **Sources are blended, not locked.** The Auto-Blender deals two distinct works to each layer from the sub-category's classical source list, and every layer gets the same verses, hadith, and document passages that match the question, so a multi-dimensional reading emerges instead of one tafsir dominating the whole pipeline.

## Operating Context

- **Deployment.** Two live paths: `./start.sh` builds the frontend and runs Express on port 3210 (LAN IP detection included); `deploy.sh` does the same build, rsyncs it to the private host named in `deploy.env` (not in git) and restarts the `ai-sanad.service` systemd unit. A Vercel path exists (`vercel.json`, `api/`) for public hosting. `npm run dev` runs Express on a random port plus Vite with an `/api` proxy, both bound to `0.0.0.0` so LAN devices can reach them; `HOST=127.0.0.1` keeps either to one computer.
- **Keys.** All keys live server-side in `.env`; the browser talks only to this app's own server, never to a model provider, and the interface never asks for a key. Providers supported: a local OpenAI-style server (Ollama, LM Studio, vLLM) and the free tiers of Groq, OpenRouter, Gemini, Mistral, and NVIDIA.
- **Sessions are consumed across devices.** LAN binding and mobile access are deliberate; the app is opened on phones and tablets as well as desktop.
- **The topic library grows itself.** On boot, the frontend silently generates at most one novel debate topic per session (`sessionStorage`-gated), POSTs it to `/api/dynamic-topics`, and the server appends it to `data/topics.json`. The newest 20 per sub-category are kept, so the topic count drifts upward to a ceiling.
- **Users bring their own texts.** `data/uploads/` currently holds 18 reference cards of about 1 KB each — edition details and notes, not the texts themselves — for Quran translations (Yusuf Ali, Hilali-Khan, Ahsan-ul-Bayan Urdu, mushaf scans), the six major Hadith collections in English and Urdu, Shamail Tirmidhi, Sahih Ibn Hibban, and Hadith Qudsi collections. Passages that match the question go to every layer, and the UI lists them above the layers by file name. The cards hold little to quote until the full texts are uploaded.

## Capabilities and Constraints

**Confirmed functionality**

- Topic catalog across four categories — Quran (Quranic Sciences, Theology, Ethics), Hadith (Methodology/Mustalah, Major Compilations, Jurisprudence from Hadith), Islam QA (Fatwa Councils), and Top 10 Questions (Modern Challenges) — each sub-category mapped to a named list of classical sources. Custom user-written topics are supported alongside the catalog.
- Every topic carries two or three explicit positions the user picks between before the pipeline runs.
- Per-layer telemetry: input tokens, output tokens, latency in seconds, and efficiency (`output ÷ input`, flagged red below 0.6), plus a five-cell aggregate bar above the pipeline.
- A telemetry-driven optimization pass, Socratic drilling, Arena (AI Scholar vs an opponent persona with an impartial judge), Live Debate with microphone input and spoken replies (the browser's own speech features), debate history with reload, and export to print/PDF, Markdown, text, JSON, copy, and a share link.
- Reference document upload with parse-failure rejection; passages from uploads are listed by file name, apart from the verses and hadith.

**Technical constraints**

- Vanilla JS, no frontend framework. The interface lives in `src/main.js` (~1,600 lines) with helpers in `src/format.js` and `src/record.js`; server logic shared by Express and the Vercel functions is in `lib/`; all styling in `src/style.css` (~2,600 lines); the shell is a single `index.html` (~630 lines) with inline `onclick` handlers. Vite builds to `dist/`, Express serves it.
- Node ≥ 20.19 (for version 22: ≥ 22.12). Express 5, multer, pdf-parse, dotenv. Vitest + Supertest for tests.
- No database — `data/topics.json` is a flat JSON file the server reads and rewrites.

**Explicitly undecided**

- **Language scope.** English is the only committed language today, and design work should not be constrained by RTL or multilingual typography for now. This is a deliberate scoping decision, not a statement that the other languages are wrong. The English / Arabic / Urdu / Spanish switcher was removed in `e9fca53`, and the hand-written `_ur` and `_ar` translations of the catalog (every title, subtitle, and position) in `18787f3`. That translated data is real product content: recover it from git history rather than translating again. Spanish had UI switching but no catalog translations. Whether Arabic, Urdu, and Spanish become supported languages is an open decision.

## Brand Commitments

- **Name and framing.** "AI-Sanad — Islamic Reasoning Strategist," hosted by a persona called **AI Scholar**. The `minaret` metaphor is load-bearing: `assets/hero-image.jpeg` is a minaret hero banner the user has called for keeping premium and visually striking. It was taken off the page on request in `d8bbefa` and is not shown today.
- **Voice.** Plain, crisp, and short by default — the confirmed system tone asks for everyday words and a bracketed gloss the first time any Arabic or technical term appears. Coaching Notes are held to a strict three-sentence, ~50-word format (Key Strength, Biggest Weakness, Quick Win). Brevity is a product decision, not a token-budget accident.
- **Author.** Built by Nadeem Khawaja. MIT licensed.

## Evidence on Hand

- `assets/hero-image.jpeg` — the minaret hero banner, not shown today.
- `data/library/` — the Quran (Pickthall) and ten Hadith collections, 42,333 entries, searched for every question.
- `data/topics.json` — the persistent, self-growing topic database.
- `data/uploads/` — 18 reference cards describing editions (Quran translations, the major Hadith collections in English and Urdu, Shamail, Hadith Qudsi), without their texts.
- `PROMPTS.md`, `docs/SCIPAB.md`, `docs/TELEMETRY.md`, `docs/FLOWCHART.md`, `docs/REFLECTION.md` — the prompt design and pipeline specification documents. Note that `docs/REFLECTION.md` describes the first version, under a prior name ("ArgueMind", with a persona called "Loffi"); that is history, not current product truth.
- `tests/` — Vitest coverage of the API, the model providers, the search, and the interface.

**Do not fabricate:** there are no testimonials, no named users or institutions, no scholarly endorsements, no usage statistics, no accuracy benchmarks, no pricing, and no hosted public instance to point to. Nothing in this product may claim scholarly review or institutional backing it does not have.

## Product Principles

1. **The reasoning is the product; the verdict is only its last line.** Anything that hides, compresses, or skips past a layer removes the reason to use this over a chat window.
2. **Never let the interface imply religious authority.** The output is a reasoning exercise, not a fatwa; AI Scholar is a persona, not a mufti. Confidence in the visual language must never outrun the epistemic standing of the content.
3. **Legible to the untrained, substantive to the trained.** Resolve this with progressive disclosure, glossing, and hierarchy — never by averaging the two into something that serves neither.
4. **Show the machinery.** Which model ran a layer, which sources it drew on, what it cost, and how long it took are all user-facing facts, not diagnostics to tuck away.
5. **Sources are named, or the claim is withdrawn.** Every citation carries its locator and grading, and admitted uncertainty always beats an invented reference.

## Non-negotiables

The user confirmed all four of the following as binding on every future design decision:

1. **The "not a fatwa" disclaimer stays visible.** AI-Sanad is a reasoning exercise for study and reflection, it is not a mufti, its output is not a fatwa, models can misquote sources, and every citation must be verified with qualified scholars. This may never be buried, collapsed by default, or removed.
2. **The Quran is the final authority.** Layer 5 weights Sahih Muslim heavily for Hadith evidence, but no cited Hadith may stand against the Quran. This is product truth, not a prompt implementation detail, and any feature touching synthesis or citation must respect it.
3. **Model and source transparency.** Every layer visibly shows its role, provider, and exact model (e.g. `Primary Model (LOCAL) · claude-opus-4-8`) and which sources it drew on. Telemetry — tokens, latency, efficiency — stays exposed rather than hidden behind a debug toggle.
4. **Citation discipline is user-facing.** Surah:Ayah for Quran, collection / number / grading for Hadith, and an explicit statement of uncertainty in place of an invented reference — all surfaced in the interface, not merely instructed in the prompt.

## Accessibility & Inclusion

No product-specific accessibility standard has been established yet. Two known factors future work must account for: the mixed-expertise audience above (an untrained reader must never hit an unglossed technical term), and the fact that the app is regularly opened on phones over LAN, so touch targets and small-viewport layout are real usage conditions rather than edge cases.
