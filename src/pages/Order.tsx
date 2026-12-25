import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, Download, Copy, ArrowRight } from "lucide-react";
import { draftKey, saveFile, useShop, write, describe } from "../store/state";
import { available, findService } from "../data/salon";
import { Heading, VK } from "../components/Common";
import { Quantity } from "./Catalog";
export function ExportText({ text }: { text: string }) {
  const [msg, set] = useState("");
  return (
    <div className="fields">
      <label>
        Текст для фотосалона
        <textarea
          readOnly
          value={text}
          rows={8}
          onFocus={(e) => e.currentTarget.select()}
        />
      </label>
      <div className="actions">
        <button
          className="btn primary"
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              set("Текст скопирован");
            } catch {
              set("Выделите текст в поле и скопируйте вручную");
            }
          }}
        >
          <Copy />
          Скопировать
        </button>
        <button
          type="button"
          className="btn outline"
          onClick={() => saveFile("focus.txt", text)}
        >
          <Download />
          Скачать TXT
        </button>
      </div>
      <small role="status">{msg}</small>
      <p className="note">
        Отправьте текст самостоятельно в сообщения сообщества. Прикрепите
        сохранённые макеты отдельно. Заявка ещё не отправлена.
      </p>
      <VK />
    </div>
  );
}
export default function Order() {
  const { items, comment, add, update } = useShop();
  const [slug, choose] = useState("prints"),
    [msg, set] = useState(""),
    [done, finish] = useState(false);
  function dirty() {
    set("");
    finish(false);
  }
  const ok =
    items.length > 0 &&
    items.every((x) => x.qty >= 1 && x.qty <= 99999 && Number.isInteger(x.qty));
  return (
    <article className="wrap page">
      <Heading title="Оформить заказ" />
      <div className="split align">
        <div className="fields">
          <label>
            Добавить услугу
            <select value={slug} onChange={(e) => choose(e.target.value)}>
              {available.map((s) => (
                <option value={s.slug} key={s.slug}>
                  {s.title}
                  {s.category === 6 ? " · консультация" : ""}
                </option>
              ))}
            </select>
          </label>
          <div className="actions">
            <button
              className="btn outline"
              onClick={() => {
                add({ slug, qty: 1, notes: "" });
                dirty();
              }}
            >
              <Plus /> Добавить
            </button>
            <Link className="simple" to="/designer/">
              Свой макет <ArrowRight />
            </Link>
          </div>
          {!items.length && (
            <p>
              Заявка пока пуста. Выберите услугу выше или добавьте изделие из
              конструктора.
            </p>
          )}
          {items.map((it, i) => {
            const s = findService(it.slug)!;
            const edit = (value: Partial<typeof it>) => {
              update({
                items: items.map((item, j) =>
                  j === i ? { ...it, ...value } : item,
                ),
              });
              dirty();
            };
            return (
              <div className="lineItem fields" key={i}>
                <div className="between">
                  <strong>
                    {s.title}
                    {s.category === 6 ? " · консультация" : ""}
                  </strong>
                  <button
                    aria-label={"Удалить " + s.title}
                    className="icon"
                    onClick={() => {
                      const remaining = items.filter((_, j) => i !== j);
                      update({ items: remaining });
                      dirty();
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                {it.file && (
                  <button
                    className="simple"
                    onClick={() =>
                      saveFile("focus-" + (i + 1) + ".png", it.file!)
                    }
                  >
                    <img src={it.file} alt="Макет" /> Скачать макет <Download />
                  </button>
                )}
                {s.category !== 6 && (
                  <Quantity
                    value={String(it.qty || "")}
                    set={(v) => edit({ qty: Number(v) })}
                  />
                )}
                <label>
                  Пожелания
                  <textarea
                    maxLength={1600}
                    value={it.notes}
                    onChange={(e) => edit({ notes: e.target.value })}
                  />
                </label>
              </div>
            );
          })}
        </div>
        <div className="fields">
          <h2 className="mid">Состав заявки · {items.length}</h2>
          <label>
            Комментарий к заказу
            <textarea
              maxLength={1200}
              value={comment}
              onChange={(e) => {
                update({ comment: e.target.value });
                dirty();
              }}
            />
          </label>
          <small>
            Стоимость и сроки согласуются с салоном. Черновик сохраняется только
            в этом браузере. Не включайте личные данные.
          </small>
          {!ok && !!items.length && (
            <div role="alert" className="error">
              Укажите целое количество от 1 до 99 999
            </div>
          )}
          <div className="actions">
            <button
              className="btn primary"
              disabled={!ok}
              onClick={() => finish(true)}
            >
              Сформировать заявку <ArrowRight />
            </button>
            <button
              className="btn outline"
              disabled={!ok}
              onClick={() =>
                set(
                  write(draftKey, JSON.stringify({ items, comment }))
                    ? "Черновик сохранён"
                    : "Недостаточно памяти. Скачайте макеты отдельно.",
                )
              }
            >
              Сохранить черновик
            </button>
          </div>
          <button
            className="simple"
            onClick={() => {
              try {
                localStorage.removeItem(draftKey);
                set(
                  "Сохранённый черновик удалён. Текущая заявка осталась на экране.",
                );
              } catch {
                set("Хранилище недоступно");
              }
            }}
          >
            Удалить сохранённый черновик
          </button>
          <small role="status">{msg}</small>
          {ok && done && <ExportText text={describe({ items, comment })} />}
        </div>
      </div>
    </article>
  );
}
