import { build } from "vite";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
await build({
  build: {
    ssr: "src/entry.tsx",
    outDir: ".ssr",
    copyPublicDir: false,
    rolldownOptions: { output: { entryFileNames: "entry.mjs" } },
  },
});
const { paths, metadata, render } = await import("../.ssr/entry.mjs");
const source = await readFile("dist/index.html", "utf8");
const base = process.env.BASE_PATH || "/";
const origin = process.env.SITE_ORIGIN || "https://klema120.github.io";
const root = origin + base;
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const urls = [];
for (const path of paths) {
  const { title, description, schema, indexable } = metadata(path);
  const url = root + path.slice(1);
  const dir = "dist" + (path === "/404/" ? "/" : path);
  await mkdir(dir, { recursive: true });
  const head =
    "<title>" +
    escape(title) +
    '</title><meta name="description" content="' +
    escape(description) +
    '"><link rel="canonical" href="' +
    url +
    '"><meta property="og:title" content="' +
    escape(title) +
    '"><meta property="og:description" content="' +
    escape(description) +
    '"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:url" content="' +
    url +
    '"><meta property="og:image" content="' +
    root +
    'share.jpg"><script id="local-schema" type="application/ld+json">' +
    JSON.stringify(schema) +
    "</script>";
  const html = source
    .replace(/<title>.*?<\/title>/, () => head)
    .replace(
      '<div id="root"></div>',
      () =>
        '<div id="root">' +
        render(path).replace(
          /<!--\$!-->.*?<!--\/\$-->/gs,
          "<h1>Конструктор</h1>",
        ) +
        "</div>",
    );
  await writeFile(dir + (path === "/404/" ? "404.html" : "index.html"), html);
  if (indexable) urls.push("<url><loc>" + url + "</loc></url>");
}
await writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.join("") +
    "</urlset>",
);
await writeFile("dist/robots.txt", "User-agent: *\nDisallow: /\n");
await writeFile("dist/.nojekyll", "");
const lens = await sharp("public/images/camera.webp")
  .resize(715)
  .png()
  .toBuffer();
const copy = Buffer.from(
  '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><g font-family="Arial,sans-serif" fill="#231f1a"><text x="56" y="210" font-size="24" fill="#a54f05">ФОТОСАЛОН  /  АЛАТЫРЬ</text><text x="45" y="351" font-weight="bold" font-size="160">Фокус</text><text x="54" y="425" font-size="42">От идеи до отпечатка</text></g></svg>',
);
await sharp({
  create: { width: 1200, height: 630, channels: 3, background: "#fff9e9" },
})
  .composite([
    {
      input: await sharp(lens).resize(620).png().toBuffer(),
      left: 560,
      top: 5,
    },
    { input: copy },
  ])
  .jpeg({ quality: 89 })
  .toFile("dist/share.jpg");
console.log(paths.length + " HTML pages generated.");
