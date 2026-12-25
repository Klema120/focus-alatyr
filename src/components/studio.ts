import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const base = import.meta.env.BASE_URL;
export const curved = (name: string) => ["mug", "magic", "ball"].includes(name);
export function studioLights(scene: T.Scene) {
  const lights = new T.Group();
  const panel = (x: number, y: number, z: number, p: number, c: string) => {
    const l = new T.DirectionalLight(c, p);
    l.position.set(x, y, z);
    lights.add(l);
  };
  panel(-3, 4, 2, 2.48, "#fffcf8");
  panel(3, 1, -2, 1.85, "#dfebff");
  panel(-1, -4, 1, 0.42, "#ffd8bc");
  lights.add(new T.AmbientLight(0xfff5f0, 0.69));
  scene.add(lights);
  const img = document.createElement("canvas");
  img.width = 1024;
  img.height = 512;
  const ctx = img.getContext("2d")!;
  ctx.fillStyle = "#17171c";
  ctx.fillRect(0, 0, 1024, 512);
  for (const [x, y, w, h] of [
    [50, 80, 160, 202],
    [387, 130, 25, 275],
    [520, 24, 307, 84],
    [830, 98, 55, 166],
    [672, 336, 205, 17],
  ]) {
    ctx.fillStyle = "white";
    ctx.fillRect(x, y, w, h);
  }
  const env = new T.CanvasTexture(img);
  env.colorSpace = T.SRGBColorSpace;
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 2.1;
  return () => {
    scene.environment = null;
    env.dispose();
    scene.remove(lights);
  };
}
export function pose(group: T.Group, name: string) {
  if (name === "camera") {
    group.children[0].rotation.x = Math.PI / 2;
    group.position.set(0.155, -0.145, 0);
    group.scale.setScalar(0.675);
  } else if (name === "lens") {
    group.children[0].rotation.x = Math.PI / 2;
    group.rotation.set(0.31, -0.53, -0.07, "YXZ");
    group.position.set(0.14, 0.077, 0);
    group.scale.setScalar(0.935);
  } else if (curved(name)) {
    group.rotation.set(0.215, -0.22, -0.105, "ZXY");
    group.scale.setScalar(0.97);
    group.position.x = name === "ball" ? 0 : -0.19;
  } else if (["seal", "stamp"].includes(name)) {
    group.rotation.set(0.37, -0.45, 0.27);
    group.scale.setScalar(1.03);
  } else {
    group.rotation.set(0.26, -0.32, -0.21, "ZXY");
    group.children[0].rotation.x = Math.PI / 2;
    group.scale.setScalar(name === "banner" ? 0.89 : 1.01);
  }
}
export function stopDown(group: T.Group, fraction: number) {
  for (let i = 0; i < 9; i++) {
    const petal = group.getObjectByName("Petal" + i);
    if (petal)
      petal.rotation.set(0, (2 * Math.PI * i) / 9 + fraction * 0.56, 0);
  }
}
export async function loadProduct(
  name: string,
  art = 0,
  canvas?: HTMLCanvasElement,
) {
  const gltf = await new GLTFLoader().loadAsync(
    base + "models/" + name + ".glb",
  );
  const group = new T.Group();
  group.add(gltf.scene);
  const tex = new T.TextureLoader();
  const isLens = name === "lens" || name === "camera";
  const hasPrint = gltf.scene.getObjectByName("Print");
  const map = canvas
    ? new T.CanvasTexture(canvas)
    : isLens || hasPrint
      ? await tex.loadAsync(
          base +
            (isLens
              ? "textures/coat.webp"
              : name === "photo" || name === "calendar"
                ? "images/sky720.webp"
                : "textures/art" + art + ".png"),
        )
      : null;
  if (map) {
    map.flipY = false;
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    if (
      !canvas &&
      ["magnet", "notebook", "journal", "sticker", "ball"].includes(name)
    ) {
      map.repeat.x = 0.5;
      map.offset.x = 0.25;
    }
  }
  let leather: T.DataTexture | undefined;
  if (name === "camera") {
    const n = 256;
    const grain = new Uint8Array(n * n);
    let seed = 17;
    for (let j = 0; j < grain.length; j++) {
      seed = (seed * 16807) % 2147483647;
      grain[j] = seed % 256;
    }
    leather = new T.DataTexture(grain, n, n, T.RedFormat);
    leather.wrapS = leather.wrapT = T.RepeatWrapping;
    leather.repeat.set(6, 6);
    leather.magFilter = T.LinearFilter;
    leather.minFilter = T.LinearMipmapLinearFilter;
    leather.generateMipmaps = true;
    leather.needsUpdate = true;
  }
  const shared: T.Material[] = [];
  gltf.scene.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const m = o.material as T.MeshStandardMaterial;
    if (m.name === "Leather" && leather) {
      m.bumpMap = leather;
      m.bumpScale = 0.12;
    }
    if (m.name === "Glass" && isLens) {
      shared.push(m);
      const p = o.geometry.getAttribute("position"),
        uv = o.geometry.getAttribute("uv");
      for (let i = 0; i < p.count; i++)
        uv.setXY(i, p.getX(i) / 1.38 + 0.5, p.getZ(i) / 1.38 + 0.5);
      o.material = new T.MeshBasicMaterial({
        map,
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        toneMapped: false,
      });
    } else if (m.name === "Print") {
      m.map = map;
      m.roughness = curved(name) ? 0.23 : 0.5;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -2;
    } else if (m.name === "Enamel") {
      m.color.set("#f68f20");
      m.emissive.set("#f97804");
      m.emissiveIntensity = 0.65;
    } else if (m.name === "Blade") {
      m.side = T.DoubleSide;
    }
  });
  pose(group, name);
  return {
    group,
    dispose: () => {
      leather?.dispose();
      map?.dispose();
      gltf.scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      shared.forEach((m) => m.dispose());
    },
  };
}
