import { test, expect } from "@playwright/test";
const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  await page.addInitScript(() => localStorage.setItem("focus.mode", "Lite"));
});
test.afterEach(() => expect(errors).toEqual([]));
test("Главная, каталог, фильтры и карточка", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Фокус.");
  await page.getByRole("link", { name: "Смотреть услуги" }).click();
  await page.getByRole("button", { name: "Подарки" }).click();
  const search = page.getByRole("searchbox");
  await search.fill("нет такой услуги");
  await expect(page.getByText(/Ничего не найдено/)).toBeVisible();
  await search.fill("кружки");
  await page.reload();
  await expect(search).toHaveValue("кружки");
  await page.locator(".entry").first().click();
  await expect(page.locator("h1")).toHaveText("Кружки с фотографией");
  await page.getByRole("button", { name: "Добавить в заявку" }).click();
  await expect(page.locator(".lineItem")).toHaveCount(1);
  await page.locator(".lineItem button").first().click();
  await expect(page.locator(".lineItem")).toHaveCount(0);
  await page.goto("/services/banner/");
  await expect(page.getByText(/Наличие услуги не подтверждено/)).toBeVisible();
  await page.goto("/missing/");
  await expect(page.locator("h1")).toHaveText("404");
});
test("Меню, слайдер и уменьшение движения", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByLabel("Открыть меню").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByLabel("Открыть меню")).toBeFocused();
  const input = page.getByLabel("Сравнить до и после");
  await input.press("ArrowRight");
  await expect(input).toHaveValue("47");
  await page.getByLabel("Открыть меню").click();
  await page.getByRole("dialog").getByText("Контакты").click();
  await expect(page.locator("h1")).toHaveText("Контакты");
  await expect(page.locator("canvas")).toHaveCount(0);
});
test("Калькулятор, черновик, экспорт", async ({ page }) => {
  await page.goto("/calculator/");
  const n = page.getByLabel("Количество");
  await n.fill("-5");
  await expect(
    page.getByRole("button", { name: "Перенести в заявку" }),
  ).toBeDisabled();
  await n.fill("23");
  await page.getByLabel("Желаемый размер").fill("20 на 30");
  await page.getByRole("button", { name: "Перенести в заявку" }).click();
  await page.getByRole("button", { name: "Сохранить черновик" }).click();
  await page.reload();
  await expect(page.getByLabel("Количество")).toHaveValue("23");
  await page.getByRole("button", { name: "Сформировать заявку" }).click();
  await expect(page.getByLabel("Текст для фотосалона")).toHaveValue(/20 на 30/);
  const dl = page.waitForEvent("download");
  await page.getByText("Скачать TXT").click();
  expect((await dl).suggestedFilename()).toBe("focus.txt");
});
test("Редактор, файлы, история, локальный проект", async ({ page }) => {
  await page.goto("/designer/");
  const upload = page.locator("input[type=file]");
  await expect(page.locator(".upper-canvas")).toBeVisible();
  await upload.setInputFiles({
    name: "test.png",
    mimeType: "image/png",
    buffer: Buffer.from("bad image"),
  });
  await expect(page.getByRole("status")).toContainText("Выберите изображение");
  await upload.setInputFiles("public/textures/art0.png");
  await expect(page.getByLabel("Слои")).toContainText("Фото");
  await page.getByRole("button", { name: "Текст", exact: true }).click();
  await page.getByLabel("Текст надписи").fill("Алатырь");
  await page.getByRole("button", { name: "Отменить" }).click();
  await expect(page.getByLabel("Слои")).toContainText("Ваш текст");
  await page.getByRole("button", { name: "Повторить" }).click();
  await expect(page.getByLabel("Слои")).toContainText("Алатырь");
  await page.getByRole("button", { name: "Сохранить" }).click();
  await page.reload();
  await expect(page.getByLabel("Слои")).toContainText("Алатырь");
  const png = page.waitForEvent("download");
  await page.getByText("Макет PNG").click();
  expect((await png).suggestedFilename()).toBe("focus.png");
  await page.getByRole("button", { name: "В заявку", exact: true }).click();
  await expect(page.locator(".lineItem img")).toBeVisible();
});
test("Бизнес и режим консультации", async ({ page }) => {
  await page.goto("/business/");
  await page.getByLabel("Необходимая продукция").fill("Блокнот");
  await page.getByLabel("Тираж").fill("100");
  await page.getByText("Сформировать запрос").click();
  await expect(page.getByLabel("Текст для фотосалона")).toHaveValue(/Блокнот/);
  await page.goto("/services/seal/");
  await expect(page.getByText("Запросить консультацию")).toBeVisible();
  await expect(page.getByText("Создать макет")).toHaveCount(0);
});
test("Нет WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await page.getByLabel("Режим графики").first().selectOption("High");
  await expect(page.getByLabel("Режим графики").first()).toHaveValue("Lite");
  await expect(page.locator(".optic .cameraRig img")).toBeVisible();
});
test("Реальный WebGL и 3D-превью", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "WebGL проверяем в Chromium");
  await page.goto("/");
  await page.getByLabel("Режим графики").first().selectOption("Balanced");
  await expect(page.locator(".optic .ready canvas")).toBeVisible({
    timeout: 18000,
  });
  await page.getByLabel("Диафрагма").fill("7");
  await page
    .locator(".optic canvas")
    .evaluate((el: HTMLCanvasElement) =>
      el
        .getContext("webgl2")
        ?.getExtension("WEBGL_lose_context")
        ?.loseContext(),
    );
  await expect(page.getByLabel("Режим графики").first()).toHaveValue("Lite");
  await page.goto("/designer/?item=magic");
  await page.getByRole("button", { name: "Текст", exact: true }).click();
  await page.getByLabel("Режим графики").first().selectOption("High");
  await page.getByRole("button", { name: "3D" }).click();
  await expect(page.locator(".ready canvas")).toBeVisible();
  await page.getByText("Холодная").click();
  await page.getByText("Нагретая").click();
  await page.getByText("Сбросить камеру").click();
  await expect(page.locator(".ready canvas")).toBeVisible();
  await page.getByText("2D", { exact: true }).click();
  await expect(page.locator(".drawing")).toBeVisible();
});

test("Снимок при прокрутке остаётся в первом разделе", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".capture .cameraRig img")).toBeVisible();
  await expect(page.locator(".shotPrint")).toHaveCSS("opacity", "0");
  await page.mouse.wheel(0, 350);
  await expect(page.locator(".shotPrint")).toHaveCSS("opacity", "1");
  await page.locator("#services").evaluate((el) => el.scrollIntoView());
  await expect(page.locator(".capture .cameraRig")).not.toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator(".shotPrint")).toHaveCSS("opacity", "0");
});
