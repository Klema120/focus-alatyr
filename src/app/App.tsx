import { updateTags } from "../data/meta";
import { Info, Missing, Business } from "../pages/Info";
import { Catalog, Calculator, Detail } from "../pages/Catalog";
import Order from "../pages/Order";
import { lazy, Suspense, useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Header, Footer } from "../components/Common";
import Home from "../pages/Home";
import { useShop, initialMode } from "../store/state";
const Designer = lazy(() => import("../pages/Designer"));
export default function App() {
  const { pathname } = useLocation();
  const mode = useShop((s) => s.mode);
  const last = useRef(pathname);
  useEffect(() => {
    updateTags(pathname);
    if (last.current !== pathname) {
      window.scrollTo(0, 0);
      last.current = pathname;
      document.querySelector("main")?.focus({ preventScroll: true });
    }
  }, [pathname]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => useShop.getState().change(initialMode(), false);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (
      mode !== "High" ||
      !matchMedia("(hover:hover) and (pointer:fine)").matches
    )
      return;
    const frame = document.getElementById("focusCursor")!;
    const move = (e: PointerEvent) => {
      const target = (e.target as Element).closest<HTMLElement>("a,button");
      frame.style.transform =
        "translate(" + (e.clientX - 13) + "px," + (e.clientY - 13) + "px)";
      frame.style.opacity = target ? ".84" : "0";
      if (!target?.classList.contains("btn")) return;
      const b = target.getBoundingClientRect();
      target.style.setProperty(
        "--mx",
        (e.clientX - b.left - b.width / 2) * 0.034 + "px",
      );
      target.style.setProperty(
        "--my",
        (e.clientY - b.top - b.height / 2) * 0.09 + "px",
      );
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      frame.style.opacity = "0";
    };
  }, [mode]);
  return (
    <div data-mode={mode}>
      <div id="focusCursor" aria-hidden="true" />
      <Header />
      <main
        tabIndex={-1}
        key={pathname}
        className={pathname === "/" ? "" : "shutter"}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services/" element={<Catalog />} />
          <Route path="/services/:slug/" element={<Detail />} />
          <Route path="/business/" element={<Business />} />
          <Route path="/calculator/" element={<Calculator />} />
          <Route path="/order/" element={<Order />} />
          <Route
            path="/designer/"
            element={
              <Suspense
                fallback={
                  <article className="wrap page">
                    <h1>Конструктор</h1>
                  </article>
                }
              >
                <Designer />
              </Suspense>
            }
          />
          {["about", "reviews", "contacts", "privacy"].map((k) => (
            <Route path={"/" + k + "/"} key={k} element={<Info kind={k} />} />
          ))}
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
