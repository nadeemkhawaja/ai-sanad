---
name: AI-Sanad
description: A cream broadsheet where every claim is set in type beside its chain of transmission.
colors:
  ink: "#0a0a08"
  ink-2: "#2c2c28"
  ink-3: "#5a5a52"
  ink-4: "#66665c"
  paper: "#faf8f3"
  paper-2: "#f2efea"
  paper-3: "#e8e4dc"
  press-red: "#c41230"
  press-red-bright: "#e01d3f"
  inquiry-gold: "#8a6508"
  rule: "rgba(10,10,8,0.15)"
  rule-heavy: "rgba(10,10,8,0.7)"
  ok: "#17683f"
  info: "#1d5fa8"
  warn: "#9a6408"
  ok-ink: "#4ade80"
  info-ink: "#60a5fa"
  warn-ink: "#fbbf24"
  weak-ink: "#f87171"
  on-ink: "#faf8f3"
  on-ink-2: "rgba(250, 248, 243, 0.62)"
  focus: "#c41230"
typography:
  masthead:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(1.4rem, 3.5vw, 2.2rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.02em"
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(1.1rem, 2.5vw, 1.7rem)"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "normal"
  title:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "normal"
  quote:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "Libre Baskerville, Georgia, serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  body-article:
    fontFamily: "Libre Baskerville, Georgia, serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.85
    letterSpacing: "normal"
  deck:
    fontFamily: "Libre Baskerville, Georgia, serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.12em"
  label-micro:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "9px"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "0.2em"
  label-loud:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "15px"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "0.2em"
  numeral:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "36px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "normal"
  data:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "9px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.05em"
  data-value:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "normal"
  script-naskh:
    fontFamily: "Noto Naskh Arabic, Arabic Typesetting, Segoe UI, Tahoma, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 2
    letterSpacing: "normal"
rounded:
  none: "0px"
  full: "50%"
spacing:
  hairline: "2px"
  xs: "4px"
  sm: "6px"
  md: "10px"
  lg: "14px"
  xl: "16px"
  section: "1.5rem"
  page: "2rem"
  gutter: "2rem"
components:
  button-press:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label-loud}"
    rounded: "{rounded.none}"
    padding: "16px"
    width: "100%"
  button-press-hover:
    backgroundColor: "{colors.press-red}"
    textColor: "{colors.paper}"
  button-press-disabled:
    backgroundColor: "{colors.ink-3}"
    textColor: "{colors.paper}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "3px 10px"
  button-ghost-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-tone-pill:
    backgroundColor: "transparent"
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "4px 12px"
  button-tone-pill-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "8px 10px"
    width: "100%"
  input-field-focus:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  card-topic:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "11px 13px"
  card-topic-hover:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
  card-topic-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  chip-badge:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  chip-badge-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "4px 10px"
  nav-item-hover:
    backgroundColor: "transparent"
    textColor: "{colors.press-red}"
  panel-header:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 14px"
  banner-edition:
    backgroundColor: "{colors.press-red}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 2rem"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.data-value}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
    width: "320px"
---

# Design System: AI-Sanad

## Overview

**Creative North Star: "The Printed Isnad"**

A hadith is only as good as its chain. Before you read what was said, you read who carried it, from whom, and how reliably — and the chain is not a footnote, it is part of the text. This interface is that discipline made visual. Every layer of reasoning arrives with its transmission printed beside it: which model spoke, at which provider, drawing on which sources, at what token cost. Print is the medium that forces attribution, so the surface is a broadsheet — cream paper, black ink, hairline rules, and columns of set type. Nothing here floats, glows, or animates its way to authority. Authority is a byline and a citation.

The temperament is **scholarly and quiet**: closer to a manuscript than a newsroom. Type and rules carry the page; motion is a rare exception, not an ambience. Density is high and deliberate — 13px body copy, 9–11px labels, hairline dividers instead of gaps — because the reader came for substance and the format should let a great deal of it sit on one screen without shouting. The paper carries a faint SVG grain at 2.5% opacity, and that is the loudest texture in the system.

