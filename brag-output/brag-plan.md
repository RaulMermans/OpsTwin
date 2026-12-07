# Brag Plan: OpsTwin

## What is this app?
OpsTwin is a digital-twin lab for support operations: it simulates a customer-support process and compares possible changes before anyone changes the live queue.

## The angle
The product’s own rule is the hook: simulate first, automate later. The video treats OpsTwin as a decision lab, not a dashboard — it shows two competing fixes, then the evidence that refuses to pick a winner.

## Hook (first 2-3 seconds)
Full-frame mineral field. Wordmark **OpsTwin**. Then the Jira lab line, large and still: **Simulate before you automate.**

## Key moments (the middle)
- The landing claim, verbatim: customers are waiting too long; test two fixes before changing the real operation.
- Two result cards from the guided lab: **Add one Level 1 agent** vs **Faster triage**.
- The product’s closing line on the result: **This is comparative simulation evidence, not a recommendation.**

## Outro / punchline
Wordmark. Then: **The current operation is still a valid alternative.**

## User flow worth showing
Landing → guided comparison of two changes → observed result with uncertainty (the evidence does not prescribe a decision).

## Tone
- Preset: polished
- Creative direction: a quiet operations brief, not a SaaS launch
- Interpretation: slow reveals, mixed-case type, one idea per scene, no jokes that fight the product

## Format: landscape — 1920x1080
## Duration: 21 seconds

## Visual identity (from the project)
- Background: `#e9efed` (mineral)
- Paper: `#f8faf9`
- Accent: `#0f6b5d` (teal)
- Amber rule: `#a76216`
- Text: `#172320` (graphite)
- Muted: `#596762`
- Display font: Newsreader (editorial; product headlines are Segoe UI which Hyperframes will not treat as distinctive)
- Body font: Segoe UI / Arial family via Source Serif pairing — UI recreations stay sans: `IBM Plex Sans` is banned-adjacent; use **Instrument Sans**? Avoid Inter/Roboto. Use **Figtree**? Safer: **IBM Plex Serif** + **IBM Plex Mono** for data. Product UI screenshots carry the real type.
- Strongest visual element: oversized landing headline on mineral, teal result bar, two paper comparison cards

## Share copy (draft)
OpsTwin: simulate before you automate. Two support-queue changes, one comparison, and evidence that still refuses to decide for you.

## Audio direction
- Role: sparse professional accents over a warm bed
- Music: `happy-beats-business-moves-vol-11-by-ende-dot-app.mp3`
- Music treatment: start at 0, volume ~0.22, gentle fade-in 0.4s, fade under the last logo from ~19.5s
- Music cue guidance: preset `assets/music/cues/happy-beats-business-moves-vol-11-by-ende-dot-app.music-cues.md`. Strong cues for major moments: **1.60s** hook line, **3.70s** landing reveal, **8.96s** comparison cards, **17.91s** outro. Beat-grid for sequential cards around 9.50 / 10.54 / 11.60
- Audio-reactive treatment: subtle; mineral glow / rule line presence from RMS/bass. No waveform
- SFX posture: sparse; low HF-risk impacts and soft card slides
- Audio-coupled moments: hook line at 1.60; two cards then the inconclusive line; logo at 17.91
- Restraint rule: no whooshes, no UI click storms, no bells on every cut

## Music cue guidance
Track tempo ~115 BPM. Planning window 0–25s. Strong cues in window: 1.60, 3.70, 5.80, 6.34, 8.96, 9.50, 12.65, 17.91, 22.65, 24.23. Lock three: 1.60, 8.96, 17.91. Ignore 5.80/6.34 to keep the landing headline readable.

## Storyboard

### Scene 1 — Hook — 3.70s
Mineral full bleed, hairline graphite rule, wordmark top-left, edition **SUPPORT OPERATIONS**. Hero line: **Simulate before you automate.** Sequential/interaction: wordmark then line. Audio intent: first strong beat lands the line. Audio-coupled idea: beat-aligned reveal at 1.60s. Music: bed in. Transition mood: slow blur crossfade → Scene 2

### Scene 2 — The problem — 5.26s
Product landing screenshot (fictional support scenario, no personal records) with overlay eyebrow **A FICTIONAL SUPPORT-TEAM SCENARIO** and the shortened headline **Customers are waiting too long for support.** Hold long enough to read. Sequential/interaction: none. Audio intent: continue bed. Audio-coupled idea: none. Music: bed. Transition mood: blur crossfade → Scene 3

### Scene 3 — Two fixes — 4.74s
Paper cards matching the guided result: **Add one Level 1 agent** (average change 0.52 min) and **Faster triage** (average change −0.73 min). Caption from the product: **Better in 24 of 50 matched tests (48%).** Sequential/interaction: cards arrive one by one on the beat grid. Audio intent: two soft card sounds. Audio-coupled idea: card sequence. Music: bed. Transition mood: blur crossfade → Scene 4

### Scene 4 — Evidence, not a decision — 4.21s
Guided-result screenshot (placeholder scenario, no people). Overlay the product line: **This is comparative simulation evidence, not a recommendation.** Sequential/interaction: none. Audio intent: quiet. Audio-coupled idea: none. Music: bed. Transition mood: gentle crossfade → Scene 5

### Scene 5 — Outro — 3.09s
Wordmark **OpsTwin**. Closing line from product principles: **The current operation is still a valid alternative.** Sequential/interaction: none. Audio intent: music fades; one soft impact on the wordmark. Audio-coupled idea: logo at 17.91s. Music: fade. Transition mood: none (final)

## Duration check
3.70 + 5.26 + 4.74 + 4.21 + 3.09 = **21.00s**
Reading floors: hook 4 words (~1.2s + 0.8s hold after 1.60) OK; landing fragment ~7 words (~2.1s) OK; two card titles + one shared 48% line OK; result sentence 10 words (~3.0s) OK.

## Runtime notes
- `--voice` off. No narration track.
- Screenshots: `docs/product-experience/evidence/standalone-landing.png`, `standalone-guided-result.png`. Do not use live Jira with the operator avatar.
- No invented ROI numbers.
