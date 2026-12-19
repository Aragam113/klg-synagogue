import { useEffect, useState } from 'react';

const TONES = ['cream', 'canvas', 'deep', 'deeper', 'ink'] as const;
type Tone = (typeof TONES)[number];

/** Sample the section directly below the sticky header, including pinned sections. */
export const useHeaderTone = (pathname: string) => {
  const [tone, setTone] = useState<Tone>('cream');
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.hdr');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!header) return;
      header.dataset.scrolled = String(window.scrollY > 24);
      const bar = document.querySelector<HTMLElement>('.tw-bar-host');
      const barBottom = bar?.getBoundingClientRect().bottom ?? 0;
      const y = Math.min(
        innerHeight - 1,
        Math.max(header.getBoundingClientRect().bottom, barBottom) + 2
      );
      const elements = document.elementsFromPoint(innerWidth / 2, y);
      for (const element of elements) {
        if (header.contains(element)) continue;
        let parent: Element | null = element;
        while (parent && parent !== document.body) {
          const found = TONES.find((value) => parent!.classList.contains('tone-' + value));
          if (found) {
            setTone(found);
            if (bar) {
              for (const value of TONES) bar.classList.toggle('tone-' + value, value === found);
            }
            return;
          }
          parent = parent.parentElement;
        }
      }
      setTone('cream');
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new MutationObserver(schedule);
    // Route content and async sections can arrive without a scroll event.
    const main = document.querySelector('.shell__main');
    if (main) observer.observe(main, { childList: true, subtree: true });
    const resize = new ResizeObserver(schedule);
    if (main) resize.observe(main);
    resize.observe(header!);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);
  return tone;
};
