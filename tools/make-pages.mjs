import fs from "fs";
import vm from "vm";
// Usage: node tools/make-pages.mjs   (run from anywhere; it finds the site folder itself)
import { fileURLToPath } from "url";
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const code = fs.readFileSync(ROOT + "mods.js", "utf8") + "\n;({SITE, githubMods})";
const { SITE, githubMods } = vm.runInNewContext(code);
const URL_BASE = "https://peureumen.github.io/reumen/";
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const sentence = s => /[.!?]$/.test(s) ? s : s + ".";
fs.mkdirSync(ROOT + "mods", { recursive: true });
for (const m of githubMods) {
  const title = `${m.name} · Free Minecraft Mod for Fabric`;
  const desc = `${sentence(m.tagline)} Free download for Fabric, Minecraft ${SITE.mc}.`;
  const pageUrl = `${URL_BASE}mods/${m.slug}`; // clean URL: GitHub Pages serves mods/<slug>.html at /mods/<slug>
  // Uses og/<slug>.png if you made one, otherwise falls back to the square thumbnail.
  const custom = fs.existsSync(`${ROOT}og/${m.slug}.png`);
  const image = custom ? `${URL_BASE}og/${m.slug}.png` : URL_BASE + m.thumbnail;
  const alt = `${m.name}: ${m.tagline} Free Fabric mod by Carmen.`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: m.name,
    description: desc,
    applicationCategory: "GameApplication",
    operatingSystem: "Windows, macOS, Linux (Minecraft Java Edition " + SITE.mc + " with Fabric)",
    url: pageUrl,
    image,
    author: { "@type": "Person", name: "Carmen" },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
  };
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#f4a9c6">
<link rel="canonical" href="${pageUrl}">

<!-- Link preview (Discord, Twitter/X, iMessage, Slack, ...) -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="Carmen">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${pageUrl}">
<meta property="og:image" content="${image}">
${custom ? '<meta property="og:image:type" content="image/png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' : ""}<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="${custom ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${esc(alt)}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>

<link rel="icon" type="image/png" href="../nav-icon.png">
<link rel="apple-touch-icon" href="../carmenicon.png">
<link rel="preload" href="../fonts/minecraft-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../fonts/minecraft-ten.woff2" as="font" type="font/woff2" crossorigin>
<script>
  (function () {
    var t = null;
    try { t = localStorage.getItem("carmenTheme"); } catch (e) {}
    if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    document.documentElement.dataset.theme = t;
  })();
</script>
<link rel="stylesheet" href="../styles.css">
</head>
<body data-base="../" data-mod="${m.slug}">
<main id="main">
  <div class="wrap" id="mod-app">
    <noscript><p class="notice">This page needs JavaScript. Downloads are also on <a href="https://github.com/${m.repo}/releases">GitHub</a>.</p></noscript>
  </div>
</main>
<script src="../mods.js"></script>
<script src="../scripts.js"></script>
</body>
</html>
`;
  fs.writeFileSync(`${ROOT}mods/${m.slug}.html`, html);
}
console.log("wrote", githubMods.length, "pages");
