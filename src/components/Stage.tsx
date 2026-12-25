import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei/core/OrbitControls.js";
import { useEffect, useRef } from "react";
import * as T from "three";
import type { ModelProps } from "./Model";
import { loadProduct, studioLights, stopDown } from "./studio";
import { useShop } from "../store/state";
type Props = ModelProps & { lost: () => void; ready: (on: boolean) => void };
function Product({
  name,
  editor,
  art,
  canvas,
  hot = true,
  closing,
  aperture = 0,
  ready,
  lost,
  onReady,
}: Props) {
  const { gl, scene, invalidate } = useThree(),
    ref = useRef<T.Group | null>(null);
  const activeUntil = useRef(0);
  const wake = () => {
    activeUntil.current = performance.now() + 850;
    invalidate();
  };
  useEffect(wake, [aperture, hot]);
  const start = useRef(0),
    f = useRef(1),
    motion = useRef({ x: 0, y: 0, scroll: 0 });
  const mode = useShop((s) => s.mode);
  useEffect(() => {
    const light = studioLights(scene);
    const loss = (e: Event) => {
      e.preventDefault();
      lost();
    };
    const el = gl.domElement,
      outer = el.closest("section");
    el.addEventListener("webglcontextlost", loss);
    const move = (e: PointerEvent) => {
      if (
        editor ||
        !outer?.contains(e.target as Node) ||
        e.pointerType === "touch"
      )
        return;
      wake();
      motion.current.x = (e.clientX / window.innerWidth - 0.5) * 0.23;
      motion.current.y = (e.clientY / window.innerHeight - 0.5) * 0.17;
    };
    const scroll = () => {
      if (!outer) return;
      wake();
      const box = outer.getBoundingClientRect();
      motion.current.scroll = closing
        ? Math.min(1, Math.max(0, (window.innerHeight - box.top) / box.height))
        : Math.max(
            -1,
            Math.min(
              1,
              (window.innerHeight / 2 - box.top - box.height / 2) /
                window.innerHeight,
            ),
          );
    };
    scroll();
    if (!editor) {
      window.addEventListener("pointermove", move);
      window.addEventListener("scroll", scroll, { passive: true });
    }
    return () => {
      light();
      el.removeEventListener("webglcontextlost", loss);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
    };
  }, [scene, gl, editor, closing]);
  useEffect(() => {
    let alive = true,
      dispose: (() => void) | undefined;
    loadProduct(name, art, canvas)
      .then((product) => {
        if (!alive) {
          product.dispose();
          return;
        }
        ref.current = product.group;
        scene.add(product.group);
        start.current = performance.now();
        dispose = () => {
          scene.remove(product.group);
          product.dispose();
        };
        wake();
        ready(true);
        onReady?.(gl.domElement);
      })
      .catch(() => {
        if (alive) lost();
      });
    return () => {
      alive = false;
      dispose?.();
      ref.current = null;
      onReady?.(null);
    };
  }, [scene, gl, name, art, canvas]);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    if (performance.now() < activeUntil.current) invalidate();
    const p = motion.current,
      s = Math.min(0.12, dt) * 7,
      t = (performance.now() - start.current) / 1000;
    if (name === "magic") {
      const m = (
        g.getObjectByName("Print") as T.Mesh<
          T.BufferGeometry,
          T.MeshStandardMaterial
        >
      ).material;
      const target = hot ? 1 : 0.0075;
      m.color.lerp(new T.Color(target, target, target), s);
      if (Math.abs(m.color.r - target) > 0.002) invalidate();
    }
    if (editor) return;
    if (name === "camera") {
      const shot = Number(
        gl.domElement.closest<HTMLElement>(".hero")?.dataset.iris || 0,
      );
      f.current = T.MathUtils.lerp(f.current, aperture, Math.min(1, s * 1.6));
      stopDown(g, Math.max(f.current, shot * 1.12));
      g.position.z = shot * 0.16;
      g.rotation.y += (p.x * 0.25 - g.rotation.y) * s;
      g.rotation.x += (p.y * 0.26 - g.rotation.x) * s;
    } else if (name === "lens") {
      f.current = T.MathUtils.lerp(f.current, closing ? p.scroll : aperture, s);
      stopDown(g, f.current);
      g.rotation.y += (-0.53 + p.x + 0.17 * p.scroll - g.rotation.y) * s;
      g.rotation.x += (0.31 + p.y - g.rotation.x) * s;
      g.position.y = 0.077 + Math.sin(t * 0.86) * (mode === "High" ? 0.012 : 0);
    } else {
      g.rotation.y += (-0.22 + p.x + p.scroll * 3.3 - g.rotation.y) * s;
      g.position.z = 0.42 * p.scroll;
    }
  });
  return null;
}
export default function Stage(props: Props) {
  const mode = useShop((s) => s.mode);
  return (
    <Canvas
      frameloop={props.name === "lens" && mode === "High" ? "always" : "demand"}
      flat
      camera={{ position: [0, 0, 5.6], fov: 28, far: 40 }}
      dpr={mode === "High" ? [1, 1.65] : 1}
      gl={{
        alpha: true,
        antialias: mode === "High",
        preserveDrawingBuffer: !!props.editor,
      }}
    >
      <Product {...props} />
      {props.editor && (
        <OrbitControls
          key={props.reset}
          enablePan={false}
          minDistance={3.6}
          maxDistance={9}
        />
      )}
    </Canvas>
  );
}
