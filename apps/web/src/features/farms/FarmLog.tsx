import { useEffect, useState } from 'react';

/** Terminal-style log. Lines come from real values passed in; nothing is invented here. */
export function FarmLog({ title, lines }: { title: string; lines: string[] }) {
  const full = lines.join('\n');
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(full.length); return; }
    setN(0);
    const id = setInterval(() => setN((v) => (v >= full.length ? (clearInterval(id), v) : v + 1)), 16);
    return () => clearInterval(id);
  }, [full]);
  return (
    <div className="db-term" role="img" aria-label={lines.join('. ')}>
      <div className="db-term-bar"><i /><i /><i /><span>{title}</span></div>
      <pre aria-hidden="true">{full.slice(0, n)}<span className="db-caret" /></pre>
    </div>
  );
}