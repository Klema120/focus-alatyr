import { Canvas, FabricImage, FabricObject, IText } from "fabric";
import { models } from "../data/salon";
export function dimensions(product: string) {
  const ratio = models[product][1];
  return {
    width: Math.round(1200 * Math.min(1, ratio)),
    height: Math.round(1200 / Math.max(1, ratio)),
  };
}
export function createSheet(el: HTMLCanvasElement, product: string) {
  const c = new Canvas(el, {
    ...dimensions(product),
    backgroundColor: "#fffaf1",
    preserveObjectStacking: true,
    selection: false,
    enableRetinaScaling: false,
  });
  FabricObject.ownDefaults.borderColor = "#fd571c";
  FabricObject.ownDefaults.cornerColor = "#fa5a1f";
  FabricObject.ownDefaults.transparentCorners = false;
  FabricObject.ownDefaults.cornerStyle = "circle";
  FabricObject.ownDefaults.cornerSize = 22;
  FabricObject.ownDefaults.touchCornerSize = 52;
  return c;
}
export function addText(c: Canvas) {
  const t = new IText("Ваш текст", {
    left: c.width / 2,
    top: c.height / 2,
    fontFamily: "Manrope Variable",
    fontWeight: 700,
    fontSize: Math.round(c.width * 0.106),
    textAlign: "center",
    fill: "#1b1916",
    originX: "center",
    originY: "center",
  });
  c.add(t);
  c.setActiveObject(t);
  c.requestRenderAll();
}
export function validate(bytes: Uint8Array, type: string, size: number) {
  if (!size || size > 10 * 1024 * 1024)
    throw Error("Размер файла должен быть от 1 байта до 10 МБ.");
  const matches = (pos: number, seq: number[]) =>
    seq.every((x, i) => bytes[pos + i] === x);
  if (!(
    (type === "image/png" && matches(0, [137, 80, 78, 71, 13, 10, 26, 10])) ||
    (type === "image/jpeg" && matches(0, [255, 216, 255])) ||
    (type === "image/webp" &&
      matches(0, [82, 73, 70, 70]) &&
      matches(8, [87, 69, 66, 80]))
  ))
    throw Error("Выберите изображение PNG, JPG или WebP.");
}
export async function insertImage(c: Canvas, file: File) {
  validate(
    new Uint8Array(await file.slice(0, 12).arrayBuffer()),
    file.type,
    file.size,
  );
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw Error("Файл повреждён или не поддерживается.");
  }
  const src = document.createElement("canvas");
  const scale = Math.min(1, 1700 / Math.max(bitmap.width, bitmap.height));
  src.width = Math.max(1, Math.round(bitmap.width * scale));
  src.height = Math.max(1, Math.round(bitmap.height * scale));
  src.getContext("2d")!.drawImage(bitmap, 0, 0, src.width, src.height);
  bitmap.close();
  const im = await FabricImage.fromURL(src.toDataURL("image/webp", 0.93));
  src.width = src.height = 0;
  if (c.disposed) {
    im.dispose();
    return;
  }
  im.scale(Math.min((c.width * 0.8) / im.width, (c.height * 0.8) / im.height));
  im.set({
    left: c.width / 2,
    top: c.height / 2,
    originX: "center",
    originY: "center",
  });
  c.add(im);
  c.setActiveObject(im);
  c.requestRenderAll();
}
export class History {
  list: string[] = [];
  index = -1;
  record(c: Canvas) {
    const current = JSON.stringify(c.toJSON());
    if (this.list[this.index] === current) return;
    this.list = this.list.slice(0, this.index + 1);
    this.list.push(current);
    while (
      this.list.length > 25 ||
      (this.list.length > 2 &&
        this.list.reduce((n, a) => n + a.length, 0) > 18000000)
    )
      this.list.shift();
    this.index = this.list.length - 1;
  }
  async load(c: Canvas, s: string) {
    const model = JSON.parse(s);
    if (
      !Array.isArray(model.objects) ||
      !model.objects.every(
        (x: { type: string; src?: string }) =>
          ["IText", "Image"].includes(x.type) &&
          (!x.src || /^data:image\/(png|jpeg|webp);base64,/.test(x.src)),
      )
    )
      throw Error("Не удалось открыть проект");
    c.discardActiveObject();
    const old = c.getObjects();
    await c.loadFromJSON(model);
    old.forEach((o) => o.dispose());
    c.requestRenderAll();
  }
  async move(c: Canvas, d: number) {
    const dest = this.index + d;
    if (this.list[dest]) {
      await this.load(c, this.list[dest]);
      this.index = dest;
    }
  }
}
// Local, approximate illustration for browsers without a WebGL context.
export function preview(sheet: HTMLCanvasElement, model: string, hot: boolean) {
  const el = document.createElement("canvas");
  el.width = el.height = 900;
  const ctx = el.getContext("2d")!;
  ctx.fillStyle = "#312f2e";
  ctx.fillRect(0, 0, 900, 900);
  ctx.save();
  const round = model === "ball" || model === "sticker",
    mug = model === "mug" || model === "magic";
  let w = Math.min(740, (720 * sheet.width) / sheet.height),
    h = (w * sheet.height) / sheet.width;
  if (mug) {
    w = 500;
    h = 590;
    ctx.lineWidth = 62;
    ctx.strokeStyle = "#bbb8b4";
    ctx.beginPath();
    ctx.ellipse(681, 439, 132, 161, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (round) w = h = 660;
  ctx.translate(mug ? 390 : 450, 450);
  ctx.beginPath();
  if (round) ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
  else ctx.roundRect(-w / 2, -h / 2, w, h, mug ? 26 : 7);
  ctx.clip();
  ctx.fillStyle = "#eee";
  ctx.fillRect(-w / 2, -h / 2, w, h);
  if (mug || model === "ball") {
    for (let i = 0; i < w; i++) {
      const x = (2 * i) / w - 1,
        u = 0.5 + Math.asin(x) / (Math.PI * 2);
      const height = (mug ? 0.85 : 1) * h;
      ctx.drawImage(
        sheet,
        u * (sheet.width - 2),
        0,
        2,
        sheet.height,
        i - w / 2,
        -height / 2,
        1.4,
        height,
      );
    }
  } else ctx.drawImage(sheet, -w / 2, -h / 2, w, h);
  if (model === "magic" && !hot) {
    ctx.fillStyle = "#111e";
    ctx.fillRect(-w / 2, -h / 2, w, h);
  }
  const light = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  light.addColorStop(0, "#0006");
  light.addColorStop(0.24, "#fff2");
  light.addColorStop(0.67, "#fff0");
  light.addColorStop(1, "#0007");
  ctx.fillStyle = light;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
  if (model === "ball") {
    ctx.fillStyle = "#d1ad65";
    ctx.fillRect(394, 80, 112, 61);
  }
  if (model === "notebook") {
    ctx.fillStyle = "#aaa";
    for (let y = 115; y < 790; y += 32)
      ctx.fillRect(450 - w / 2 - 23, y, 54, 10);
  }
  return el.toDataURL();
}
