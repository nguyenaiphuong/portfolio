# Local browser validation

Preview: http://localhost:8000/portfolio/ (server serves `/home/aiphuongnguyen`).

## Results

Chromium through Playwright, tested at 1440 × 1000, 768 × 1000 and 390 × 844. See `results.json` for the final automated results and `browser-check.cjs` for reproducible assertions.

- Gallery counts: All work 5, Websites 2, Blogs 2, Posters & slides 1.
- All five cards and detail dialogs work at all three widths; cover images load; no parent page or project modal horizontal overflow.
- Escape closes dialogs; focus returns to the triggering project button.
- Original poster viewer supports both images, previous/next arrows, Escape, Tab wrapping, and responsive desktop/tablet/mobile display.
- Causal article loads only when requested, in a sandbox with scripts enabled and same-origin access disabled. The preview is removed when its project closes.
- All article SVGs populate. All six CausalCoT steps, collider filtering, replay controls, an advancing animation and chart tooltips were exercised. Article controls also work at tablet/mobile widths.
- Article navigation and the full-page local document action work. All three external project actions open their exact supplied URLs in new tabs.
- Final browser run records no JavaScript/console errors and no failed local asset responses.
- `node --check` passes for both JavaScript source files; `git diff --check` passes.
- Byte comparisons confirm the local article and both original poster PNGs match the supplied files exactly.
- Follow-up: About now precedes the project gallery; navigation follows that order; the gallery heading is “Some visual communication projects”. Three thumbnails use unchanged PNGs supplied by the user. See `thumbnail-update-results.json` for the responsive follow-up checks.

## Screenshots

- [Before desktop](before-initial.png), [before mobile](before-mobile.png)
- [After desktop, 1440px](after-1440.png), [after tablet, 768px](after-768.png), [after mobile, 390px](after-390.png)
- [Expanded poster](poster-viewer.png), [interactive article preview](interactive-preview.png)

## Git diff summary

Six existing files changed: `index.html`, `projects.js`, `app.js`, `styles.css`, `README.md`, and `assets/README.md`. Added project screenshots, three user-supplied cover PNGs, two original scientific posters and provenance; the unchanged local Causal LLM demo; and validation artifacts. No changes were staged, committed, pushed or deployed.

## Limitations

The original browser capture of PruneGround’s WebGL explorer stalled. The user subsequently supplied a screenshot of the explorer, now used as its thumbnail. All three requested cover replacements use the supplied PNGs unchanged.

The original Causal LLM article requests Google Fonts; offline viewing uses its existing fallback font. The article, including its original interactions, is preserved without modification.

The preview remains local for your review. Publishing the repository changes would also publish the currently unpublished article.
