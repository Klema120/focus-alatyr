import sharp from "sharp";
const photo = sharp("blender/flight.jpg");
for (const w of [720, 1440]) {
  await photo
    .clone()
    .resize(w)
    .webp({ quality: 86 })
    .toFile("public/images/sky" + w + ".webp");
  await photo
    .clone()
    .resize(w)
    .avif({ quality: 62 })
    .toFile("public/images/sky" + w + ".avif");
}
for (const [i, [bg, fg, ink]] of [
  ["#fff4df", "#fe510e", "#151516"],
  ["#ff5c22", "#1c1b19", "#fff4df"],
  ["#292442", "#f7d5ec", "#fe6a30"],
].entries()) {
  const art =
    '<svg width="1600" height="800" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="' +
    bg +
    '"/>' +
    [0, 800, 1600]
      .map(
        (x) =>
          '<g transform="translate(' +
          x +
          ' 295)">' +
          Array.from(
            { length: 25 },
            (_, j) =>
              '<ellipse transform="rotate(' +
              j * 14.4 +
              ')" cx="0" cy="-118" rx="24" ry="122" fill="' +
              fg +
              '"/>',
          ).join("") +
          '<circle r="82" fill="' +
          ink +
          '"/><circle r="28" fill="' +
          bg +
          '"/></g><text x="' +
          x +
          '" y="704" font-family="Arial" font-weight="bold" font-size="177" letter-spacing="-12" text-anchor="middle" fill="' +
          ink +
          '">форма</text>',
      )
      .join("") +
    "</svg>";
  await sharp(Buffer.from(art))
    .png({ palette: true })
    .toFile("public/textures/art" + i + ".png");
}
// Thin-film color bands, two strip lights and internal ghost reflections.
const n = 1024,
  pixels = Buffer.alloc(n * n * 4);
const bell = (x) => Math.exp(-x * x);
let seed = 557;
for (let j = 0; j < n; j++)
  for (let i = 0; i < n; i++) {
    const x = (2 * i) / n - 1,
      y = (2 * j) / n - 1,
      r = Math.hypot(x, y),
      a = Math.atan2(y, x);
    const c = [3, 2, 8];
    const glow = (v, col) => col.forEach((d, k) => (c[k] += d * v));
    const amber = [255, 93, 24],
      blue = [62, 96, 214],
      violet = [158, 85, 206];
    glow(0.38 * bell((r - 0.84) / 0.18), [11, 21, 58]);
    for (const [t, d, scale, k, color] of [
      [0.91, 0.05, -2.2, 0.45, blue],
      [0.934, 0.012, -2.3, 0.65, violet],
      [0.99, 0.042, 0.75, 0.5, amber],
      [0.77, 0.12, 0.9, 0.56, amber],
      [0.78, 0.024, 0.85, 0.6, amber],
      [0.69, 0.07, -1.8, 0.35, violet],
      [0.6, 0.018, 1.4, 0.4, amber],
      [0.57, 0.056, -2.2, 0.45, blue],
      [0.51, 0.022, 0.62, 0.55, violet],
      [0.45, 0.053, 0.75, 0.6, amber],
      [0.43, 0.012, 0.75, 0.75, amber],
      [0.34, 0.018, -2, 0.27, blue],
      [0.24, 0.015, 0.59, 0.28, amber],
    ]) {
      glow(
        k * bell((r - t) / d) * Math.max(0, Math.cos(a - scale)) ** 3,
        color,
      );
    }
    const spot = (u, v, w, h, ang, s, t, col) => {
      const dx = x - u,
        dy = y - v;
      glow(
        t *
          Math.exp(
            -Math.pow(
              Math.abs((dx * Math.cos(ang) + dy * Math.sin(ang)) / w),
              s,
            ) -
              Math.pow(
                Math.abs((dy * Math.cos(ang) - dx * Math.sin(ang)) / h),
                s,
              ),
          ),
        col,
      );
    };
    spot(-0.38, -0.49, 0.32, 0.19, -0.65, 2, 0.58, blue);
    spot(-0.39, -0.52, 0.255, 0.081, -0.65, 5, 0.55, [185, 211, 252]);
    spot(-0.37, -0.5, 0.22, 0.05, -0.65, 3, 0.45, [255, 243, 252]);
    spot(-0.26, -0.29, 0.098, 0.035, -0.65, 2, 0.69, [177, 153, 233]);
    spot(-0.23, -0.19, 0.034, 0.028, 0, 2, 0.98, [185, 163, 242]);
    spot(0.23, 0.27, 0.034, 0.043, 0, 2, 0.83, amber);
    spot(0.34, 0.455, 0.14, 0.042, -0.41, 2, 0.8, amber);
    spot(0.52, 0.45, 0.27, 0.103, -0.72, 2, 0.42, [246, 84, 19]);
    spot(0.345, 0.38, 0.078, 0.021, -0.55, 4, 0.93, [255, 188, 104]);
    spot(-0.52, 0.36, 0.04, 0.13, 0.78, 3, 0.49, [59, 88, 162]);
    const offset = (j * n + i) * 4;
    seed = (seed * 16807) % 2147483647;
    const alpha = Math.min(
      1,
      0.13 +
        0.81 * Math.min(1, Math.max(0, (r - 0.29) * 2)) +
        Math.max(...c) / 255,
    );
    c.forEach(
      (q, k) =>
        (pixels[offset + k] = Math.max(
          0,
          Math.min(255, q / alpha + (3 * seed) / 2147483647),
        )),
    );
    pixels[offset + 3] = alpha * 255;
  }
await sharp(pixels, { raw: { width: n, height: n, channels: 4 } })
  .webp({ quality: 92, alphaQuality: 91 })
  .toFile("public/textures/coat.webp");
