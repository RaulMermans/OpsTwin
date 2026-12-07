# Hyperframes Composition Brief: OpsTwin

## Objective
Create a short launch-style brag video for OpsTwin.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — 1920x1080
- Duration: 21 seconds

## Source Material
- Project root: `/home/raul-mermans/Desktop/OpsTwin`
- Primary files read: `apps/web/app/page.tsx`, `apps/web/app/globals.css`, evidence screenshots
- Product name: OpsTwin
- Tagline / strongest claim: Simulate before you automate.
- Key UI or visual moment to recreate: guided comparison cards + landing headline on mineral
- Copy that must appear verbatim:
  - Simulate before you automate
  - Customers are waiting too long for support
  - Add one Level 1 agent
  - Faster triage
  - This is comparative simulation evidence, not a recommendation.
  - The current operation is still a valid alternative.

## Creative Direction
- Tone preset: polished
- Creative direction: quiet operations brief
- Interpretation: 3–5 scenes, slow blur crossfades (0.6–0.7s), mixed case, one idea per scene
- Angle: decision lab that compares changes and withholds the recommendation
- Hook: Simulate before you automate
- Outro / punchline: The current operation is still a valid alternative.
- Avoid:
  - Generic SaaS language
  - Abstract filler visuals
  - Unrelated visual redesign
  - Invented ROI / payback numbers
  - Jira screenshot with operator avatar

## Visual Identity
- Background: `#e9efed`
- Paper: `#f8faf9`
- Text: `#172320`
- Accent: `#0f6b5d`
- Amber: `#a76216`
- Display font: Newsreader
- Body font: IBM Plex Sans is a second sans — use Newsreader for display and **IBM Plex Mono** for metrics (serif + mono). UI screenshots carry product sans.
- Visual references from the project: mineral canvas, teal eyebrow, amber decision-note rule, two paper result cards, teal result bar

LOOK: Light mineral operations brief. Graphite Newsreader display on `#e9efed`, teal `#0f6b5d` for eyebrows and selected bars, amber `#a76216` hairline, paper cards `#f8faf9`. Motion is slow, editorial, no bounce.

## Storyboard
Use the storyboard in `brag-output/brag-plan.md` as the creative contract.

Scene summary:
1. Hook — 3.70s — wordmark + Simulate before you automate (beat-locked 1.60s)
2. The problem — 5.26s — landing screenshot + shortened headline
3. Two fixes — 4.74s — two product result cards on beat grid
4. Evidence — 4.21s — guided-result screenshot + not a recommendation
5. Outro — 3.09s — OpsTwin + current operation is still a valid alternative (beat-locked 17.91s)

## Audio
- Audio role: sparse professional accents
- Audio arc: warm bed from 0, cards tick mid-piece, fade under logo
- Music: `happy-beats-business-moves-vol-11-by-ende-dot-app.mp3`
- Music treatment: volume 0.22, 0.4s fade-in, fade from 19.5s
- Music cue guidance: bundled preset `happy-beats-business-moves-vol-11-by-ende-dot-app.music-cues.md`; lock 1.60, 8.96, 17.91
- Audio-reactive treatment: subtle glow on mineral wash from bass/RMS
- Audio-coupled moments:
  - Hook line — beat reveal at 1.60s
  - Two cards — sequential at ~9.50 / 10.54
  - Final logo — 17.91s
- SFX selection guidance: `assets/sfx/sfx-analysis.md`; low HF-risk
- Exact SFX choice: Hyperframes should choose filenames after animation exists
- Audio files: copy music and selected SFX into `brag-output/composition/assets/`

## Hyperframes Instructions
Skip storyline/SPEC. Implement in `brag-output/composition/`. Show real UI screenshots. Readable text. 21s. `npx hyperframes check` (or lint+validate+inspect) before render. Local only.

Requirements:
- Show at least one real UI screenshot from `docs/product-experience/evidence/`
- Keep all text readable
- Keep the video within 15-25 seconds
- Include music/SFX
- 1–3 strong cue locks marked `// beat-locked`
- Sequential cards marked `// beat-grid`
- Audio-reactive skipped: numpy not available for extract-audio-data.py; check still passed
