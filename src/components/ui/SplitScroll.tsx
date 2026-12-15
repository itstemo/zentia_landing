import { useEffect, useRef, useState } from "react";
import VisualSlot, { type Visual } from "@/components/ui/VisualSlot";

export interface Step extends Visual {
  key: string;
  title?: string;
  text?: string;
  children?: React.ReactNode;
}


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
      <ol ref={list} className="@container min-w-0">
        {steps.map((s) => (
          <li key={s.key} className="flex flex-col justify-center py-8 md:min-h-[85vh] md:py-10">
            <div data-step={s.key} className="mb-6 aspect-[4/3] overflow-hidden rounded-2xl md:hidden">
              <VisualSlot visual={s.visual} source={s.source} media={s.media} />
            </div>
            <div className="reveal">
              {s.title && <h3 className="title-caps text-[min(3rem,9cqw)]">{s.title}</h3>}
              {s.text && <p className="mt-4 max-w-sm text-lg leading-relaxed text-ink-soft">{s.text}</p>}
              {s.children}
            </div>
          </li>
        ))}
      </ol>
      <div className="@container hidden md:block">
        <div className="sticky top-16 flex h-[calc(100svh-4rem)] items-center py-8">
          <div className="relative h-full max-h-[min(760px,110cqw)] w-full overflow-hidden rounded-2xl bg-espresso">
            {steps.map((s, i) => (
              <div
                key={s.key}
                data-step={s.key}
                aria-hidden={i !== active}
                className={`absolute inset-0 transition-[opacity,scale] duration-500 ease-out ${i === active ? "" : "scale-[1.04] opacity-0 motion-reduce:scale-100"}`}
              >
                <VisualSlot visual={s.visual} source={s.source} media={s.media} />
              </div>
            ))}
            <div className="absolute right-4 bottom-4 flex gap-1.5" aria-hidden>
              {steps.map((s, i) => (
                <span key={s.key} className={`h-1.5 rounded-full bg-sand transition-[width,opacity] duration-200 ease-out ${i === active ? "w-6" : "w-1.5 opacity-40"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
