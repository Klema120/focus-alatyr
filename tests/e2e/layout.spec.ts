import { test, expect } from "@playwright/test";
test("Ширина страниц и границы макета", async ({ page, browserName }) => {
  test.setTimeout(100000);
  await page.addInitScript(() => localStorage.setItem("focus.mode", "Lite"));
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const routes = [
    "/",
    "/services/",
    "/services/mug/",
    "/designer/",
    "/calculator/",
    "/order/",
    "/business/",
    "/about/",
    "/contacts/",
    "/reviews/",
    "/privacy/",
    "/404/",
  ];
  const widths =
    browserName === "chromium"
      ? [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560]
      : [375, 1280];
  for (const path of routes) {
    await page.goto(path);
    await page
      .locator(path === "/designer/" ? ".drawing canvas" : "h1")
      .first()
      .waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 760 ? 812 : 900 });
      const data = await page.evaluate(() => {
        const el = document.documentElement;
        const bad = [
          ...document.querySelectorAll<HTMLElement>(
            "h1,h2,.top,.btn,.entry,.desk,.filters,.fields,.mode,.pair,.choose,.steps li,.lead p",
          ),
        ]
          .filter(
            (x) =>
              x.clientWidth && x.getBoundingClientRect().right > innerWidth + 1,
          )
          .map((x) => x.className || x.textContent);
        return { overflow: el.scrollWidth > innerWidth + 1, bad };
      });
      expect
        .soft(data, path + " " + width)
        .toEqual({ overflow: false, bad: [] });
    }
  }
  expect(errors).toEqual([]);
});