This world was chosen **against** a specific one, and the rejection is binding. AI-Sanad is the opposite of the default AI-product interface: not dark, not purple, not glowing, not gradient-accented, not rounded-sans, not a vertical stack of floating cards. Future work may not drift back toward that world under any justification. Where this system needs more presence, it finds it in scale, weight, rule-thickness, and inversion — never in light effects.

**Key Characteristics:**

- Cream paper (`#faf8f3`) and near-black ink (`#0a0a08`) carry ~95% of every screen.
- Four typefaces with four non-overlapping jobs: Playfair Display speaks, Libre Baskerville explains, Barlow Condensed labels, Courier Prime measures.
- Zero corner radius on every rectangle; circles only for status dots.
- Zero shadows. Depth is rules, tonal paper layering, and ink-block inversion.
- Body copy sets in two columns with a hairline column rule, collapsing to one below 768px.
- Press Red is the only saturated color in normal use, and it is rationed.

## Colors

An ink-and-paper system with one rationed accent, one reserved semantic hue, and a small quarantined set of score colors.

### Primary

- **Ink** (`#0a0a08`): the text color, and the fill for every inverted block — panel headers, the PRESS button, selected topic cards, selected pills, the toast, the host nameplate. Inversion is how this system says "active" or "authoritative." It is not quite black; the slight warmth keeps it seated on cream rather than punching through it.
- **Ink 2** (`#2c2c28`): running body copy inside articles, toggle borders, secondary nav text. The reading color, one step softer than headline ink.
- **Ink 3** (`#5a5a52`): labels, decks, captions, unselected pill text, disabled PRESS state.
- **Ink 4** (`#66665c`): the quietest legible tier — telemetry labels, placeholders, empty-state copy, pending status. Nothing below this exists.

### Secondary

- **Press Red** (`#c41230`): the stop-press ink. It carries kickers, the edition banner, the LIVE tape, fallacy alerts, the running-status badge, the topic-card check mark, italic emphasis inside headlines, and the hover state of nearly every ink button. It is the one saturated color the eye is allowed to hunt for.
- **Press Red Bright** (`#e01d3f`): a lighter sibling held in reserve; declared in tokens, essentially unused in the current implementation. Do not spend it without a reason Press Red can't serve.

### Tertiary

- **Inquiry Gold** (`#8a6508`): the color of the system asking rather than asserting. It marks exactly two things — the Socratic interlude (border, header bar, submit button, on a `#fffdf5` warm-paper ground) and the "thinking" status dot. It is a semantic reservation, not a decorative accent.

### Neutral

- **Paper** (`#faf8f3`): the page, and the fill of every input, field, and unselected surface.
- **Paper 2** (`#f2efea`): the first layer up — accordion headers, archive headers, hover states, the export strip, lit telemetry cells, and the inset ground behind recommendations.
- **Paper 3** (`#e8e4dc`): the deepest tonal step — score-bar tracks and the numeral of an un-run layer.
- **Rule** (`rgba(10,10,8,0.15)`): the hairline. Sections, rows, columns, and article footers are separated by this and nothing else.
- **Rule Heavy** (`rgba(10,10,8,0.7)`): the structural stroke — grid borders, field borders, box outlines, and the `3px double` masthead and front-page terminators.

### Verdict & Status States

These come in two sets, because the system prints them on both grounds. Picking the wrong set is the bug, not the hue.

**On paper** — printed-ink hues, each ≥4.5:1 on `--paper`:
- **Ok** (`#17683f`, 6.41:1): the idle host-status dot, the ok rail on paper insets, the flowchart's positive stroke.
- **Info** (`#1d5fa8`, 6.08:1): informational status, the local-provider badge.
- **Warn** (`#9a6408`, 4.71:1): an ochre deliberately distinct from Inquiry Gold, so a caution never reads as a question.

