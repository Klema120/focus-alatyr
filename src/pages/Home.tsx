import { Link } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Aperture,
  PenTool,
  ChevronsLeftRight,
} from "lucide-react";
import { Contacts, Reviews, Photo, ModeSelect } from "../components/Common";
import Model from "../components/Model";
import { groups, asset } from "../data/salon";
import { useShop } from "../store/state";
const stops = ["1.4", "2", "2.8", "4", "5.6", "8", "11", "16", "22"];
function Intro() {
  const [stop, set] = useState(0);
  const lite = useShop((s) => s.mode === "Lite");
  const track = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = track.current!,
      hero = el.querySelector<HTMLElement>(".hero")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let last = 0,
      frame = 0,
      fired = false,
      shot = 0;
    const draw = () => {
      const box = el.getBoundingClientRect(),
        head = document.querySelector("header")!.offsetHeight;
      const target = reduce.matches
        ? 0
        : Math.max(
            0,
            Math.min(
              1,
              (head - box.top) / (head + box.height - hero.offsetHeight),
            ),
          );
      if (target > 0.032 && !fired) {
        shot = performance.now();
        fired = true;
      }
      if (target < 0.01) fired = false;
      last += (target - last) * 0.18;
      const t = (performance.now() - shot) / 1000;
      const shutter =
        fired && t < 0.53 ? Math.sin((t / 0.53) * Math.PI) ** 2 : 0;
      const progress = Math.max(0, (last - 0.23) / 0.77);
      hero.style.setProperty("--shot", String(shutter));
      hero.style.setProperty("--travel", String(progress));
      hero.style.setProperty("--paper", String(Math.min(1, progress * 3.5)));
      hero.style.setProperty("--exposure", String(Math.min(1, progress * 1.4)));
      hero.dataset.iris = String(shutter);
      frame =
        !reduce.matches &&
        (Math.abs(target - last) > 0.001 || (fired && t < 0.54))
          ? requestAnimationFrame(draw)
          : 0;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    reduce.addEventListener("change", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reduce.removeEventListener("change", onScroll);
    };
  }, []);
  return (
    <section className="capture" ref={track}>
      <div className="hero wrap">
        <div className="frame">
          <div className="lead">
            <div className="eyebrow">
              Фотосалон <span>/</span> Алатырь
            </div>
            <h1>
              Фокус<span>.</span>
            </h1>
            <h2>От идеи до отпечатка</h2>
            <p>
              Фотоуслуги, полиграфия и персональные подарки для вас и вашего
              бизнеса.
            </p>
            <div className="actions">
              <Link to="/services/" className="btn primary">
                Смотреть услуги <ArrowRight />
              </Link>
              <Link className="btn outline" to="/designer/">
                <PenTool /> Создать свой дизайн
              </Link>
            </div>
          </div>
          <div className="optic">
            <div className="corners" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="cameraRig">
              <Model
                name="camera"
                aperture={stop / 8}
                alt="Фотоаппарат Фокус с объективом, направленным на зрителя"
              />
            </div>
            <div className="shotPrint" aria-hidden="true">
              <Sky />
              <span>Фокус · Демо</span>
            </div>
          </div>
        </div>
        <div className="viewfinder">
          <a
            href="#services"
            className="down"
            aria-label="Прокрутить к услугам"
          >
            <b>
              <ArrowDown />
            </b>{" "}
            <span>01</span>
            <i />
            10
          </a>
          {!lite && (
            <label className="dial" title="Изменить диафрагму объектива">
              <Aperture size={19} />
              <span>ƒ/{stops[stop]}</span>
              <div className="ticks">
                <i style={{ left: stop * 12.5 + "%" }} />
                <input
                  aria-label="Диафрагма"
                  aria-valuetext={"f/" + stops[stop]}
                  type="range"
                  min="0"
                  max="8"
                  value={stop}
                  onChange={(e) => set(+e.target.value)}
                />
              </div>
            </label>
          )}
          <ModeSelect />
        </div>
      </div>
    </section>
  );
}
const categories = [0, 2, 4, 5, 1, 7];
const demos = ["photo", "cards", "mug", "sign", "camera", "notebook"];
function SectionTitle({ num, children }: { num: string; children: string }) {
  return (
    <div className="sectionName">
      <span>{num}</span>
      {children}
    </div>
  );
}
function Sky() {
  return (
    <picture>
      <source
        sizes="auto, (max-width:760px) 89vw, 42vw"
        type="image/avif"
        srcSet={
          asset("sky720").replace(".webp", ".avif") +
          " 720w, " +
          asset("sky1440").replace(".webp", ".avif") +
          " 1440w"
        }
      />
      <img
        loading="lazy"
        width="1440"
        height="990"
        src={asset("sky1440")}
        srcSet={asset("sky720") + " 720w, " + asset("sky1440") + " 1440w"}
        sizes="(max-width:760px) 100vw, 52vw"
        alt="Воздушные шары над долиной Каппадокии"
      />
    </picture>
  );
}
function Compare() {
  const [value, set] = useState(46);
  return (
    <figure>
      <div className="compare">
        <Sky />
        <div
          className="old"
          style={{ clipPath: "inset(0 " + (100 - value) + "% 0 0)" }}
        >
          <Sky />
        </div>
        <b>До</b>
        <b>После</b>
        <i style={{ left: value + "%" }}>
          <ChevronsLeftRight />
        </i>
        <input
          aria-label="Сравнить до и после"
          type="range"
          value={value}
          onChange={(e) => set(+e.target.value)}
        />
      </div>
      <figcaption>Демонстрация на искусственно состаренном снимке</figcaption>
    </figure>
  );
}
const steps = [
  "Выберите услугу",
  "Укажите параметры",
  "Подготовьте изображение или макет",
  "Свяжитесь с фотосалоном",
  "Согласуйте стоимость и сроки",
];
function Steps() {
  const [idx, set] = useState(0);
  return (
    <div className="steps split">
      <div>
        <h2>Как оформить заказ</h2>
        <Photo name={["camera", "notebook", "photo", "card", "mug"][idx]} />
      </div>
      <div>
        <ol>
          {steps.map((s, i) => (
            <li onMouseEnter={() => set(i)} key={s}>
              <span>0{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <Link className="btn primary" to="/calculator/">
          Уточнить стоимость <ArrowUpRight />
        </Link>
      </div>
    </div>
  );
}
export default function Home() {
  const home = useRef<HTMLDivElement>(null);
  const [art, set] = useState(0);
  const mode = useShop((s) => s.mode);
  useEffect(() => {
    if (mode === "Lite") return;
    let destroy: (() => void) | undefined,
      active = true;
    import("../components/motion").then(({ animate }) => {
      if (active) destroy = animate(home.current!, mode === "High", set);
    });
    return () => {
      active = false;
      destroy?.();
    };
  }, [mode]);
  return (
    <div ref={home}>
      <Intro />
      <section className="chapter wrap" id="services">
        <SectionTitle num="02">Возможности</SectionTitle>
        <div className="between">
          <h2>Больше, чем фотография</h2>
          <Link className="simple" to="/services/">
            Все услуги <ArrowUpRight />
          </Link>
        </div>
        <div className="directions">
          {categories.map((id, i) => (
            <Link key={id} to={"/services/?cat=" + id}>
              <Photo name={demos[i]} />
              <span>
                {groups[id]} <ArrowUpRight />
              </span>
            </Link>
          ))}
        </div>
        <small>Демонстрационные изображения продукции</small>
      </section>
      <section className="light">
        <div className="wrap chapter">
          <SectionTitle num="03">Фотоуслуги</SectionTitle>
          <div className="split">
            <div className="develop">
              <Sky />
            </div>
            <div>
              <h2>Фотографии на бумаге</h2>
              <p>
                Печать снимков из телефона и семейного архива, фото на документы
                и оцифровка видеокассет.
              </p>
              <Link className="btn dark" to="/services/?cat=0">
                Все фотоуслуги <ArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="chapter wrap">
        <SectionTitle num="04">Полиграфия</SectionTitle>
        <div className="split">
          <div>
            <h2>Всё начинается с макета</h2>
            <p>
              Визитки, блокноты, тетради, наклейки и карманные календари.
              Подготовьте свой дизайн или закажите разработку макета.
            </p>
            <Link className="btn outline" to="/services/?cat=2">
              Вся полиграфия <ArrowRight />
            </Link>
          </div>
          <div className="pile">
            <Photo name="notebook" />
            <Photo name="cards" />
            <Photo name="sticker" />
          </div>
        </div>
      </section>
      <section className="gift">
        <div className="chapter wrap">
          <SectionTitle num="05">Индивидуальные подарки</SectionTitle>
          <div className="split">
            <div className="samples">
              <Model
                name="mug"
                art={art}
                alt="Пример кружки с цветочным принтом"
              />
              <div className="swatch">
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    aria-label={"Принт " + (i + 1)}
                    aria-pressed={i === art}
                    onClick={() => set(i)}
                  />
                ))}
              </div>
            </div>
            <div>
              <h2>Ваш снимок, ваш подарок</h2>
              <p>
                Добавьте фотографию и пару тёплых слов на кружку, магнит или
                ёлочный шар. Проверьте композицию в конструкторе.
              </p>
              <Link className="btn primary" to="/designer/">
                Создать свой дизайн <PenTool />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="chapter wrap">
        <SectionTitle num="06">Для бизнеса</SectionTitle>
        <div className="split">
          <div>
            <h2>Ваш бизнес должен быть заметен</h2>
            <p>
              Оформите входную группу, визитки, наклейки и подарки для клиентов
              в едином стиле.
            </p>
            <Link className="btn outline" to="/business/">
              Решения для бизнеса <ArrowRight />
            </Link>
          </div>
          <div className="identity">
            <Photo name="banner" />
            <Photo name="sticker" />
            <Photo name="cards" />
          </div>
        </div>
      </section>
      <section className="chapter wrap">
        <SectionTitle num="07">Реставрация и оцифровка</SectionTitle>
        <div className="split">
          <Compare />
          <div>
            <h2>Воспоминания заслуживают сохранения</h2>
            <p>
              Вернитесь к старым фотографиям и записям на видеокассетах.
              Обсудите с мастером, что можно восстановить.
            </p>
            <Link className="simple" to="/services/?cat=1">
              К услугам <ArrowRight />
            </Link>
          </div>
        </div>
      </section>
      <section className="wrap chapter">
        <SectionTitle num="08">Заказ</SectionTitle>
        <Steps />
      </section>
      <section className="light">
        <div className="wrap chapter">
          <SectionTitle num="09">Отзывы</SectionTitle>
          <div className="split">
            <h2>Мнения клиентов</h2>
            <Reviews />
          </div>
        </div>
      </section>
      <section className="wrap chapter">
        <SectionTitle num="10">Контакты</SectionTitle>
        <Contacts />
      </section>
    </div>
  );
}
