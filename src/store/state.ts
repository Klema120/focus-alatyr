import { create } from "zustand";
import { findService, money, priceFor } from "../data/salon";
export type Item = { slug: string; qty: number; notes: string; file?: string };
type Draft = { items: Item[]; comment: string };
export type Mode = "High" | "Balanced" | "Lite";
export const draftKey = "focus.draft.1";
export function read(key: string) {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
function draft(): Draft {
  try {
    const d = JSON.parse(read(draftKey) || "null");
    if (
      Array.isArray(d?.items) &&
      typeof d.comment === "string" &&
      d.items.every(
        (x: Item) =>
          findService(x.slug)?.confirmed &&
          Number.isInteger(x.qty) &&
          x.qty >= 1 &&
          x.qty <= 99999 &&
          typeof x.notes === "string" &&
          (!x.file || /^data:image\/png;base64,/.test(x.file)),
      )
    )
      return d;
  } catch {
    /* ignore old drafts */
  }
  return { items: [], comment: "" };
}
export function initialMode(): Mode {
  if (
    typeof window === "undefined" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    new URLSearchParams(location.search).get("lite") === "1"
  )
    return "Lite";
  const mode = read("focus.mode");
  if (mode === "Lite" || mode === "High" || mode === "Balanced") return mode;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData: boolean };
  };
  if (
    nav.connection?.saveData ||
    (nav.deviceMemory ?? 8) < 4 ||
    navigator.hardwareConcurrency < 4
  )
    return "Lite";
  return matchMedia("(pointer:coarse)").matches ||
    navigator.hardwareConcurrency < 8
    ? "Balanced"
    : "High";
}
export const useShop = create<
  Draft & {
    mode: Mode;
    change: (mode: Mode, remember?: boolean) => void;
    add: (x: Item) => void;
    update: (d: Partial<Draft>) => void;
  }
>((set) => ({
  ...draft(),
  mode: initialMode(),
  change: (mode, remember = true) => {
    if (remember) write("focus.mode", mode);
    set({ mode });
  },
  add: (x) => set((s) => ({ items: [...s.items, x] })),
  update: (d) => set(d),
}));
export function describe({ items, comment }: Draft) {
  return [
    "Здравствуйте! Прошу уточнить стоимость и сроки.",
    ...items.map((it, i) => {
      const s = findService(it.slug)!;
      return [
        String(i + 1) +
          ". " +
          s.title +
          (s.category === 6
            ? " — консультация"
            : " × " + it.qty + " " + s.unit),
        it.notes,
        it.file ? "Макет приложу отдельно." : "",
        money(priceFor(it.qty, s.price, it.notes.includes("Дизайн нужен"))),
      ]
        .filter(Boolean)
        .join("\n");
    }),
    comment.trim(),
  ]
    .filter(Boolean)
    .join("\n\n");
}
export function saveFile(
  filename: string,
  content: string,
  mime = "text/plain",
) {
  const a = document.createElement("a"),
    isData = content.startsWith("data:image/png;base64,");
  a.href = isData
    ? content
    : URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = filename;
  a.click();
  if (!isData) setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
