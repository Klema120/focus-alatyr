import { services, findService, salon } from "./salon";
const pages: Record<string, [string, string]> = {
  "/": [
    "Фотосалон Фокус в Алатыре — от идеи до отпечатка",
    "Фотопечать, фото на документы, полиграфия и подарки в Алатыре. Подберите услугу и подготовьте макет в браузере.",
  ],
  "/services/": [
    "Услуги фотосалона Фокус в Алатыре",
    "Каталог услуг и поиск по направлениям. Печать фотографий, визитки, сувениры, реставрация и копирование.",
  ],
  "/designer/": [
    "Конструктор макетов — Фокус",
    "Создайте эскиз с текстом и изображениями, просмотрите изделие и скачайте макет PNG.",
  ],
  "/calculator/": [
    "Калькулятор стоимости — Фокус",
    "Подготовьте параметры тиража для согласования цены печати в Алатыре.",
  ],
  "/business/": [
    "Полиграфия для бизнеса в Алатыре — Фокус",
    "Визитки, наклейки, таблички и подарки. Подготовка запроса коммерческого предложения.",
  ],
  "/about/": [
    "О фотосалоне Фокус в Алатыре",
    "Чем занимается фотосалон на Комиссариатской и как подготовить свой заказ.",
  ],
  "/contacts/": [
    "Контакты и маршрут — фотосалон Фокус, Алатырь",
    "Адрес, контакты и маршрут к фотосалону на Комиссариатской улице в Алатыре.",
  ],
  "/reviews/": [
    "Отзывы о фотосалоне Фокус — Алатырь",
    "Где прочесть отзывы посетителей фотосалона в городском справочнике.",
  ],
  "/order/": [
    "Оформить заказ — Фокус",
    "Составьте заявку, сохраните её и свяжитесь с фотосалоном ВКонтакте.",
  ],
  "/privacy/": [
    "Политика конфиденциальности — Фокус",
    "Как сайт работает с файлами, черновиками и настройками браузера.",
  ],
  "/404/": [
    "Страница не найдена — Фокус",
    "Такой страницы нет. Перейдите к услугам фотосалона Фокус.",
  ],
};
export const paths = [
  ...Object.keys(pages),
  ...services.map((s) => "/services/" + s.slug + "/"),
];
export function metadata(path: string) {
  const url = path.endsWith("/") ? path : path + "/";
  const s = url.startsWith("/services/")
    ? findService(url.split("/")[2])
    : undefined;
  const [title, description] = s
    ? [
        s.confirmed ? s.seo : s.title + " — уточните наличие | Фокус",
        s.confirmed
          ? s.description
          : "Наличие услуги «" +
            s.title +
            "» не подтверждено. Уточните в фотосалоне.",
      ]
    : pages[url] || pages["/404/"];
  const business = {
    "@type": "LocalBusiness",
    name: "Фотосалон «" + salon.name + "»",
    address: {
      "@type": "PostalAddress",
      addressLocality: salon.city,
      streetAddress: salon.address,
      addressCountry: "RU",
    },
    sameAs: [salon.vk],
  };
  const schema = {
    "@context": "https://schema.org",
    ...(s?.confirmed
      ? { "@type": "Service", name: s.title, description, provider: business }
      : business),
  };
  return {
    title,
    description,
    schema,
    path: url,
    indexable:
      !!s?.confirmed ||
      (!s && !!pages[url] && !["/order/", "/404/"].includes(url)),
  };
}
export function updateTags(path: string) {
  const { title, description, schema, path: url } = metadata(path);
  document.title = title;
  document
    .querySelector("meta[name=description]")
    ?.setAttribute("content", description);
  for (const [key, value] of Object.entries({
    title,
    description,
    url: new URL(import.meta.env.BASE_URL + url.slice(1), location.origin).href,
  })) {
    document
      .querySelector('meta[property="og:' + key + '"]')
      ?.setAttribute("content", value);
  }
  document
    .querySelector("link[rel=canonical]")
    ?.setAttribute(
      "href",
      new URL(import.meta.env.BASE_URL + url.slice(1), location.origin).href,
    );
  const json = document.getElementById("local-schema");
  if (json) json.textContent = JSON.stringify(schema);
}