**On ink** — lifted hues for the Score Card head, toast rails, and dots on ink blocks, each ≥7:1 on `--ink`:
- **Ok Ink** (`#4ade80`, 11.37:1), **Info Ink** (`#60a5fa`, 7.79:1), **Warn Ink** (`#fbbf24`, 11.87:1), **Weak Ink** (`#f87171`, 7.16:1).

### Named Rules

**The Ink and Paper Rule.** Two colors do the work. Any third color on a screen must be able to name its job in one word — accent, inquiry, or score. A color with no job is not added.

**The Reserved Gold Rule.** Inquiry Gold belongs to the moments the system stops asserting and starts asking. Never use it for output, success, warning, or general warmth. If a new feature interrogates the user or itself, it may claim gold; nothing else may.

**The Scorecard Exception.** The verdict hues are the only colours from outside the ink/paper/red/gold world, and they are quarantined to numeric verdict states, status dots, and toast rails. Never promote one into a UI accent, a button, a border, or a chart series.

**The Two Grounds Rule.** Every semantic colour has a paper variant and an ink variant, and they are not interchangeable. Before using one, ask which ground it will print on: `--ok` on cream, `--ok-ink` on an ink block. Reaching for the wrong one is how the Score Card ended up unreadable once already.

**The Inversion Rule.** Emphasis is a filled ink block with paper-colored text, not a shadow, a glow, or a tint. Selected, active, primary, and authoritative all render the same way: ink fill, paper type.

## Typography

**Display Font:** Playfair Display (with Georgia, serif)
**Body Font:** Libre Baskerville (with Georgia, serif)
**Label Font:** Barlow Condensed (with Arial Narrow, sans-serif)
**Data/Mono Font:** Courier Prime (with Courier New, monospace)
**Script Font:** Noto Naskh Arabic (with Arabic Typesetting, Segoe UI, Tahoma) — Arabic and Urdu body copy only. Not loaded while the app is English only

**Character:** A 19th-century broadsheet pairing. Playfair's high-contrast Didone at weight 900 gives the masthead and headlines their editorial authority; Libre Baskerville's generous x-height makes small-size two-column reading survivable; Barlow Condensed, uppercase and letterspaced, does every piece of chrome; Courier Prime marks anything measured — token counts, latency, timestamps, model IDs — so numbers read as instrument output rather than prose.

### Hierarchy

- **Masthead** (Playfair 900, `clamp(1.4rem, 3.5vw, 2.2rem)`, line-height 1, `-0.02em`): the paper name, once per page.
- **Display** (Playfair 900, `clamp(1.1rem, 2.5vw, 1.7rem)`, line-height 1.1, `-0.02em`): the front-page headline. Italic spans inside it take Press Red.
- **Headline** (Playfair 700, `1.3rem`, line-height 1.15): each layer's article headline and the coaching column title (italic there).
- **Title** (Playfair 700, `13px`, line-height 1.25): topic-card heads and archive entries.
- **Quote** (Playfair italic 700, `16px`, line-height 1.4): pull quotes, which span all columns and sit between a `3px double` top rule and a hairline bottom rule.
- **Body** (Libre Baskerville 400, `13px`, line-height 1.55): the base document size, inputs, and general copy.
- **Body Article** (Libre Baskerville 400, `14px`, line-height 1.85, two columns, `2rem` gutter): layer output and coaching copy — the only type in the system set larger than base, because it is the only type meant to be read continuously.
- **Deck** (Libre Baskerville italic 400, `12px`): standfirsts, article decks, transcript text, verdict prose. Italic is the system's voice for "this is commentary, not chrome."
- **Label** (Barlow Condensed 800, `11px`, `0.12em`, uppercase): nav items, panel headers, pills, buttons, config labels.
- **Label Micro** (Barlow Condensed 900, `9px`, `0.2em`, uppercase): section eyebrows, bylines, kickers, exchange bylines. The widest tracking in the system.
- **Label Loud** (Barlow Condensed 900, `15px`, `0.2em`, uppercase): the PRESS button and the Arena run button.
- **Numeral** (Barlow Condensed 900, `36px`, line-height 1): layer numbers and match scores. Layer numerals sit at Paper 3 until the layer completes, then take that layer's assigned color.
- **Data** (Courier Prime 400, `8–11px`, `0.05–0.1em`): telemetry labels, model IDs, source footnotes, badges, timestamps.
- **Data Value** (Courier Prime 700, `16px`): telemetry values and toast copy.

