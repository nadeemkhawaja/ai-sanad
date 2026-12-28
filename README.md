# AI-Sanad — Islamic Reasoning Strategist

> **Hosted by AI Scholar** — a 5-layer AI reasoning pipeline for structured Islamic discourse.

AI-Sanad takes a question from classical or contemporary Islamic discourse and reasons
through it in five layers: it maps the landscape, builds the strongest case, argues the
other side, audits its own weaknesses, and weighs both sides. Every layer is given the same
verses and hadith, looked up in a library that ships with the app, and is told to cite them
precisely or say that it is unsure.

> ⚠️ **Disclaimer:** AI-Sanad is a reasoning exercise for study and reflection. It is not a
> mufti and its output is not a fatwa. AI models can misquote sources — verify every citation
> with qualified scholars.

---

## How to Run

You need Node.js 20.19 or later (for version 22: 22.12 or later) and at least one model.

```bash
cp .env.example .env   # then fill in a model, see below
./start.sh             # builds the interface, starts on http://localhost:3210 and opens it
./stop.sh              # stops the server
PORT=4000 ./start.sh   # use a different port
```

```bash
npm run dev            # development with hot reload, on http://localhost:5173
npm test               # the test suite
```

**On your phone.** Other devices on your network can open `http://<this computer's address>:3210`;
the address is printed when the server starts. Browsers allow the microphone only on https and
localhost, so type your side of a Live Debate there.

**Who can use it.** There is no login: anyone who can reach the port can use your models and
search your documents. `HOST=127.0.0.1 ./start.sh` keeps it to this computer.

---

## Models

Set up either of these in `.env`, or both:

- **A local model**: `LOCAL_LLM_BASE_URL` and `LOCAL_LLM_MODEL`. Works with Ollama, LM Studio,
  vLLM and anything else that offers OpenAI-style chat completions. Private, and no key needed.
- **Free-tier keys** for any of Groq, OpenRouter, Gemini, Mistral and NVIDIA. When one fails or
  takes over 10 seconds, the server asks the next, so more keys mean fewer interruptions.

Three model groups work independently, so that the criticism does not come from the model that
wrote the argument:

| Group | Used for | Model |
|---|---|---|
| Primary | Layers 0, 2 and 5, the score card, the coach, the Socratic drill, AI Scholar in Arena and Live Debate | Your local model if there is one, otherwise the free tier |
| Secondary | Layers 1 and 4, the Arena opponent, new topics | The free tier |
| Tertiary | Layer 3, and the Arena and Live Debate judge | Always the free tier. Without any key, the primary's local model |

⚙ Settings can switch the primary and secondary groups between local and free tier. Every
answer names the model that wrote it.

**What leaves your network.** API keys stay on the server, and the interface never asks for one.
Whatever goes to the free tier is seen by every provider that is asked, also one that turns out
busy or slow: your question, the layers so far, and matching passages from your documents. To keep
those private, set up a local model and no keys.
The microphone in Live Debate uses the browser's own speech recognition, which in Chrome sends the
audio to Google. The page also loads its fonts from Google Fonts.

---

## Sources

- **The library**: the Quran (Pickthall's English translation) and ten hadith collections, 42,333
  verses and hadith in `data/library/`. Every question is searched in it. The Quran and Sahih
  Muslim always get places among the results, and gradings are shown where the collection has them.
  `node scripts/fetch-library.mjs` downloads it again.
- **Your documents**: `.pdf`, `.md` and `.txt` files up to 10 MB, added under Reference Documents
  or dropped into `data/uploads/`. Only passages that match the question are used. Scanned PDFs
  have no text to read: run OCR on them first.
- **Named works**: each sub-category lists classical works, and two different ones are dealt to
  each layer. The models know these only from training. The app does not contain their text.

The passages are listed above the layers, so a reader can check a citation against them.

---

## Features

- 🧠 **5-Layer SCIPAB Pipeline** — L0 Fallacy → L1 Context → L2 Arguments → L3 Counter → L4 Critique → L5 Verdict
- 🕌 **Topic catalog** — Quran, Hadith, Islam QA and ten contemporary questions, plus your own question. One new topic is generated per session
- 📖 **Citation discipline** — Surah:Ayah, hadith collection, number and grading, or a plain "I am not certain"
- 📊 **AI Telemetry** — tokens, time and efficiency for every layer, and what to do about them
- 🏅 **Score card and coaching** — four scores, one strength, one weakness, one quick win
- ⚔️ **Arena** — AI Scholar debates an opponent persona, and a third model judges
- 🎤 **Live Debate** — argue against AI Scholar yourself, by voice or by typing
- 🗂 **Archive and export** — the last 20 runs, kept in your browser; Markdown, text, JSON, print to PDF, share link

---

## Deploying

**Your own server.** Copy the project over, then `npm install`, `npm run build` and `npm start`,
under systemd or another service manager ([ai-sanad.service](ai-sanad.service) is an example).
`./deploy.sh` does the copying and restarting; it reads the server's address from `deploy.env`,
which stays out of git. Start from [deploy.env.example](deploy.env.example).

**Vercel.** `vercel.json` is set up: import the repository and add the free-tier keys as
environment variables. Three things differ there, because its functions share no disk and cannot
reach your network:

- Uploaded documents work for the session, but are not kept on the server.
- Generated topics can disappear at any time.
- A local model must have an address on the internet.

---

## Project Structure

```
ai-sanad/
├── index.html             ← The page (Vite entry)
├── src/
│   ├── main.js            ← The interface: form, pipeline, prompts, Arena, Live, archive, settings
│   ├── record.js          ← A finished run: telemetry insights and exports
│   ├── format.js          ← Safe HTML from model output, and other text helpers
│   └── style.css
├── lib/                   ← Shared by the server, the Vercel functions and the browser
│   ├── handlers.mjs       ← Every API endpoint
│   ├── free-providers.mjs ← Free-tier models and the order they are tried in
│   ├── library-search.mjs ← Choosing verses and hadith for a question
│   ├── search.mjs         ← Text ranking
│   ├── catalog.mjs        ← Topics, positions and named works
│   ├── documents.mjs, uploads.mjs, topics.mjs   ← Reading and storing files and topics
│   └── guards.mjs         ← Address and cross-site checks
├── server/                ← Express: app.js (routes), index.js (start-up)
├── api/                   ← The same endpoints as Vercel functions
├── scripts/               ← dev.js (Express + Vite), fetch-library.mjs, fetch-scholars.mjs
├── data/
│   ├── library/           ← Quran and hadith, as searched by the app
│   ├── uploads/, topics.json   ← Your documents and generated topics (not in git)
│   └── scholars/          ← Bibliography of five scholars. Not used by the app yet
├── docs/, PROMPTS.md      ← The SCIPAB framework, telemetry, flowchart and prompts
└── tests/                 ← Vitest
```

### API

| Endpoint | Does |
|---|---|
| `GET /api/status` | Which models the server can use |
| `POST /api/free-chat` | Asks the free tier |
| `POST /api/local` | Asks the local model |
| `GET /api/library/search?q=&position=&limit=` | Finds verses and hadith |
| `GET /api/uploads?q=&position=` | Lists documents and finds passages in them |
| `POST /api/upload`, `DELETE /api/uploads/:receipt` | Adds a document, removes one added this session |
| `GET`, `POST /api/dynamic-topics` | Reads and adds generated topics |

---

MIT License · Built by Nadeem Khawaja
