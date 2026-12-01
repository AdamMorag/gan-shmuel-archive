import { useEffect, useState } from 'react';

function parse() {
  const h = window.location.hash.replace(/^#/, '') || '/';
  const [path, qs] = h.split('?');
  return { path: path || '/', q: new URLSearchParams(qs || ''), parts: (path || '/').split('/').filter(Boolean) };
}
export function useRoute() {
  const [r, setR] = useState(parse);
  useEffect(() => {
    const f = () => setR(parse());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return r;
}
export const go = (to) => { window.location.hash = to; };
export const goBack = (fallback = '/') => { if (window.history.length > 1) window.history.back(); else go(fallback); };
