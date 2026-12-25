import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Heading, Contacts, Reviews, Photo, VK } from "../components/Common";
import { ExportText } from "./Order";
import { salon } from "../data/salon";
const needs = [
  [
    "Оформление торговой точки",
    "Табличка с часами работы у входа и адресом на фасаде.",
    "sign",
    "time",
  ],
  [
    "Информационные материалы",
    "Таблички с короткими инструкциями для посетителей.",
    "sign",
    "sign",
  ],
  [
    "Рекламные носители",
    "Фирменные наклейки с логотипом магазина или кафе.",
    "sticker",
    "logo",
  ],
  [
    "Фирменная полиграфия",
    "Визитки для сотрудников и блокноты для мероприятий.",
    "cards",
    "card",
  ],
  ["Сувениры", "Кружки с логотипом для клиентов или команды.", "mug", "mug"],
  [
    "Печати и штампы",
    "Обсудите с салоном требуемые документы и порядок оформления.",
    "seal",
    "seal",
  ],
];
export function Business() {
  const [idx, select] = useState(0),
    [result, set] = useState("");
  const [title, text, image, link] = needs[idx];
  return (
    <article className="wrap page">
      <Heading title="Решения для бизнеса" />
      <div className="split">
        <div>
          <h2 className="mid">Что нужно оформить?</h2>
          <p>
            Для магазинов и кафе, офисов, салонов красоты, учебных заведений и
            организаторов мероприятий.
          </p>
          <div className="tasks">
            {needs.map(([name], i) => (
              <button
                key={name}
                aria-pressed={idx === i}
                onClick={() => {
                  select(i);
                  set("");
                }}
              >
                {name} <ArrowRight />
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="collection" key={idx}>
            <Photo name={image} />
            <Photo
              name={
                idx === 5 ? "stamp" : image === "cards" ? "sticker" : "cards"
              }
            />
          </div>
          <small>Демонстрация оформления</small>
          <p>{text}</p>
          <Link className="simple" to={"/services/" + link + "/"}>
            Подробнее <ArrowRight />
          </Link>
        </div>
      </div>
      <div className="split align related">
        <div>
          <h2>Запросить предложение</h2>
          <p>
            Подготовьте описание задачи и передайте его сотруднику через
            ВКонтакте. Для печатей и штампов доступна только консультация.
          </p>
        </div>
        <form
          className="fields"
          onChange={() => set("")}
          onSubmit={(e) => {
            e.preventDefault();
            const fields = new FormData(e.currentTarget);
            fields.set("Задача", title);
            set(
              "Здравствуйте! Прошу подготовить коммерческое предложение.\n" +
                Array.from(fields)
                  .filter(([, v]) => String(v).trim())
                  .map(([k, v]) => k + " — " + v)
                  .join("\n"),
            );
          }}
        >
          <label>
            Организация (необязательно)
            <input name="Организация" maxLength={160} />
          </label>
          <label>
            Необходимая продукция
            <input
              name="Продукция"
              placeholder={title}
              required
              pattern=".*\S.*"
              maxLength={240}
            />
          </label>
          <div className="pair">
            <label>
              Тираж
              <input type="number" name="Тираж" min="1" max="99999" required />
            </label>
            <label>
              Размеры
              <input
                name="Размеры"
                maxLength={80}
                placeholder="По согласованию"
              />
            </label>
          </div>
          <label>
            Готовый макет
            <select name="Макет">
              <option>Есть</option>
              <option>Нужна разработка</option>
              <option>Не требуется</option>
            </select>
          </label>
          <label>
            Комментарий
            <textarea name="Комментарий" maxLength={1200} />
          </label>
          <label>
            Предпочтительный способ связи
            <select name="Связь">
              <option>ВКонтакте</option>
              <option>Лично в салоне</option>
              <option>По телефону</option>
            </select>
          </label>
          <button className="btn primary">
            Сформировать запрос <ArrowRight />
          </button>
          {result && <ExportText text={result} />}
        </form>
      </div>
    </article>
  );
}
export function Info({ kind }: { kind: string }) {
  return (
    <article className="page wrap">
      {kind === "contacts" ? (
        <>
          <Heading title="Контакты" />
          <section>
            <Contacts />
          </section>
        </>
      ) : kind === "reviews" ? (
        <>
          <Heading title="Отзывы" />
          <Reviews />
        </>
      ) : kind === "about" ? (
        <>
          <Heading title="О фотосалоне" />
          <div className="split">
            <div>
              <h2>От идеи до отпечатка</h2>
              <p>
                «Фокус» — фотосалон в Алатыре на Комиссариатской улице. Здесь
                можно распечатать фотографии, восстановить старый снимок или
                подобрать подарок со своей надписью.
              </p>
              <p>
                Для организаций — фирменная полиграфия, таблички и консультации
                по изготовлению печатей.
              </p>
              <div className="actions">
                <Link className="btn primary" to="/services/">
                  Смотреть услуги <ArrowRight />
                </Link>
                <Link className="simple" to="/contacts/">
                  Как нас найти
                </Link>
              </div>
            </div>
            <figure>
              <Photo name="camera" alt="Модель камеры" />
              <figcaption>Демонстрационная модель</figcaption>
            </figure>
          </div>
        </>
      ) : (
        <div className="policy">
          <Heading title="Политика конфиденциальности" sub="О данных" />
          <h2>Демонстрационная версия</h2>
          <p>
            Страницы размещены на GitHub Pages. При открытии страницы браузер
            обращается к хостингу за файлами. GitHub регистрирует IP-адрес
            посетителя в целях безопасности. Подробнее в{" "}
            <a href="https://docs.github.com/ru/site-policy/privacy-policies/github-general-privacy-statement">
              политике GitHub
            </a>
            . Сайт не использует рекламные трекеры, собственные cookie или
            аналитику.
          </p>
          <h2>Фотографии и заявки</h2>
          <p>
            Редактор работает в браузере. Сайт не загружает на сервер ваши фото,
            макеты, заявки и содержимое форм. Расчёт и создание текста
            выполняются на устройстве. Не указывайте персональные данные в
            макетах и комментариях.
          </p>
          <h2>Что остаётся на устройстве</h2>
          <p>
            В локальном хранилище браузера остаются выбранные фильтры и режим
            графики. По вашей команде сохраняются проект и черновик с текстом и
            изображениями. Данные доступны пользователям того же профиля
            браузера до удаления кнопками в конструкторе и заявке либо очистки
            данных сайта. На общем устройстве не сохраняйте личные файлы.
            Параметры поиска входят в адрес страницы и могут остаться в истории
            браузера или журналах хостинга.
          </p>
          <h2>Передача третьим лицам</h2>
          <p>
            Скопированный текст попадает в буфер обмена устройства, скачанные
            файлы — в выбранную папку. При переходе в ВКонтакте, на Яндекс Карты
            или в справочник действуют правила этих сайтов. Только вы решаете,
            какие данные отправить салону. Передача заявки через сайт и
            онлайн-оплата не предусмотрены.
          </p>
          <h2>Вопросы о заказе</h2>
          <p>
            Для уточнения обработки уже отправленных материалов обратитесь
            напрямую в сообщество фотосалона «{salon.name}».
          </p>
          <VK />
        </div>
      )}
    </article>
  );
}
export function Missing() {
  return (
    <article className="wrap page">
      <Heading title="404" sub="Страница не найдена" />
      <h2>Страница не найдена</h2>
      <p>Проверьте адрес или откройте каталог услуг.</p>
      <Link className="btn primary" to="/services/">
        Перейти в каталог <ArrowRight />
      </Link>
    </article>
  );
}
