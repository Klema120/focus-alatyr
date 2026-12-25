import {
  Link,
  useParams,
  useSearchParams,
  useNavigate,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { Search, ArrowUpRight, ArrowRight, PenTool, Plus } from "lucide-react";
import {
  groups,
  services,
  search,
  available,
  findService,
  type Service,
  priceFor,
  money,
} from "../data/salon";
import { useShop, read, write } from "../store/state";
import { Photo, Heading, VK } from "../components/Common";
import { Missing } from "./Info";
export function Catalog() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "",
    cat = params.get("cat") ?? "";
  const list = search(q, cat);
  useEffect(() => {
    const old = read("focus.filter");
    if (!params.toString() && old) setParams(old, { replace: true });
  }, []);
  function filter(q: string, c: string) {
    const value = new URLSearchParams();
    if (q) value.set("q", q);
    if (c) value.set("cat", c);
    write("focus.filter", value.toString());
    setParams(value, { replace: true });
  }
  return (
    <article className="wrap page">
      <Heading title="Каталог услуг" />
      <div className="tools">
        <label className="search">
          <Search />
          <input
            aria-label="Поиск по каталогу"
            type="search"
            placeholder="Что хотите напечатать?"
            value={q}
            onChange={(e) => filter(e.target.value, cat)}
          />
        </label>
        <Link className="simple" to="/calculator/">
          Калькулятор <ArrowUpRight />
        </Link>
      </div>
      <div className="filters">
        {["Все", ...groups].map((text, i) => (
          <button
            key={text}
            aria-pressed={cat === (i ? String(i - 1) : "")}
            onClick={() => filter(q, i ? String(i - 1) : "")}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="between result">
        <small role="status">
          Найдено услуг — {list.length}. Изображения для примера
        </small>
        {(q || cat) && (
          <button onClick={() => filter("", "")}>Сбросить фильтры</button>
        )}
      </div>
      {!list.length && (
        <p>
          Ничего не найдено. Попробуйте другое слово или выберите все категории.
        </p>
      )}
      <div className="results" key={cat}>
        {list.map((s) => (
          <Link
            key={s.slug}
            className={"entry " + (s.confirmed ? "" : "unavailable")}
            to={"/services/" + s.slug + "/"}
          >
            <Photo name={s.image} alt="" />
            <div>
              <small>{groups[s.category]}</small>
              <h2>{s.title}</h2>
              <p>{s.short}</p>
            </div>
            <span>
              {!s.confirmed
                ? "Наличие не подтверждено"
                : s.category === 6
                  ? "Консультация"
                  : s.price === undefined
                    ? "Уточнить стоимость"
                    : money(s.price)}
            </span>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
    </article>
  );
}
export function Quantity({
  value,
  set,
  label = "Количество",
}: {
  value: string;
  set: (s: string) => void;
  label?: string;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode="numeric"
        min="1"
        max="99999"
        required
        step="1"
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function Parameters({
  s,
  calculator = false,
}: {
  s: Service;
  calculator?: boolean;
}) {
  const [qty, set] = useState("1"),
    [design, need] = useState(false);
  const add = useShop((state) => state.add),
    go = useNavigate();
  const consult = s.category === 6;
  let total = null,
    invalid = false;
  try {
    total = priceFor(+qty, s.price, design);
  } catch {
    invalid = true;
  }
  return (
    <form
      className="fields"
      onSubmit={(e) => {
        e.preventDefault();
        if (invalid || !s.confirmed) return;
        const data = new FormData(e.currentTarget);
        const notes = [...data.entries()]
          .map(([k, v]) => (v.toString().trim() ? k + " — " + v : ""))
          .filter(Boolean)
          .join("\n");
        add({ slug: s.slug, qty: +qty, notes });
        go("/order/");
      }}
    >
      {consult ? (
        <p>
          Только консультация. Оформление и проверка документов проходят
          непосредственно в салоне.
        </p>
      ) : (
        <>
          {calculator && (
            <label>
              Тип продукции
              <input
                name="Вариант"
                placeholder="Опишите желаемый вариант"
                maxLength={160}
              />
            </label>
          )}
          <div className="pair">
            <Quantity value={qty} set={set} />
            <label>
              Желаемый размер
              <input
                name="Размер"
                maxLength={80}
                placeholder="По согласованию"
              />
            </label>
          </div>
          <label>
            Готовый макет
            <select name="Макет">
              <option>Не требуется</option>
              <option>Есть</option>
              <option>Нет</option>
            </select>
          </label>
          <label className="check">
            <input
              name="Дизайн нужен"
              type="checkbox"
              checked={design}
              value="Да"
              onChange={(e) => need(e.target.checked)}
            />
            Нужна разработка дизайна
          </label>
        </>
      )}
      <label>
        {consult ? "Назначение" : "Дополнительные параметры"}
        <textarea
          name="Пожелания"
          maxLength={800}
          placeholder={
            consult
              ? "Что нужно уточнить?"
              : "Цвет, материал, пожелания к оформлению"
          }
        />
      </label>
      <div className="summary" aria-live="polite">
        {invalid ? (
          <span className="error">Укажите целое количество от 1 до 99 999</span>
        ) : (
          <>
            {!consult && (
              <small>
                {qty} {s.unit} ×{" "}
                {s.price === undefined ? "цена по запросу" : money(s.price)}
                {design ? " + дизайн по согласованию" : ""}
              </small>
            )}
            <strong>{money(total)}</strong>
          </>
        )}
      </div>
      <div className="actions">
        <button className="btn primary" disabled={invalid}>
          {consult
            ? "Запросить консультацию"
            : calculator
              ? "Перенести в заявку"
              : "Добавить в заявку"}{" "}
          <Plus />
        </button>
        {s.editor && (
          <Link className="btn outline" to={"/designer/?item=" + s.slug}>
            <PenTool /> Создать макет
          </Link>
        )}
      </div>
    </form>
  );
}
export function Detail() {
  const { slug } = useParams(),
    s = findService(slug);
  if (!s) return <Missing />;
  const related = available.filter((a) => a.category === s.category && a !== s);
  return (
    <article className="wrap page">
      <div className="crumbs">
        <Link to="/">Главная</Link> / <Link to="/services/">Услуги</Link> /{" "}
        <Link to={"/services/?cat=" + s.category}>{groups[s.category]}</Link>
      </div>
      <h1>{s.title}</h1>
      <div className="split align">
        <figure className="object">
          <Photo name={s.image} alt={"Пример · " + s.title} />
          <figcaption>Демонстрационное изображение</figcaption>
        </figure>
        <div>
          <h2 className="mid">{s.short}</h2>
          <p>{s.details}</p>
          {s.confirmed ? (
            <Parameters s={s} key={slug} />
          ) : (
            <>
              <p>Наличие услуги не подтверждено. Спросите о ней в салоне.</p>
              <div className="actions">
                <VK text="Уточнить наличие" />
                {s.editor && (
                  <Link
                    className="btn outline"
                    to={"/designer/?item=" + s.slug}
                  >
                    Демо конструктора
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="related">
        <h2 className="mid">Вопросы и ответы</h2>
        <details>
          <summary>Что подготовить?</summary>
          <p>{s.details}</p>
        </details>
        <details>
          <summary>Как узнать цену и сроки?</summary>
          <p>
            Напишите в сообщество «Фокус» и опишите задачу. Дождитесь ответа
            сотрудника до поездки в салон.
          </p>
        </details>
        <h2 className="mid">Похожие услуги</h2>
        {(related.length ? related : available).slice(0, 3).map((a) => (
          <Link
            key={a.slug}
            className="simple"
            to={"/services/" + a.slug + "/"}
          >
            {a.title}
            <ArrowRight />
          </Link>
        ))}
      </div>
    </article>
  );
}
export function Calculator() {
  const [slug, set] = useState("prints");
  const s = findService(slug)!;
  return (
    <article className="wrap page">
      <Heading title="Калькулятор стоимости" />
      <div className="split align">
        <div>
          <h2 className="mid">Что вы хотите заказать?</h2>
          <p>
            Укажите параметры заказа. В салоне рассчитают цену с учётом тиража,
            размера и оформления.
          </p>
          <div className="fields">
            <label>
              Категория
              <select
                value={s.category}
                onChange={(e) =>
                  set(
                    available.find((a) => a.category === +e.target.value)!.slug,
                  )
                }
              >
                {groups.map((g, i) => (
                  <option key={g} value={i}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Услуга
              <select value={s.slug} onChange={(e) => set(e.target.value)}>
                {services
                  .filter((a) => a.category === s.category && a.confirmed)
                  .map((a) => (
                    <option key={a.slug} value={a.slug}>
                      {a.title}
                    </option>
                  ))}
              </select>
            </label>
          </div>
        </div>
        <Parameters key={slug} calculator s={s} />
      </div>
    </article>
  );
}
