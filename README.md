# Ai Phuong Nguyen — portfolio

Vanilla HTML, CSS and JavaScript portfolio. No framework or build step. The gallery contains five cards representing six work samples: two websites, two blogs, and one paired-poster project.

## Local preview

From this repository run `python3 -m http.server 8000`, then open `http://localhost:8000/`. To test the GitHub Pages subdirectory, serve its parent folder and open `http://localhost:8000/portfolio/`.

The Causal LLM article is a portfolio-hosted work sample. Its official blog has not been published; the portfolio preview is served from `demos/causal-llm/index.html`.

## Đặt ảnh ở đâu và đổi thumbnail thế nào?

Ảnh nằm trong `assets/projects/`, mỗi dự án có một thư mục riêng. Thumbnail đang sử dụng:

| Dự án | File thumbnail |
| --- | --- |
| PruneGround | `assets/projects/pruneground/uploaded-cover.png` |
| SwarmHarm | `assets/projects/swarmharm/uploaded-cover.png` |
| Swarm Review — On the Threats and Prospects of AI Agent Swarms | `assets/projects/swarm-review/uploaded-cover.png` |
| Causal LLM | `assets/projects/causal-llm/causal-ladder-cover.webp` |
| Scientific Posters | Hai ảnh gốc trong `assets/projects/scientific-posters/`, khai báo bằng `coverImages` |

Để thay ảnh:

1. Upload ảnh PNG, JPG hoặc WebP vào thư mục đúng dự án. Có thể thay trực tiếp file thumbnail hiện tại, giữ nguyên tên để không phải sửa đường dẫn.
2. Nếu dùng tên file mới, mở `projects.js`, tìm dự án bằng `id`, rồi sửa `cover` thành đường dẫn mới và cập nhật `coverAlt` mô tả ảnh.
3. Phần Selected visuals đã được bỏ. `gallery` hiện chỉ dùng cho ảnh/caption trong chi tiết poster; đổi ảnh đầu phần chi tiết blog bằng trường `cover`.
4. Commit/push thay đổi lên `main`; GitHub Pages sẽ cập nhật theo cấu hình của repository. Nếu vẫn thấy ảnh cũ, tải lại bằng Ctrl+Shift+R.

Ví dụ đổi thumbnail PruneGround:

```js
cover: "assets/projects/pruneground/my-new-thumbnail.png",
coverAlt: "PruneGround interactive 3D explorer",
```

Dùng đường dẫn tương đối như trên, không dùng đường dẫn trên máy tính (`C:\...` hoặc `/home/...`) và không thêm `/` ở đầu đường dẫn. Nên đặt tên file không dấu, không khoảng trắng. Ảnh thumbnail dùng khung tỷ lệ khoảng 1.58:1 và được căn giữa; poster gốc được hiển thị đầy đủ, không cắt nội dung.

## Khi nhấn vào card

Toàn bộ card (ảnh, tiêu đề và nút phía dưới) là vùng có thể nhấn:

- PruneGround và SwarmHarm mở chi tiết gồm My role, The challenge, My contribution và Deliverables; nút Visit website mở website tương ứng trong tab mới. PruneGround có thông tin oral presentation tại EMNLP (A*).
- Hai blog mở chi tiết gồm My role, The challenge, My contribution và Deliverables. Swarm Review có nút Read article; Causal LLM chỉ có nút Open full page article, mở bài HTML gốc trong tab mới.
- Scientific Posters giữ ảnh đôi ở thumbnail; khi mở hiển thị RExU trước, S-Think sau, mỗi ảnh có caption và nút phóng lớn. Không còn canvas gộp hoặc phần Selected visuals.

Trường `href` trong `projects.js` đặt đích đến trực tiếp cho card. Bỏ `href` để mở chi tiết. Dùng `view: "posters"` và `gallery` cho poster được mở; `coverImages` điều khiển riêng các ảnh trên thumbnail.

## Project content

`projects.js` is the primary source. Each entry has a unique `id`, `title`, `category`, `subtitle`, `description`, `theme`, `tags`, and `published`. Only `published: true` entries appear. Category buttons derive from visible entries. Optional `role`, `challenge`, `contribution` and `deliverables` describe verified contributions; omit unknown fields rather than inventing claims.

Use a locally stored `cover` and descriptive `coverAlt`. Add the project cover and external actions:

```js
cover: 'assets/projects/project-name/interface-cover.webp',
coverAlt: 'Description of the actual interface',
links: [{ label: 'Visit website', url: 'https://actual-project-url.com/' }]
```

External links open in new tabs with `noopener noreferrer`. Keep paths relative, without a leading `/`, for GitHub Pages `/portfolio/` compatibility. Screenshots must show actual work; do not substitute illustrative placeholders.

## Multiple original posters in one card

Use `coverImages` to place two uncropped original images together on the lavender canvas. Use matching gallery entries for readable individual images:

```js
coverStyle: 'poster',
coverImages: [
  { src: 'assets/projects/scientific-posters/rexu-original.png', alt: 'RExU poster' },
  { src: 'assets/projects/scientific-posters/s-think-original.png', alt: 'S-Think poster' }
],
gallery: [
  { src: 'assets/projects/scientific-posters/rexu-original.png',
    alt: 'RExU poster', title: 'RExU', caption: 'Method comparison.', expandable: true }
]
```

The detail view shows RExU first and S-Think second, each with its own caption and image expansion. The expanded image viewer uses a native modal dialog: Tab stays in the viewer, Escape closes it, Left/Right switch images, and closing restores focus. Images retain their aspect ratio. “Open original image” gives access to the original resolution and browser zoom. The supplied PNGs are copied byte-for-byte.

## Local interactive HTML demos

Store the complete original article in `demos/project-name/index.html`, including any required relative assets. Add:

```js
demo: { src: 'demos/project-name/index.html', title: 'Interactive article title' }
```

Projects with `demo` and no `href` show their role/contribution details and a single “Open full page article” link to the local document. There is no embedded iframe preview. The supplied Causal LLM file is preserved byte-for-byte; its Google Fonts dependency requires internet access, with a monospace fallback when offline.

## Files and verification

- `index.html`: page sections; About precedes the project gallery, titled “Some visual communication projects”.
- `styles.css`: existing visual system plus poster, viewer and iframe styles.
- `app.js`: data-driven gallery, filters, native project modal, poster viewer and local article link.
- `assets/projects/`: authentic screenshots and original scientific posters. See `assets/projects/SOURCES.md`.
- `validation/`: before/after screenshots, browser check script and results.

Run browser checks with Playwright installed outside this static site: `NODE_PATH=/path/to/node_modules node validation/browser-check.cjs`. Set `PORTFOLIO_URL` to your local portfolio URL if needed. No build or runtime dependency is added to the site.
