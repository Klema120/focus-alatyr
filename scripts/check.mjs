import { readdir, readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
const pages = (await readdir("dist", { recursive: true })).filter((file) =>
  file.endsWith(".html"),
);
const titles = new Set(),
  links = new Set();
for (const page of pages) {
  const html = await readFile(resolve("dist", page), "utf8");
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  if (
    !title ||
    titles.has(title) ||
    !html.includes("noindex,nofollow") ||
    !html.includes("<h1")
  )
    throw Error(page);
  titles.add(title);
  for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!link.startsWith("/")) continue;
    const url = link.split(/[?#]/)[0];
    if (!url.startsWith(process.env.BASE_PATH || "/"))
      throw Error("Wrong base " + link);
    const path = url.slice((process.env.BASE_PATH || "/").length);
    links.add(path);
    const target = resolve("dist", path);
    const info = await stat(target);
    if (info.isDirectory()) await stat(resolve(target, "index.html"));
  }
}
console.log(
  "Verified",
  pages.length,
  "pages and",
  links.size,
  "unique local targets.",
);
