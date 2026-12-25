import { chromium } from "playwright";
import { createServer } from "vite";
import sharp from "sharp";
const vite = await createServer({ server: { port: 5194 } });
await vite.listen();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.goto(vite.resolvedUrls.local[0]);
  const files = process.argv.slice(2);
  for (const item of files.length
    ? files
    : [
        "lens",
        "camera",
        "mug",
        "mug1",
        "mug2",
        "magic",
        "ball",
        "paper",
        "card",
        "cards",
        "photo",
        "magnet",
        "banner",
        "sign",
        "seal",
        "stamp",
        "figure",
        "sticker",
        "notebook",
        "journal",
        "calendar",
        "iris",
      ]) {
    const n = ["camera", "lens"].includes(item) ? 1440 : 800;
    const png = await page.evaluate(
      async ({ item, n }) => {
        const { studioLights, loadProduct, stopDown } =
          await import("/src/components/studio.ts");
        const T = await import("/src/components/three.ts");
        const r = new T.WebGLRenderer({
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
        });
        r.setSize(n, n);
        const scene = new T.Scene(),
          cam = new T.PerspectiveCamera(28, 1, 0.1, 40);
        cam.position.z = 5.6;
        const lights = studioLights(scene);
        const model = await loadProduct(
          item.replace(/[12]$/, ""),
          /1$/.test(item) ? 1 : /2$/.test(item) ? 2 : 0,
        );
        if (["camera", "lens"].includes(item)) stopDown(model.group, 0.12);
        scene.add(model.group);
        r.render(scene, cam);
        const data = r.domElement.toDataURL();
        lights();
        model.dispose();
        r.dispose();
        r.forceContextLoss();
        return data;
      },
      { item, n },
    );
    const src = sharp(Buffer.from(png.split(",")[1], "base64"));
    await src
      .clone()
      .webp({ quality: 91 })
      .toFile("public/images/" + item + ".webp");
    if (item !== "lens")
      await src
        .clone()
        .resize(360)
        .webp({ quality: 84 })
        .toFile("public/images/" + item + "-sm.webp");
    if (item === "camera")
      await src
        .clone()
        .resize(760)
        .webp({ quality: 90 })
        .toFile("public/images/front.webp");
    if (item === "lens")
      await src
        .clone()
        .resize(760)
        .webp({ quality: 88 })
        .toFile("public/images/small.webp");
    console.log(item);
  }
} finally {
  await browser.close();
  await vite.close();
}