### Named Rules

**The Four Voices Rule.** Playfair speaks, Libre Baskerville explains, Barlow Condensed labels, Courier Prime measures. No family may take another's job, and there is no fifth family. Noto Naskh Arabic is a script substitution for `ar`/`ur` body copy, not a fifth voice.

**The Uppercase Label Rule.** Every use of Barlow Condensed is uppercase, tracked at `0.04em` or wider, and weight 700 or heavier. Barlow never sets a sentence. If a string needs sentence case, it is not a label — set it in Libre Baskerville.

**The Instrument Rule.** Anything the machine measured — tokens, seconds, efficiency ratios, model identifiers, file names, dates — is Courier Prime. Anything the machine argued is Libre Baskerville. The reader can tell measurement from claim at a glance without reading either.

## Layout

A centered broadsheet: `max-width: 1200px`, `2rem` horizontal padding, `6rem` of bottom air. Above it, a sticky masthead (`z-index: 100`) closed by a `3px double` rule.

The front page is a `1fr / 2px / 2.5fr` grid — a narrow left column for the standfirst, an explicit divider element, and a wide right column for the topic selector. This is the system's only asymmetric grid and it is the page's signature.

Below it, everything is bordered blocks in a single column: the config block (`3` equal columns inside), the reference documents accordion, the PRESS button, and then the pipeline. Each pipeline layer is an article opened by a `3px solid` ink top border, with a `52px` left indent on the body and footer that leaves the layer numeral hanging in the margin — the one place the system uses whitespace rather than a rule to create structure.

**Density and rhythm.** Component padding lives on a `2 / 4 / 6 / 10 / 14 / 16px` scale; vertical separation between major blocks is `1.5rem`; the page gutter and column gutter are both `2rem`. Grids use `gap: 0` and let shared borders do the separating, which is why the topic grid, telemetry box, and flowchart notes all read as single ruled tables rather than as collections of cards.

**Responsive.** Two breakpoints: `768px` and `480px`. At 768px the front-page grid collapses to one column and the divider disappears; two-column article and coaching copy collapse to one; the score card, match combatants, and masthead nav stack; the telemetry box drops to 3 columns; the masthead scrolls away with the page, because sticky it would hold a third of a phone screen; and base font size drops to 12px. At 480px the config grid collapses to a single column and the telemetry box to 2. An `@supports` block adds `env(safe-area-inset-bottom)` padding for iOS.

**Right-to-left.** The app is English only since `e9fca53`, which removed the complete RTL layer this system had. If Arabic or Urdu returns, restore that layer from git history rather than designing a new one: `html[dir="rtl"]` flips the masthead nav order, the category strip, article and coaching copy, footers, accordion heads, config, live turns, and archive entries; `html[lang="ar"]` and `html[lang="ur"]` swap body copy to Noto Naskh Arabic at `15px/2.0`.

### Named Rules

**The Rule, Not The Box Rule.** Separation is a `1px` hairline or a `3px double` terminator. Not a gap, not a shadow, not a rounded container. When two things need to be distinguished, draw the line.

**The Shared Border Rule.** Grids set `gap: 0` and take a single outer border, with children carrying `border-right` and `border-bottom` and `:last-child` / `:nth-child(Nn)` clearing the edges. New grids follow this construction so they read as tables, not as card decks.

