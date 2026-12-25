import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export function animate(
  root: HTMLElement,
  high: boolean,
  art: (n: number) => void,
) {
  const ctx = gsap.context(() => {
    const trigger = (trigger: string) => ({
      trigger,
      start: "top 96%",
      end: "center 60%",
      scrub: 0.45,
    });
    const distance = high ? 100 : 46;
    for (const target of [
      ".directions",
      ".pile",
      ".develop",
      ".identity",
      ".samples",
      ".steps img",
      ".contacts .scene",
      ".compare",
    ]) {
      const el = root.querySelector<HTMLElement>(target);
      if (el)
        gsap.fromTo(
          el,
          { y: distance * 0.54 },
          {
            y: -distance * 0.35,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("section"),
              start: "top bottom",
              end: "bottom top",
              scrub: 0.24,
            },
          },
        );
    }
    gsap.from(".directions img", {
      xPercent: (i) => [distance, 0, -distance][i % 3],
      yPercent: (i) => (i < 3 ? distance * 0.46 : -distance * 0.46),
      rotate: (i) => i * 13 - 28,
      opacity: 0.1,
      scrollTrigger: trigger(".directions"),
    });
    gsap.from(".develop", {
      clipPath: "inset(0% 0% 95% 0%)",
      filter: "contrast(.15)",
      rotate: 0,
      scrollTrigger: trigger(".develop"),
    });
    gsap.from(".pile img", {
      xPercent: (i) => [30, -35, 5][i],
      yPercent: (i) => [0, -50, 50][i],
      rotate: 0,
      stagger: 0.08,
      scrollTrigger: trigger(".pile"),
    });
    gsap.from(".identity img:first-child", {
      scaleX: 0.05,
      transformOrigin: "left",
      scrollTrigger: trigger(".identity"),
    });
    gsap.from(".identity img:not(:first-child)", {
      opacity: 0,
      y: 70,
      stagger: 0.12,
      scrollTrigger: trigger(".identity"),
    });
    if (high)
      ScrollTrigger.create({
        trigger: ".samples",
        start: "top bottom",
        end: "bottom top",
        onUpdate: ({ progress }) => art(Math.min(2, Math.floor(progress * 3))),
      });
    gsap.from(".steps li", {
      x: 12,
      opacity: 0.24,
      stagger: 0.1,
      scrollTrigger: trigger(".steps"),
    });
    gsap.to(".steps ol", {
      "--line": "100%",
      scrollTrigger: trigger(".steps"),
    });
    gsap.utils
      .toArray<HTMLElement>(".chapter h2")
      .forEach((h) =>
        gsap.from(h, {
          opacity: 0,
          y: 23,
          duration: 0.49,
          scrollTrigger: { trigger: h, start: "top 96%", once: true },
        }),
      );
  }, root);
  return () => ctx.revert();
}
