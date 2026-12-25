import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { asset } from "../data/salon";
import { read, useShop } from "../store/state";
const Stage = lazy(() => import("./Stage"));
export type ModelProps = {
  name: string;
  alt: string;
  editor?: boolean;
  hot?: boolean;
  canvas?: HTMLCanvasElement;
  aperture?: number;
  art?: number;
  closing?: boolean;
  onReady?: (canvas: HTMLCanvasElement | null) => void;
  reset?: number;
  fallback?: ReactNode;
};
class Guard extends Component<{ children: ReactNode; lost: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.lost();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
let capable: boolean | undefined;
export default function Model(props: ModelProps) {
  const element = useRef<HTMLDivElement>(null);
  const { name, alt, art } = props;
  const { mode, change } = useShop();
  const [visible, set] = useState(false),
    [ready, show] = useState(false);
  useEffect(() => {
    if (mode === "Lite") {
      show(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && capable === undefined) {
          try {
            const manual = !!read("focus.mode");
            const check = document
              .createElement("canvas")
              .getContext("webgl2", { failIfMajorPerformanceCaveat: !manual });
            const ext = check?.getExtension("WEBGL_debug_renderer_info");
            const software = !!(
              check &&
              ext &&
              /SwiftShader|llvmpipe|software rasterizer/i.test(
                check.getParameter(ext.UNMASKED_RENDERER_WEBGL),
              )
            );
            capable = !!check && (manual || !software);
            check?.getExtension("WEBGL_lose_context")?.loseContext();
          } catch {
            capable = false;
          }
          if (!capable) {
            capable = undefined;
            change("Lite", false);
          }
        }
        set(entry.isIntersecting && !!capable);
        if (!entry.isIntersecting) show(false);
      },
      { rootMargin: "64px" },
    );
    observer.observe(element.current!);
    return () => observer.disconnect();
  }, [mode, change]);
  const lost = () => {
    show(false);
    change("Lite", false);
    props.onReady?.(null);
  };
  const active = visible && mode !== "Lite";
  return (
    <div
      className={"scene " + (ready && active ? "ready" : "")}
      role="img"
      aria-label={alt}
      ref={element}
    >
      {props.fallback || (
        <img
          src={asset(name === "mug" && art ? "mug" + art : name)}
          srcSet={
            name === "camera" || name === "lens"
              ? asset(name === "camera" ? "front" : "small") +
                " 760w, " +
                asset(name) +
                " 1440w"
              : undefined
          }
          sizes="(max-width:760px) 100vw, 56vw"
          alt=""
          loading={name === "camera" && !props.editor ? "eager" : "lazy"}
          fetchPriority={name === "camera" && !props.editor ? "high" : "auto"}
        />
      )}
      {active && (
        <Guard lost={lost}>
          <Suspense fallback={null}>
            <Stage {...props} ready={show} lost={lost} />
          </Suspense>
        </Guard>
      )}
    </div>
  );
}