**Touch.** Under `(pointer: coarse), (max-width: 768px)` every control takes a real 44px minimum with genuine padding, not an invisible overlay — an overlay wide enough to matter would overlap its neighbours in these tightly packed rows. The type size never changes; only the padding does. Fields are the exception: they set at 16px, because iOS zooms the whole page in on anything smaller.

### Named Rules

**The One Breakpoint Block Rule.** There is exactly one `@media (max-width: 768px)` block and one `@media (max-width: 480px)` block. Add to them; never open a third. Two competing 768px blocks previously fought over `.topic-grid`, `.tele-box`, and `.match-combatants`, and the loser's `display: none` on the masthead nav left API-key settings with no route in on a phone.

## Elevation & Depth

**This system has no shadows.** Not one `box-shadow` is used for elevation anywhere in the stylesheet; the only `box-shadow` present is the expanding ring of the `recording-pulse` keyframe on an active microphone button, which is a state signal, not a lift.

Depth comes from three devices, in this order:

1. **Rules.** A hairline is one step of separation; a `3px double` rule is a hard terminator (masthead bottom, front-page bottom, pull quotes, the coaching column); a `2px` or `3px` solid border marks a whole region as a unit (fallacy alert, score inset, match report, broadcast booth, each pipeline article).
2. **Tonal paper layering.** Paper → Paper 2 → Paper 3 is the entire elevation ramp. A raised surface is a slightly warmer, slightly darker cream — never a lifted one.
3. **Ink inversion.** The strongest level is a solid ink block with paper type. Panel headers, primary buttons, selected states, and the toast all live at this level, and there is nothing above it.

### Named Rules

**The Flat Paper Rule.** Surfaces sit on the page, not above it. If a new element needs to read as elevated, give it a heavier border, the next tonal step, or ink inversion. Adding a shadow to this system breaks it.

## Shapes

Rectilinear without exception. Every box, button, field, badge, card, panel, grid cell, and alert has `border-radius: 0`, including the toast and the modal. `appearance: none` strips native chrome from selects and replaces the caret with an inline SVG chevron in ink.

Circles exist only as status indicators, all at `border-radius: 50%` and all between 5px and 10px: the ticker dot, the category accent dot, the host-status dot, and Arena round dots.

The system's recurring silhouette is **the ruled table** — an outer `rule-heavy` border enclosing cells divided by shared borders — and **the inverted header bar**: a solid ink strip carrying an uppercase Barlow label, sitting on top of a bordered body. Those two shapes account for most of the interface.

### Named Rules

**The Zero Radius Rule.** `border-radius: 0` on every rectangle, with no exception for "small" elements or "friendly" controls. Curvature in this system belongs to circles that indicate state, and to nothing else.

Radius holds at `0` everywhere; the language buttons, settings badge, and waveform bars that had drifted to 5px, 3px, and 1px are back on the rule.

## Components

### Buttons

- **Shape:** square (`0` radius), always.
- **PRESS (primary action):** full-width, `16px` padding, ink fill, paper text, Label Loud type. On hover, a Press Red panel wipes across from `left: -100%` to `0` over `0.3s` behind `z-index: 1` content — the system's one theatrical gesture, and it is reserved for the button that runs the pipeline. Disabled drops to Ink 3 and suppresses the wipe.
- **Ghost (`.art-btn`, `.export-btn`):** transparent with a `rule-heavy` border and Ink 3 label type; hover inverts to ink fill with paper text over `0.15s`. This is the default for secondary actions.
- **Pill (`.tone-pill`, `.sub-btn`):** bordered or borderless uppercase labels that invert to ink fill when selected. Sub-category pills are the exception — they select with Press Red text and a Press Red `3px` bottom border instead of inverting.
- **Hover convention:** ink-filled buttons go Press Red on hover; transparent buttons go ink-filled. Everything transitions `0.15s`.
- **Focus:** a square 2px Press Red outline at 2px offset, applied through `:focus-visible` so a mouse user never sees it. On ink-filled surfaces it switches to paper at `-4px` offset so the ring stays inside the block and legible.

