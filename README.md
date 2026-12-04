# Carmen · Minecraft mods

The source for Carmen's GitHub Pages site: free Fabric mods for Minecraft 26.3.
Live at https://peureumen.github.io/reumen/

Mod pages use clean addresses, e.g. `/mods/audify` (GitHub Pages serves `mods/audify.html` there). All links and link-preview tags already use that form. To preview locally, use a server that supports clean URLs, such as `npx serve`; plain `python -m http.server` needs the `.html` ending.

It's plain HTML, CSS and JavaScript. There is no build step, so pushing to the branch GitHub Pages serves is all it takes.

## Add or change a mod

Everything about a mod lives in **`mods.js`**.

1. Add an entry to the `githubMods` list (the field list is at the top of the file).
2. Drop a square thumbnail into `thumbs/` (about 512px; a `.webp` keeps the page fast).
3. Create its page:
   - **With Node installed:** run `node tools/make-pages.mjs`. It writes every page in `mods/`, including the link-preview tags.
   - **Without Node:** copy any file in `mods/` to `mods/<slug>.html`, then find-and-replace the old slug, name and tagline inside it.

The download button always finds the newest `.jar` on the mod's GitHub release, and the card shows the total download count.

Leave `about`, `features` and `screenshots` out and the page simply shows Install, Requirements and Help. Fill them in and those sections appear on their own.

## Link previews

Pasting a link in Discord, Twitter/X, iMessage or Slack shows a card.

- The home page uses `og-image.png`.
- A mod uses `og/<slug>.png` when it exists (1200x630). If it doesn't, the page falls back to the square thumbnail.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Home page |
| `mods/<slug>.html` | One small file per mod; the content is drawn from `mods.js` |
| `mods.js` | Mod list and site links (edit this) |
| `scripts.js` | Shared header and footer, theme toggle, cards, download buttons, animation |
| `styles.css` | All styling. Colors are the variables at the top; motion is the block at the bottom |
| `thumbs/` | Mod thumbnails |
| `og/`, `og-image.png` | Link preview images |
| `fonts/` | Minecraft fonts. See `fonts/LICENSES.txt` |
| `tools/make-pages.mjs` | Optional page generator (needs Node) |

## Fonts and licenses

- Minecraft Regular and Bold: public domain / free for commercial use.
- **Minecraft Ten (headings): freeware, non-commercial only.** The site is free, so that's fine. If you ever add ads or sell something, check the license first or swap the heading font.
