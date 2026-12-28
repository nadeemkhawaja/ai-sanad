# AI-Sanad: Development Handoff & Status

How to run it is in [README.md](README.md), the prompts in [PROMPTS.md](PROMPTS.md), the audience and
the binding rules in [PRODUCT.md](PRODUCT.md), and the visual rules in [DESIGN.md](DESIGN.md).

## 1. Key Requirements & Constraints
* **Aesthetics**: the UI must remain premium, sleek, and visually stunning.
* **Brevity**: AI Scholar's outputs must be extremely crisp, simple, and clear for a normal reader. The default depth is "Brief (20–50 words)".
* **Model separation**: different layers must run on different models, and the UI must show which. Layers 0, 2 and 5 use the primary group, Layers 1 and 4 the secondary, and Layer 3 the tertiary.
* **Knowledge source blending**: sources are mixed across the layers rather than locked to one.
* **Theological constraints (Layer 5)**: the final verdict gives heavy weight to Sahih Muslim for Hadith, but treats the Quran as the absolute final authority. No Hadith can contradict the Quran.
* **Not a fatwa**: the disclaimer is always visible, and goes with every export.

## 2. Current Status
* The Reason, Arena, Live, Flowchart and Archive tabs all work, on a desktop and on a phone.
* Every layer gets the same verses and hadith, searched in the library in `data/library/`, and matching passages from the reader's documents.
* **Coaching Notes** keep to three sentences and 50 words (Key Strength, Biggest Weakness, Quick Win).
* **New topics**: the app generates one per session in the background. The newest 20 per sub-category are kept in `data/topics.json`.
* `npm test` covers the API, the free-tier rotation, the search, the exports and a full run of the page.

## 3. Key Decisions Made
1. **The browser runs the pipeline.** The server answers one model call at a time and holds the keys. That keeps the Express server and the Vercel functions identical: both only wrap `lib/handlers.mjs`.
2. **Auto-Blender instead of five dropdowns.** `sourceDealer()` in `src/main.js` deals two different works to each of Layers 1–4. A work the reader chose is always one of them.
3. **Layer 5 overrides the Auto-Blender.** It gets the whole list, and its prompt carries the theological constraints.
4. **The library search has fixed places** for the Quran and Sahih Muslim, so that a long list of other hadith cannot crowd them out (`lib/library-search.mjs`).
5. **A layer that fails says so.** Nothing is invented in its place, and the layers after it are written without it.
6. **Layer 3 and the judges always use the free tier** when there is a key, so that the opposition does not come from the model that wrote the case.

## 4. Known Limits
* A model can still misquote. The app supplies the passages and prints them, but does not check the citations in an answer against them.
* The cards in `data/uploads/` describe books. They do not contain their texts.
* There is no login. Anyone who can reach the port can use the models.
* On Vercel, uploads and generated topics are not kept.
