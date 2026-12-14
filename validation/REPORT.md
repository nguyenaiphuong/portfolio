# Browser validation — readable project details

Run `python3 -m http.server 8000` from the portfolio folder and open http://localhost:8000/. The current browser run used port 8005.

## Current behavior

- PruneGround and SwarmHarm open their role/challenge/contribution/deliverables detail views, each with a Visit website action to its supplied URL. PruneGround mentions selection for an oral presentation at EMNLP (A*) without asserting who delivered the talk.
- Both blogs open project details with My role, The challenge, My contribution and Deliverables. Their contribution descriptions distinguish editorial communication and swarm illustrations from causal benchmark charts and interactive simulations.
- Swarm Review has one Read article action. Causal LLM has one Open full page article action linking to the unchanged local HTML document. Neither blog embeds an iframe or a Selected visuals gallery.
- Scientific Posters retains its dual-image cover. Its detail shows RExU first, then S-Think. Each original image has its own caption and enlargement. The combined canvas heading remains removed.
- Main reading text is 16px. Subtitles, metadata, tags, navigation and actions are at least 15px. The mobile header wraps to accommodate the larger text.

## Verification

`browser-check.cjs` and `results.json` cover 1440px desktop, 768px tablet and 390px mobile: filter counts 5/2/2/1, loaded assets, larger computed font sizes, no horizontal overflow, all four website/blog modals with four contribution sections, correct Visit website links, and PruneGround EMNLP oral information, a single local full-page article action, no Selected visuals/iframe, RExU then S-Think, both captions, enlargement, keyboard navigation and Escape. The local article action opens the original HTML with working CausalCoT stepper and collider simulation.

The run recorded no JavaScript/console errors or failed local assets. `node --check` passes for the two JavaScript source files, and `git diff --check` passes. The original Causal LLM HTML and supplied poster files remain unchanged.

## Screenshots

- [Desktop](after-1440.png), [tablet](after-768.png), [mobile](after-390.png)
- [Causal LLM details, desktop](causal-llm-details-1440.png), [mobile](causal-llm-details-390.png)
- [Swarm Review details, desktop](swarm-review-details-1440.png), [mobile](swarm-review-details-390.png)
- [Poster details, desktop](rexu-details-1440.png), [mobile](rexu-details-390.png)

Older screenshots in this folder record previous versions. The current results are in `results.json`. Google Fonts in the supplied article uses its original fallback when offline.
