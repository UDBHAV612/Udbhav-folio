"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Text pinned inside a project scene follows that scene, not its own position. */
function when(el: HTMLElement, plain: string): ScrollTrigger.Vars {
  const act = el.closest<HTMLElement>(".act");
  return act
    ? { trigger: act, start: "top 32%", end: "bottom 78%", toggleActions: "play reverse play reverse" }
    : { trigger: el, start: "top 86%", end: "bottom 5%", toggleActions: plain };
}

/**
 * Smooth scrolling and text motion for the whole site. Pages opt in with
 * attributes: data-split (lines rise), data-rise (blocks rise), data-tone
 * (header colour) and data-tilt (screens that swing up).
 */
export function Motion() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dead = false;
    let ctx: gsap.Context | undefined;
    // Lines can only be measured once the real font is in.
    document.fonts.ready.then(() => {
      if (dead) return;
      ctx = gsap.context(() => {
        for (const el of gsap.utils.toArray<HTMLElement>("[data-tone]"))
          ScrollTrigger.create({
            trigger: el, start: "top 40px", end: "bottom 40px",
            onToggle: (s) => { if (s.isActive) root.dataset.tone = el.dataset.tone; },
          });
        if (reduced) return;

        for (const el of gsap.utils.toArray<HTMLElement>("[data-split]")) {
          const hero = el.dataset.split === "hero";
          SplitText.create(el, {
            type: hero ? "lines,chars" : "lines", mask: "lines", autoSplit: true, linesClass: "line",
            onSplit: (s) =>
              gsap.from(hero ? s.chars : s.lines, {
                yPercent: 115, rotate: hero ? 7 : 2.5, transformOrigin: "0% 100%", duration: hero ? 1.3 : 1.05, ease: "expo.out",
                stagger: hero ? 0.022 : 0.09, delay: hero ? 0.25 : 0,
                scrollTrigger: hero ? undefined : when(el, "play reverse play reverse"),
              }),
          });
        }
        for (const el of gsap.utils.toArray<HTMLElement>("[data-rise]"))
          gsap.from(el.dataset.rise === "each" ? el.children : el, {
            y: 46, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07, delay: el.closest(".hero") ? 0.75 : 0.1,
            scrollTrigger: el.closest(".hero") ? undefined : when(el, "play none none reverse"),
          });
        // Screens on the case pages swing up to face the reader.
        for (const el of gsap.utils.toArray<HTMLElement>("[data-tilt]"))
          gsap.fromTo(el, { rotateX: 38, scale: 0.86, transformPerspective: 1400, transformOrigin: "50% 0%" }, { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 98%", end: "top 22%", scrub: 0.6 } });
      });
      root.dataset.motion = "on";
      ScrollTrigger.refresh();
    });
    return () => {
      dead = true;
      ctx?.revert();
      delete root.dataset.motion;
    };
  }, [path]);

  return null;
}
