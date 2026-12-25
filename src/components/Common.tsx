import { Link, NavLink, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Menu,
  X,
  MapPin,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import { salon, asset } from "../data/salon";
import { useShop, type Mode } from "../store/state";
import Model from "./Model";
const nav = [
  ["/", "Главная"],
  ["/services/", "Услуги"],
  ["/business/", "Для бизнеса"],
  ["/designer/", "Конструктор"],
  ["/contacts/", "Контакты"],
];
const more = [
  ["/calculator/", "Калькулятор"],
  ["/about/", "О фотосалоне"],
  ["/reviews/", "Отзывы"],
  ["/privacy/", "Конфиденциальность"],
];
function Logo() {
  return (
    <Link className="logo" to="/">
      <img
        width="38"
        height="38"
        alt=""
        src={import.meta.env.BASE_URL + "focus.svg"}
      />
      Фокус
    </Link>
  );
}
export function ModeSelect() {
  const { mode, change } = useShop();
  return (
    <label className="mode">
      <SlidersHorizontal size={17} />
      Графика ·{" "}
      {mode === "High" ? "Высокая" : mode === "Lite" ? "Лёгкая" : "Средняя"}
      <select
        aria-label="Режим графики"
        value={mode}
        onChange={(e) => change(e.target.value as Mode)}
      >
        <option value="High">Высокая · High</option>
        <option value="Balanced">Средняя · Balanced</option>
        <option value="Lite">Лёгкая · Lite</option>
      </select>
    </label>
  );
}
export function Header() {
  const d = useRef<HTMLDialogElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const n = useShop((s) => s.items.length);
  const location = useLocation();
  const [open, set] = useState(false);
  useEffect(() => {
    set(false);
  }, [location]);
  useEffect(() => {
    const dialog = d.current!;
    if (open) {
      document.body.style.overflow = "hidden";
      dialog.showModal();
    } else if (dialog.open) {
      const id = setTimeout(
        () => {
          dialog.close();
          document.body.style.overflow = "";
          toggle.current?.focus({ preventScroll: true });
        },
        matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 245,
      );
      return () => clearTimeout(id);
    }
  }, [open]);
  const action = (
    <Link className="btn primary orderlink" to="/order/">
      Оформить заказ{n ? " (" + n + ")" : ""}
      <ArrowUpRight />
    </Link>
  );
  return (
    <header>
      <div className="wrap top">
        <Logo />
        <nav aria-label="Основное меню">
          {nav.map(([path, text]) => (
            <NavLink key={path} to={path} end={path === "/"}>
              {text}
            </NavLink>
          ))}
        </nav>
        {action}
        <button
          className="icon menu"
          aria-label="Открыть меню"
          aria-expanded={open}
          ref={toggle}
          onClick={() => set(true)}
        >
          <Menu />
        </button>
        <dialog
          aria-label="Меню сайта"
          ref={d}
          className={open ? "visible" : ""}
          onCancel={(e) => {
            e.preventDefault();
            set(false);
          }}
        >
          <div className="wrap top">
            <Logo />
            <button
              className="icon"
              aria-label="Закрыть меню"
              onClick={() => set(false)}
            >
              <X />
            </button>
          </div>
          <div className="wrap menuItems">
            {[...nav, ...more.slice(0, 3)].map(([path, text], i) => (
              <Link
                style={{
                  transitionDelay: (open ? i * 32 : (7 - i) * 10) + "ms",
                }}
                key={path}
                to={path}
              >
                {text}
              </Link>
            ))}
            {action}
            <p>
              {salon.city}, {salon.address}
            </p>
            <VK />
          </div>
        </dialog>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <Logo />
          <div>
            {nav.slice(1).map(([path, text]) => (
              <Link key={path} to={path}>
                {text}
              </Link>
            ))}
          </div>
          <div>
            {more.map(([path, text]) => (
              <Link key={path} to={path}>
                {text}
              </Link>
            ))}
          </div>
          <ModeSelect />
        </div>
        <div className="end">
          Фотосалон «Фокус» · {salon.city}
          <span>Демоверсия · Изображения для примера</span>
        </div>
      </div>
    </footer>
  );
}
export function VK({ text = "Написать ВКонтакте" }: { text?: string }) {
  return (
    <a className="btn primary" href={salon.vk} target="_blank" rel="noreferrer">
      {text} <ArrowUpRight />
    </a>
  );
}
export function Photo({
  name,
  alt = "Демонстрационный образец",
}: {
  name: string;
  alt?: string;
}) {
  return (
    <img
      width="600"
      height="600"
      loading="lazy"
      src={asset(name)}
      srcSet={
        name === "lens"
          ? undefined
          : asset(name + "-sm") + " 360w, " + asset(name) + " 800w"
      }
      sizes="auto, (max-width:760px) 44vw, 24vw"
      alt={alt}
    />
  );
}
export function Reviews() {
  return (
    <div className="reviews">
      <p>
        Читайте отзывы посетителей фотосалона в городском справочнике
        «Алатырь-инфо».
      </p>
      <a
        className="btn outline"
        href={salon.reviews + "#comments"}
        rel="noreferrer"
        target="_blank"
      >
        Перейти к отзывам <ArrowUpRight />
      </a>
    </div>
  );
}
export function Contacts() {
  return (
    <div className="contacts split">
      <div>
        <h2>Фотосалон «Фокус»</h2>
        <p>
          {salon.city}, {salon.address}
        </p>
        <a className="simple" href={salon.map} target="_blank" rel="noreferrer">
          <MapPin /> Построить маршрут
        </a>
        <h3>
          <a href={"tel:" + salon.phone.replace(/[^+0-9]/g, "")}>
            {salon.phone}
          </a>
        </h3>
        <p>{salon.hours.join("  ·  ")}</p>
        <p className="note">
          Телефон и часы указаны по данным{" "}
          <a href={salon.reviews}>городского справочника</a>. Перед визитом
          уточните график в сообществе.
        </p>
        <div className="actions">
          <VK />
          <Link className="btn outline" to="/order/">
            Оформить заказ <ArrowRight />
          </Link>
        </div>
      </div>
      <Model name="lens" alt="Объектив с закрывающейся диафрагмой" closing />
    </div>
  );
}
export function Heading({ title, sub }: { title: string; sub?: string }) {
  return (
    <>
      <div className="eyebrow">
        <Link to="/">Главная</Link>
        <span>/</span>
        {sub || title}
      </div>
      <h1>{title}</h1>
    </>
  );
}
