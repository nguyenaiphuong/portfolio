# Ai Phuong Nguyen — portfolio

A responsive static portfolio for GitHub Pages. No framework, build step, API keys or paid hosting needed. The initial three project descriptions are based on your supplied CV. Their covers are illustrative placeholders, not actual research figures. Add your own work samples and links before sharing with recruiters.

## 1. Preview locally

Unzip the download, then open `index.html` in a browser. Keep `styles.css`, `projects.js`, `app.js`, and `assets/` in the same folder. You can also run `python -m http.server 8000` inside the folder and visit `http://localhost:8000`.

## 2. Add or update work

All project content is in `projects.js`. Open it in a text editor (VS Code or GitHub's file editor). Add an image to `assets/`, then edit the matching project:

```js
cover: "assets/pruneground-cover.png",
coverAlt: "Screenshot of the PruneGround project website",
gallery: [
  { src: "assets/pruneground-figure1.png", alt: "Method overview", caption: "Method overview — figure design" },
  { src: "assets/pruneground-results.jpg", caption: "Selected results visualization" }
],
links: [
  { label: "Live website", url: "https://your-real-project-url.example" },
  { label: "Download poster", url: "assets/poster.pdf" }
],
published: true
```

Replace the example URL with a real URL. Use `published: false` to hide drafts. Three unpublished example entries (blog, poster, dashboard) are already included; copy them to add more projects. Use a unique `id`, a short `title`, a real `role`, and concise descriptions of your own contributions. Supported categories: `Websites`, `Figures`, `Blogs`, `Posters & slides`, `Data visualization`. Group multiple outputs from one research project under the same entry if you prefer, with multiple gallery items and links. To show the project in another category, either choose its primary category or add a distinct entry for that work.

For unpublished papers, medical images, or team research, only upload assets you have permission to disclose. Remove patient identifiers and confidential information. Do not upload draft manuscripts or private datasets without authorization.

## 3. Publish on GitHub Pages

1. Sign in to GitHub and create a public repository named `portfolio` (or `nguyenaiphuong.github.io` for your main user site, if that name is available).
2. Upload the **contents** of this folder, not the outer folder, to the repository root on `main`. Keep `index.html` at the root and include the `assets/` folder.
3. Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch**. Select `main` and `/ (root)`, then Save.
4. Once GitHub shows the deployment URL, open it and test it. A repo named `portfolio` under `nguyenaiphuong` normally has the URL `https://nguyenaiphuong.github.io/portfolio/`. A user-site repo normally uses `https://nguyenaiphuong.github.io/`. These are expected addresses, not deployed sites yet.
5. Add the actual working URL to your CV and LinkedIn.

## 4. Personalize the site

- `index.html`: headline, about, contact links. The initial site intentionally does not publish your phone number or personal email. Add a contact email only if you want it public.
- `styles.css`: theme, fonts, spacing, layout.
- `projects.js`: projects, images, galleries and links.
- `app.js`: filtering and project details. Normally no changes needed.
- `.nojekyll`: tells GitHub Pages to serve these static files without Jekyll processing.

Suggested CV line:

```latex
\href{https://YOUR-PUBLISHED-PORTFOLIO-URL}{\underline{Scientific Communication Portfolio}}
```