### Chips / Badges

- **Style:** `1px` border with `currentColor`, `1px 6px` padding, Courier Prime at `9px`. Square.
- **State:** default is ink-on-transparent; active inverts to ink fill with paper text. The article status badge uses the same shape with three states — running (Press Red, blinking), done (ink), failed or skipped (Press Red, still).

### Cards / Containers

- **Corner style:** square.
- **Background:** Paper at rest, Paper 2 on hover, ink fill when selected (with label text dropping to Paper 3 and sub-text to `rgba(255,255,255,0.7)`).
- **Shadow strategy:** none — see Elevation & Depth.
- **Border:** cards do not own borders. They sit inside a grid with a single outer `rule-heavy` border and separate via shared `border-right` / `border-bottom`.
- **Internal padding:** `11px 13px` for topic cards; `14px` for panel bodies.

### Inputs / Fields

- **Style:** Paper fill, `1px` `rule-heavy` border, square, `8px 10px` padding, Libre Baskerville at `13px`. Long-form and topic inputs set italic; model names and addresses set in Courier Prime.
- **Focus:** the border darkens from `rule-heavy` to solid ink over `0.15s`. There is no ring, no glow, no color shift.
- **Selects:** native chrome removed; an inline SVG chevron in ink sits `8px` from the right edge with `26px` of reserved padding.

### Navigation

- **Masthead:** sticky, cream, closed by a `3px double` rule. Nav items are uppercase Barlow at `12px/700`, separated by `1px` right borders, with the last child's border cleared. Hover and active both take Press Red; active adds an underline at `3px` offset.
- **Category strip:** uppercase Barlow tabs over a `2px` solid ink baseline, each pulled down `-2px` so the active tab's ink fill meets the line. Each carries a 5px accent dot in its category color (`#136b4f` Quran, `#075985` Hadith, `#9a3009` Islam QA, `#6b21a8` Top 10 — each ≥5.8:1, since the same value also sets the 9px topic-card eyebrow) — the one place category color appears.
- **Mobile:** below 768px the masthead nav wraps, stays complete, and scrolls away with the page.

### Pipeline Article (signature component)

The system's defining pattern, and the visual form of the North Star. Each layer renders as:

