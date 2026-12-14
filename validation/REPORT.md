# Browser validation — direct card navigation

Run `python3 -m http.server 8000` from the portfolio folder and open http://localhost:8000/. The final test run used a local server at port 8002.

## Current behavior

- The entire PruneGround, SwarmHarm and Swarm Review cards open their exact supplied external URLs directly in a new tab with `noopener noreferrer`.
- Scientific Posters opens a lavender canvas with two floating cards: S-Think first, then RExU. Both have their original image, title, caption and accessible expansion controls.
- The entire Causal LLM card opens the unchanged local `demos/causal-llm/index.html` in the same tab. There is no intermediate project modal or iframe for this card.
- About precedes the gallery, titled “Some visual communication projects”. User-supplied PNG thumbnails remain unchanged.

## Verification

See `results.json` and `browser-check.cjs` for current checks. Chromium/Playwright exercises desktop (1440px), tablet (768px) and mobile (390px): filter counts 5/2/2/1; direct links; whole-card click behavior; poster order/captions; image viewer arrows and Escape; asset loading; and portfolio/canvas overflow. The original article's SVGs, CausalCoT steps, collider simulation, tooltips, replay and animation are tested after direct navigation.

`node --check` validates JavaScript syntax. `git diff --check` validates patch whitespace. A byte comparison confirms the Causal LLM document remains identical to the supplied HTML.

## Screenshots

- [Desktop portfolio](after-1440.png), [tablet](after-768.png), [mobile](after-390.png)
- [Desktop poster canvas](poster-canvas-1440.png), [tablet canvas](poster-canvas-768.png), [mobile canvas](poster-canvas-390.png)
- [Original Causal LLM article opened directly](causal-full-page.png)
- Previous before/after artifacts are retained as a historical record; `results.json` describes the current navigation behavior.

## Notes

The original Causal LLM article loads Google Fonts with its existing fallback font. It is hosted by the portfolio as a work sample; its official external blog has not been published. The supplied PruneGround thumbnail shows the actual 3D explorer, replacing the earlier method cover.
