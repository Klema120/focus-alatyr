import { expect, it } from "vitest";
import { services, priceFor, search, models } from "../../src/data/salon";
import { describe } from "../../src/store/state";
import { paths, metadata } from "../../src/data/meta";
it("Не подставляет ноль вместо отсутствующей цены", () => {
  expect(priceFor(3)).toBeNull();
  expect(priceFor(3, 20)).toBe(60);
  expect(priceFor(3, 20, true)).toBeNull();
});
it("Отклоняет неверный тираж", () => {
  for (const n of [-1, 0, 100000, Infinity, NaN, 1.5])
    expect(() => priceFor(n, 1)).toThrow();
});
it("Услуги, пути и заголовки уникальны", () => {
  expect(new Set(paths).size).toBe(paths.length);
  expect(new Set(paths.map((p) => metadata(p).title)).size).toBe(paths.length);
  for (const s of services) {
    if (s.editor) expect(models[s.editor]).toBeTruthy();
    if (s.category === 6) expect(s.editor).toBeFalsy();
  }
});
it("Поиск понимает регистр, ё и категории", () => {
  expect(search(" ЕЛОЧНЫЕ ", "4")[0].slug).toBe("ball");
  expect(search("визитки", "4")).toHaveLength(0);
});
it("Текст заявки отражает состав и файлы", () => {
  const message = describe({
    items: [{ slug: "mug", qty: 2, notes: "Красный", file: "abc" }],
    comment: "Спасибо",
  });
  expect(message).toContain("× 2");
  expect(message).toContain("Макет");
  expect(message).toContain("Красный");
  expect(message).not.toContain("abc");
});