- A `3px solid` ink top border (Ink 3 while loading; the layer's assigned color once done).
- A hanging `36px` Barlow numeral in a `40px` right-aligned gutter, Paper 3 until the layer completes.
- A Label Micro section eyebrow whose `::after` pseudo-element extends a hairline rule to the end of the line — the detail that makes each layer read as a printed section head.
- A Playfair headline, then an italic deck that prints the transmission: `By AI Scholar · {sources} · {passages supplied} · {seconds} · {Role} ({PROVIDER}) · {model-id} · {efficiency}`. **This line is non-negotiable.** It is the isnad, and PRODUCT.md records model and source transparency as binding.
- A status badge, a hairline rule, then body copy in two columns at `14px/1.85` with a hairline column rule.
- A footer at `52px` indent carrying Courier Prime telemetry (`↑ in`, `↓ out`, `eff`) and ghost buttons.

Layers enter with `article-in` — `0.4s` of opacity plus an `8px` upward translate. Layer colors are currently L1 Ink 2, L2 Press Red, L3 Ink 3, L4 Inquiry Gold, L5 Ink; these values are documented as observed, not as a rule, and may be reassigned.

### Telemetry Box

Five equal cells in a single bordered grid, divided by `rule-heavy` verticals. Each cell: a `8px` Courier Prime uppercase label over a `16px/700` Courier Prime value over a `9px` unit. An updated cell lights to Paper 2 over `0.3s`. Drops to 3 columns below 768px.

### Toast ("Telegram")

Fixed bottom-right, ink fill, paper text, Courier Prime at `12px`, a `2px` paper border, and a `4px` left rail in `#4ade80` (ok) or Press Red (error). Enters by sliding from `translateY(150%)` with a slight overshoot (`cubic-bezier(.34,1.56,.64,1)`, `0.3s`) — the only spring easing in the system.

### Motion vocabulary

Transitions are `0.12–0.2s` on color and border, `0.3s` on the PRESS wipe and toast, and `1.2s` `cubic-bezier(.25,1,.5,1)` on score bars filling. Entrances are `article-in` at `0.25–0.4s`.

### Named Rules

**The Quiet Motion Rule.** Motion acknowledges an action or announces an arrival, then stops. A `0.15s` color transition is the default and needs no justification; anything that loops indefinitely does.

**Reduced motion.** `prefers-reduced-motion: reduce` is honoured with targeted rules, not a blanket kill. Every looping indicator here encodes a state — live, composing, speaking, thinking, recording — so each keeps its colour and drops only the movement; the recording button trades its pulse for a static ring, score bars land at their value, and the PRESS wipe becomes a plain hover. Nothing that told you something stops telling you.

**The Quiet Loop Budget.** Four indefinite loops remain — the ticker-dot blink, the typewriter cursor, the status-dot blinks, and the recording pulse — and each marks a genuinely live state. That is the ceiling. Adding a fifth requires retiring one.

## Do's and Don'ts

### Do:

- **Do** print the transmission on every layer of output — role, provider, exact model, and sources — in the italic deck position. This is the North Star made literal and PRODUCT.md makes it binding.
- **Do** reach for ink inversion when something needs to read as primary, active, or authoritative (ink fill `#0a0a08`, paper text `#faf8f3`).
- **Do** separate with rules: `1px rgba(10,10,8,0.15)` for rows and columns, `3px double rgba(10,10,8,0.7)` for hard terminators.
- **Do** build new grids with `gap: 0`, one outer `rule-heavy` border, and shared child borders cleared at the edges.
- **Do** set every measured value — tokens, latency, ratios, model IDs, dates, file names — in Courier Prime, and every argued claim in Libre Baskerville.
- **Do** keep uppercase Barlow Condensed at `0.04em` tracking or wider, weight 700+, and `13px` or smaller.
- **Do** keep the "not a fatwa" disclaimer and citation apparatus in visible, unstyled-down type. PRODUCT.md forbids burying them, and this system has no "de-emphasized" tier below Ink 4 for them to fall into.
- **Do** restore the RTL and Naskh layers from git history if Arabic or Urdu returns, rather than designing new ones.
- **Do** give every new control a real `<button>`, a `:focus-visible` ring, and a 44px touch floor. A `<div onclick>` is not a control.
- **Do** escape model output and uploaded filenames *before* applying markdown formatting, never after.
- **Do** check which ground a semantic colour will print on and take the matching variant.

### Don't:

- **Don't** introduce dark surfaces, glow, gradients, rounded-sans UI type, or a stack of floating cards. This system was built as the explicit opposite of that world and the user has confirmed the rejection as binding.
- **Don't** add a `box-shadow` for elevation. Use a heavier border, the next tonal paper step, or ink inversion.
- **Don't** round a rectangle. `border-radius: 0` holds everywhere.
- **Don't** spend Inquiry Gold on anything but inquiry, or promote a score color (`#4ade80`, `#60a5fa`, `#fbbf24`, `#f87171`) into a UI accent.
- **Don't** let Press Red become ambient. It marks the alert, the live state, the kicker, and the hover — not surfaces, not large fills, not decoration.
- **Don't** set running prose in Barlow Condensed or add a fifth type family.
- **Don't** add a new indefinite animation. The four that exist are the ceiling for a scholarly, quiet temperament.
- **Don't** open a third `@media (max-width: 768px)` block. There is one; add to it.
- **Don't** style the disclaimer down. It sets in `--ink2` at 12px, and it is binding product truth, not fine print.
- **Don't** hard-code a hex where a token exists.
