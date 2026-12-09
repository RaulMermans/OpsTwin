# CE-3 review composition

CE-4 local master: `python3 submission-video/ce3/render_final.py` writes gitignored `artifacts/ce4-submission.mp4` (ffprobe 282.733 s on 9 Dec) from hosted stills and libespeak-ng. Captions: `final-captions.srt`. YouTube remains owner-gated.

Live UX dialogue cut: `python3 submission-video/ce3/render_live_dialogue.py` → `artifacts/ce4-live-dialogue.mp4` (ffprobe 145.077 s). Hosted Jira stills, two-voice Maya/Alex walkthrough, congested 80×8 numbers. Not a continuous screen recording.

The eight-scene source is a **review draft**, not a submission-ready video. It runs 4:35 and has explicit slots for unverified hosted captures. Open `composition/index.html` through the existing HyperFrames project workflow, or serve this directory locally to inspect the timeline. Rebuild vector assets with `python3 submission-video/ce3/generate_assets.py`; the generator reads the canonical 80 × 8 JSON. CE-2's spare-capacity, CSV, finance and ownership SVGs remain source-derived in `research/codegeist/ce2/figures/`.

The silent storyboard cut at `artifacts/ce3-review-draft.mp4` is reproducible with `python3 submission-video/ce3/render_review.py` using the existing Pillow and ffmpeg tools. It is visibly labeled “REVIEW DRAFT • NOT HOSTED” throughout. ffprobe measured 275.034 seconds, 1920 × 1080, H.264, 30 fps. This is a timing/content review, not a narrated product demonstration.

Replace H01–H11 only with acceptance-logged hosted captures. Keep the research graphic's “controlled exploratory model” labels. Add a recorded narration take and captions timed to that take; `draft-captions.srt` supplies text and scene windows, not final word alignment. Run the existing HyperFrames check, snapshot and preview workflow before any render. Watch a complete render and inspect its duration/audio with ffprobe. The earlier `submission-video/opstwin-codegeist-demo.mp4` is a pre-CE-1 4:25 artifact and must not be submitted as this film.

Asset inventory: `assets/congested-comparison.svg`, `paired-differences.svg`, `investment-feasibility.svg`, `architecture.svg`, `cover.svg`, `youtube-thumbnail.svg`, `closing-frame.svg`. All are editable vectors from one source. Five CE-1 hosted product screenshots are still required; none are fabricated here.
