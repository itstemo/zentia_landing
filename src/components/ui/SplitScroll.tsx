"use client";

import { useEffect, useRef, useState } from "react";
import VisualSlot, { type Visual } from "@/components/ui/VisualSlot";

export interface Step extends Visual {
  key: string;
  title?: string;
  text?: string;
  children?: React.ReactNode;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Copy steps scroll on the left; a sticky panel on the right crossfades to the active step's visual.
 * On mobile each step shows its visual inline instead.
 */
export default function SplitScroll({ steps }: { steps: Step[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  // Active step = the one crossing the middle of the viewport.
  useEffect(() => {
    const items = Array.from(list.current!.children);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(items.indexOf(e.target));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [steps.length]);

  return (
    <div className="container-page grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <ol ref={list}>
        {steps.map((s, i) => (
          <li key={s.key} className="flex min-h-[75vh] flex-col justify-center py-10 md:min-h-[85vh]">
            <div className="mb-6 aspect-[4/3] overflow-hidden rounded-2xl md:hidden">
              <VisualSlot visual={s.visual} source={s.source} src={s.src} alt={s.alt} />
            </div>
            <div className="reveal">
              <p className="eyebrow tabular-nums">
                {pad(i + 1)} / {pad(steps.length)}
              </p>
              {s.title && <h3 className="title-caps mt-3 text-4xl md:text-5xl">{s.title}</h3>}
              {s.text && <p className="mt-4 max-w-sm text-lg leading-relaxed text-ink-soft">{s.text}</p>}
              {s.children}
            </div>
          </li>
        ))}
      </ol>
      <div className="hidden md:block">
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center py-8">
          <div className="relative h-full max-h-[760px] w-full overflow-hidden rounded-2xl bg-espresso">
            {steps.map((s, i) => (
              <div
                key={s.key}
                aria-hidden={i !== active}
                className={`absolute inset-0 transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${i === active ? "" : "scale-[1.04] opacity-0"}`}
              >
                <VisualSlot visual={s.visual} source={s.source} src={s.src} alt={s.alt} />
              </div>
            ))}
            <div className="absolute right-4 bottom-4 flex gap-1.5" aria-hidden>
              {steps.map((s, i) => (
                <span key={s.key} className={`h-1.5 rounded-full bg-sand transition-all duration-300 ${i === active ? "w-6" : "w-1.5 opacity-40"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
