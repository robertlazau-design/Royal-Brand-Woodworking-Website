import { useEffect, useRef, useState } from 'react';

const PARTS = ['door-panel', 'door-top', 'door-bottom', 'door-left', 'door-right'];

// One finished door from the shop, cut into its five parts. It arrives apart and closes up once,
// when it scrolls into view. Tapping it takes it apart again. The photo is flattened from
// photos/web/wide-belt-sander-exit.jpg.
export function DoorParts() {
  const [apart, setApart] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it whole
    setApart(true);
    let timer = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      timer = window.setTimeout(() => setApart(false), 500);
    }, { threshold: 0.55 });
    seen.observe(el);
    return () => { seen.disconnect(); clearTimeout(timer); };
  }, []);

  return (
    <div className="flex flex-col items-center">
      <button
        ref={ref}
        type="button"
        onClick={() => setApart(a => !a)}
        aria-pressed={apart}
        aria-label="A finished cabinet door from the shop. Take it apart or put it together."
        className="block w-[62%] max-w-[23.5rem] cursor-pointer my-16 md:my-20"
      >
        <span className={`door block ${apart ? 'door-apart' : ''}`}>
          {PARTS.map(p => <span key={p} className={`door-part ${p}`} />)}
        </span>
      </button>
      <p aria-hidden="true" className="text-base text-royal-text-muted">{apart ? 'Tap the door to put it together' : 'Tap the door to take it apart'}</p>
    </div>
  );
}
