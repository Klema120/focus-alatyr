import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { IText, type Canvas } from "fabric";
import {
  ImagePlus,
  Type,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  Undo2,
  Redo2,
  SlidersHorizontal,
  RotateCcw,
  Save,
  Download,
  Plus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize,
} from "lucide-react";
import { findService, models } from "../data/salon";
import {
  createSheet,
  dimensions,
  addText,
  History,
  insertImage,
  preview,
} from "../utils/artwork";
import { read, write, useShop, saveFile } from "../store/state";
import { ModeSelect, VK } from "../components/Common";
import Model from "../components/Model";
import "../styles/designer.css";
function Tool({
  icon,
  label,
  on,
  disabled = false,
}: {
  icon: ReactNode;
  label: string;
  on: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={on}
      disabled={disabled}
      title={label}
      aria-label={label}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
export default function Designer() {
  const [params, set] = useSearchParams();
  const slug = params.get("item") || "mug";
  const s = findService(slug);
  const product = s?.editor || "mug";
  return (
    <article className="designer wrap page">
      <div className="between">
        <h1>Конструктор</h1>
        <label className="choose">
          Изделие
          <select
            value={product}
            onChange={(e) => set({ item: e.target.value })}
          >
            {Object.entries(models).map(([id, [name]]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Sheet key={product} product={product} slug={s?.editor ? slug : "mug"} />
    </article>
  );
}
const key = "focus.project.";
function Sheet({ product, slug }: { product: string; slug: string }) {
  const element = useRef<HTMLCanvasElement>(null),
    file = useRef<HTMLInputElement>(null),
    space = useRef<HTMLDivElement>(null);
  const ref = useRef<Canvas | null>(null),
    history = useRef(new History()),
    render = useRef<HTMLCanvasElement | null>(null);
  const [rev, bump] = useState(0),
    [busy, lock] = useState(false),
    [notice, msg] = useState(""),
    [sheet, view] = useState<HTMLCanvasElement>(),
    [hot, heat] = useState(true),
    [reset, resetView] = useState(0),
    [drawer, open] = useState(false),
    [guides, guide] = useState(true);
  const mode = useShop((s) => s.mode),
    add = useShop((s) => s.add),
    go = useNavigate();
  const s = findService(slug)!,
    k = key + product,
    [title] = models[product];
  const { width, height } = dimensions(product);
  const c = ref.current,
    obj = c?.getActiveObject(),
    txt = obj instanceof IText ? obj : null,
    h = history.current;
  const refresh = () => bump((x) => x + 1);
  function commit() {
    const cv = ref.current;
    if (!cv || cv.disposed) return;
    cv.getActiveObject()?.setCoords();
    cv.requestRenderAll();
    h.record(cv);
    refresh();
    msg("");
  }
  useEffect(() => {
    const cv = createSheet(element.current!, product);
    ref.current = cv;
    const resize = () => {
      const b = space.current;
      if (!b || cv.disposed) return;
      const zoom = Math.min(
        (b.clientWidth - 42) / width,
        (b.clientHeight - 48) / height,
        1,
      );
      if (zoom <= 0) return;
      cv.setDimensions(
        { width: width * zoom + "px", height: height * zoom + "px" },
        { cssOnly: true },
      );
      cv.calcOffset();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(space.current!);
    cv.on("selection:created", refresh);
    cv.on("selection:updated", refresh);
    cv.on("selection:cleared", refresh);
    cv.on("object:modified", commit);
    cv.on("text:changed", commit);
    const saved = read(k);
    if (saved) {
      lock(true);
      h.load(cv, saved)
        .then(() => {
          commit();
          msg("Открыт сохранённый проект");
        })
        .catch(() => {
          msg("Ошибка чтения проекта");
          h.record(cv);
        })
        .finally(() => lock(false));
    } else commit();
    resize();
    return () => {
      observer.disconnect();
      ref.current = null;
      void cv.dispose();
    };
  }, [product, k, width, height, h]);
  function patch(values: Record<string, unknown>) {
    obj?.set(values);
    commit();
  }
  function remove() {
    if (obj && c) {
      c.discardActiveObject();
      c.remove(obj);
      obj.dispose();
      commit();
    }
  }
  async function perform(action: () => Promise<void>) {
    if (busy || sheet) return;
    lock(true);
    try {
      await action();
      refresh();
    } catch (e) {
      msg(e instanceof Error ? e.message : "Ошибка операции");
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (
        sheet ||
        busy ||
        !c ||
        txt?.isEditing ||
        (e.target as HTMLElement).closest(
          "input,textarea,select,[contenteditable]",
        )
      )
        return;
      if (
        (e.ctrlKey || e.metaKey) &&
        ["z", "y"].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
        void perform(() => h.move(c, e.shiftKey || e.key === "y" ? 1 : -1));
      }
      if (!obj) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        remove();
      }
      if (
        e.key.startsWith("Arrow") &&
        document.activeElement === document.body
      ) {
        e.preventDefault();
        const n = e.shiftKey ? 10 : 1;
        patch({
          left:
            obj.left +
            (e.key === "ArrowLeft" ? -n : e.key === "ArrowRight" ? n : 0),
          top:
            obj.top +
            (e.key === "ArrowUp" ? -n : e.key === "ArrowDown" ? n : 0),
        });
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });
  function upload(f?: File) {
    const sheetCanvas = ref.current;
    if (f && sheetCanvas)
      void perform(async () => {
        await insertImage(sheetCanvas, f);
        commit();
      });
  }
  function snapshot() {
    return c!.toCanvasElement(1);
  }
  function save() {
    if (!c) return;
    msg(
      write(k, JSON.stringify(c.toJSON()))
        ? "Проект сохранён на устройстве"
        : "Не хватает места. Скачайте проект в JSON.",
    );
  }
  function erase() {
    try {
      localStorage.removeItem(k);
      msg("Сохранённая копия удалена");
    } catch {
      msg("Хранилище недоступно");
    }
  }
  function changeView(three: boolean) {
    render.current = null;
    if (three && c) {
      open(false);
      view(snapshot());
    } else view(undefined);
  }
  const flat = sheet ? preview(sheet, product, hot) : "";
  const qtyText =
    "Прошу уточнить возможность изготовления, стоимость и сроки. Изделие — " +
    title +
    ". Количество — 1 шт. Макет приложу отдельно.";
  return (
    <>
      <div className="desk" data-revision={rev}>
        <div className="bar">
          <div className="segments">
            <button aria-pressed={!sheet} onClick={() => changeView(false)}>
              2D
            </button>
            <button
              disabled={busy}
              aria-pressed={!!sheet}
              onClick={() => changeView(true)}
            >
              {mode === "Lite" ? "Превью" : "3D"}
            </button>
          </div>
          <Tool
            label="Отменить"
            icon={<Undo2 />}
            disabled={busy || !!sheet || h.index < 1}
            on={() => void perform(() => h.move(c!, -1))}
          />
          <Tool
            label="Повторить"
            icon={<Redo2 />}
            disabled={busy || !!sheet || h.index >= h.list.length - 1}
            on={() => void perform(() => h.move(c!, 1))}
          />
          <button
            aria-label="Сохранить"
            className="keep"
            onClick={save}
            disabled={busy}
          >
            <Save />
            <span>Сохранить</span>
          </button>
        </div>
        <div className="palette">
          <input
            type="file"
            ref={file}
            hidden
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <Tool
            label="Фото"
            icon={<ImagePlus />}
            disabled={busy || !!sheet}
            on={() => file.current?.click()}
          />
          <Tool
            label="Текст"
            icon={<Type />}
            disabled={busy || !!sheet}
            on={() => {
              addText(c!);
              commit();
              open(true);
            }}
          />
          <Tool
            label="Свойства"
            icon={<SlidersHorizontal />}
            on={() => open(!drawer)}
          />
          <Tool
            label="Копия"
            icon={<Copy />}
            disabled={busy || !!sheet || !obj}
            on={() =>
              void perform(async () => {
                const o = await obj!.clone();
                o.set({ left: o.left + 35, top: o.top + 35 });
                c!.add(o);
                c!.setActiveObject(o);
                commit();
              })
            }
          />
          <Tool
            label="Удалить"
            icon={<Trash2 />}
            disabled={busy || !!sheet || !obj}
            on={remove}
          />
        </div>
        <div
          className="workspace"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!sheet) upload(e.dataTransfer.files[0]);
          }}
        >
          <div
            className={"drawing " + (guides ? "guides" : "")}
            ref={space}
            style={{ visibility: sheet ? "hidden" : "visible" }}
          >
            <canvas ref={element} aria-label="Редактор макета" />
          </div>
          {sheet && (
            <Model
              key={reset}
              name={product}
              editor
              canvas={sheet}
              hot={hot}
              alt={"Предварительный вид · " + title}
              fallback={<img className="flat" alt="" src={flat} />}
              onReady={(canvas) => {
                render.current = canvas;
              }}
            />
          )}
          {!sheet && c && !c.getObjects().length && (
            <button
              className="emptySheet"
              onClick={() => file.current?.click()}
            >
              <ImagePlus />
              Добавьте фото
            </button>
          )}
        </div>
        <div className={"properties fields " + (drawer ? "opened" : "")}>
          {sheet ? (
            <>
              <strong>{title}</strong>
              <small>
                {mode === "Lite"
                  ? "Условное плоское превью. Для вращения выберите другой режим графики."
                  : "Вращайте изделие мышью или пальцем. Масштаб меняется колесом или двумя пальцами."}
              </small>
              {mode !== "Lite" && (
                <button
                  className="simple"
                  onClick={() => {
                    render.current = null;
                    resetView((x) => x + 1);
                  }}
                >
                  <Maximize />
                  Сбросить камеру
                </button>
              )}
              {product === "magic" && (
                <>
                  <div className="segments">
                    <button aria-pressed={!hot} onClick={() => heat(false)}>
                      Холодная
                    </button>
                    <button aria-pressed={hot} onClick={() => heat(true)}>
                      Нагретая
                    </button>
                  </div>
                  <small>Симуляция изменения цвета</small>
                </>
              )}
              <ModeSelect />
            </>
          ) : (
            <>
              <strong>Свойства</strong>
              {txt && (
                <>
                  <label>
                    Текст надписи
                    <input
                      maxLength={220}
                      value={txt.text}
                      onChange={(e) => patch({ text: e.target.value })}
                    />
                  </label>
                  <label>
                    Шрифт
                    <select
                      value={txt.fontFamily}
                      onChange={(e) => patch({ fontFamily: e.target.value })}
                    >
                      {[
                        "Manrope Variable",
                        "Arial",
                        "Georgia",
                        "Courier New",
                      ].map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </label>
                  <div className="pair">
                    <label>
                      Размер
                      <input
                        type="number"
                        min="8"
                        max="500"
                        value={Math.round(txt.fontSize)}
                        onChange={(e) =>
                          patch({
                            fontSize: Math.max(
                              1,
                              Math.min(500, +e.target.value),
                            ),
                          })
                        }
                      />
                    </label>
                    <label>
                      Цвет
                      <input
                        type="color"
                        value={String(txt.fill)}
                        onChange={(e) => patch({ fill: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="cluster">
                    {[AlignLeft, AlignCenter, AlignRight].map((Icon, i) => (
                      <Tool
                        key={i}
                        icon={<Icon />}
                        label={["Слева", "По центру", "Справа"][i]}
                        on={() =>
                          patch({
                            textAlign: ["left", "center", "right"][i],
                            originX: ["left", "center", "right"][i],
                            left: width * [0.06, 0.5, 0.94][i],
                          })
                        }
                      />
                    ))}
                  </div>
                </>
              )}
              {obj ? (
                <>
                  <label>
                    Масштаб · {Math.round(obj.scaleX * 100)}%
                    <input
                      type="range"
                      min=".02"
                      max="4"
                      step=".01"
                      value={obj.scaleX}
                      onChange={(e) =>
                        patch({
                          scaleX: +e.target.value,
                          scaleY: +e.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    Поворот · {Math.round(obj.angle)}°
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={obj.angle}
                      onChange={(e) => {
                        obj.rotate(+e.target.value);
                        commit();
                      }}
                    />
                  </label>
                  <div className="pair">
                    {(["left", "top"] as const).map((v, i) => (
                      <label key={v}>
                        {i ? "Y" : "X"}
                        <input
                          type="number"
                          value={Math.round(obj[v])}
                          onChange={(e) =>
                            patch({
                              [v]: Math.max(
                                -2400,
                                Math.min(2400, +e.target.value),
                              ),
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                  <div className="cluster">
                    <Tool
                      label="Слой выше"
                      icon={<ArrowUp />}
                      on={() => {
                        c!.bringObjectForward(obj);
                        commit();
                      }}
                    />
                    <Tool
                      label="Слой ниже"
                      icon={<ArrowDown />}
                      on={() => {
                        c!.sendObjectBackwards(obj);
                        commit();
                      }}
                    />
                  </div>
                </>
              ) : (
                <small>
                  Выберите слой на макете или перетащите сюда изображение PNG,
                  JPG, WebP до 10 МБ.
                </small>
              )}
              <label>
                Цвет фона
                <input
                  type="color"
                  value={String(c?.backgroundColor || "#fffaf1")}
                  onChange={(e) => {
                    c!.backgroundColor = e.target.value;
                    commit();
                  }}
                />
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={guides}
                  onChange={(e) => guide(e.target.checked)}
                />
                Безопасная зона
              </label>
              {c && c.getObjects().length > 0 && (
                <label>
                  Слои
                  <select
                    value={obj ? c.getObjects().indexOf(obj) : ""}
                    onChange={(e) => {
                      if (e.target.value === "") c.discardActiveObject();
                      else c.setActiveObject(c.item(+e.target.value));
                      c.requestRenderAll();
                    }}
                  >
                    <option value="">Фон</option>
                    {c.getObjects().map((o, i) => (
                      <option key={i} value={i}>
                        {i + 1}. {o instanceof IText ? o.text : "Фото"}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button
                className="simple"
                onClick={() => {
                  c!.clear();
                  c!.backgroundColor = "#fffaf1";
                  commit();
                }}
              >
                <RotateCcw />
                Сбросить макет
              </button>
            </>
          )}
        </div>
      </div>
      <div className="feedback" role="status">
        {notice ||
          "Размеры и безопасная зона показаны условно. Согласуйте требования к печати с фотосалоном."}
      </div>
      <div className="actions exports">
        {s.confirmed ? (
          <button
            className="btn primary"
            disabled={busy}
            onClick={() => {
              add({
                slug,
                qty: 1,
                notes: "Свой дизайн · " + title,
                file: snapshot().toDataURL(),
              });
              go("/order/");
            }}
          >
            В заявку <Plus />
          </button>
        ) : (
          <>
            <small>Только демонстрация. Наличие не подтверждено.</small>
            <VK text="Уточнить наличие" />
          </>
        )}
        <button
          className="btn outline"
          onClick={() => saveFile("focus.png", snapshot().toDataURL())}
        >
          <Download />
          Макет PNG
        </button>
        <button
          className="btn outline"
          onClick={() =>
            saveFile(
              "preview.png",
              render.current?.toDataURL() ||
                preview(sheet || snapshot(), product, hot),
            )
          }
        >
          <Download />
          Превью PNG
        </button>
        <button
          className="btn outline"
          onClick={() =>
            saveFile(
              "focus.json",
              JSON.stringify({
                model: product,
                width,
                height,
                canvas: c!.toJSON(),
              }),
              "application/json",
            )
          }
        >
          Проект JSON
        </button>
        <button
          className="btn outline"
          onClick={() => saveFile("description.txt", qtyText)}
        >
          Описание TXT
        </button>
      </div>
      <button className="erase" onClick={erase}>
        Удалить локальную копию проекта
      </button>
    </>
  );
}
