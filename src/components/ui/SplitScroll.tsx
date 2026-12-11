"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import VisualSlot from "@/components/ui/VisualSlot";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface Step {
  key: string;
  /** What the visual slot will hold once produced (shot id + description). */
  visual: string;
  /** Source render(s) in the Drive the visual is made from. */
  source: string;
  src?: string;
  alt?: string;
  content: React.ReactNode;
}

/**
 * Text steps scroll on the left; a sticky visual panel on the right crossfades to the active
 * step. The visual is a placeholder until the AI clips / renders exist; the active-step signal
 * (and `progress` within the section) is what will scrub the image sequence later.
 */
export default function SplitScroll({ steps }: { steps: Step[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const stepKeys = steps.map((s) => s.key).join();

  useGSAP(
    () => {
      const els = gsap.utils.toArray<HTMLElement>(".split-step", root.current);
      els.forEach((el) => {
        gsap.fromTo(
          el.querySelector(".split-copy"),
          { autoAlpha: 0.25, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 80%", end: "top 50%", scrub: 0.5 },
          },
        );
      });
    },
    { scope: root, dependencies: [stepKeys], revertOnUpdate: true },
  );

  // Active step = the one crossing the middle of the viewport. IntersectionObserver is immune to
  // layout shifts above (map, fonts) that would leave ScrollTrigger positions stale.
  useEffect(() => {
    const els = Array.from(root.current?.querySelectorAll<HTMLElement>(".split-step") ?? []);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [stepKeys]);

  return (
    <div ref={root} className="mx-auto grid max-w-[1200px] gap-10 px-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:px-8">
      <ol className="relative">
        {steps.map((s, i) => (
          <li key={s.key} className="split-step flex min-h-[75vh] flex-col justify-center py-10 md:min-h-[85vh]">
            {/* mobile: inline visual above the copy */}
            <div className="mb-6 aspect-[4/3] overflow-hidden rounded-2xl md:hidden">
              <VisualSlot visual={s.visual} source={s.source} src={s.src} alt={s.alt} />
            </div>
            <div className="split-copy">
              <p className="eyebrow tabular-nums">
                {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
              </p>
              {s.content}
            </div>
          </li>
        ))}
      </ol>
      <div className="relative hidden md:block">
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center py-8">
          <div className="relative h-full max-h-[760px] w-full overflow-hidden rounded-2xl bg-green">
            {steps.map((s, i) => (
              <div
                key={s.key}
                aria-hidden={i !== active}
                className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ opacity: i === active ? 1 : 0, transform: i === active ? "scale(1)" : "scale(1.04)" }}
              >
                <VisualSlot visual={s.visual} source={s.source} src={s.src} alt={s.alt} />
              </div>
            ))}
            <div className="absolute right-4 bottom-4 flex gap-1.5" aria-hidden>
              {steps.map((s, i) => (
                <span
                  key={s.key}
                  className={`h-1.5 rounded-full bg-sand transition-all duration-300 ${i === active ? "w-6 opacity-100" : "w-1.5 opacity-40"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
