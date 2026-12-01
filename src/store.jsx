import { createContext, useContext, useRef, useState } from 'react';
import { COLLECTIONS, ITEMS, fv } from './data';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

// Why an item needs a person's attention. Drives the "דורשים בדיקה" filter.
export const flagsOf = (i) => {
  const r = [];
  if (i.st === 'draft') r.push('טיוטה – לא פורסם');
  if (i.flag) r.push(i.flag);
  if (!i.labs.length) r.push('אין תוויות');
  if (i.id === 9) r.push('דומה ב־94% לפריט קיים');
  return r;
};
// The value of a column for sorting, filtering and display.
export const cv = (d, k) => (k === 't' ? d.t : k === 'y' ? d.y : k === 'st' ? (d.st === 'pub' ? 'מוצג' : 'טיוטה') : fv(d, k));

export function StoreProvider({ children }) {
  const [collections, setCollections] = useState(COLLECTIONS);
  const [items, setItems] = useState(ITEMS);
  const [admin, setAdmin] = useState(false);
  const [backupDays, setBackupDays] = useState(12);
  const nextId = useRef(100);
  const api = {
    collections, items, admin, setAdmin, backupDays, setBackupDays,
    updateItem: (id, patch) => setItems((l) => l.map((i) => (i.id === id ? { ...i, ...patch, f: patch.f ? { ...i.f, ...patch.f } : i.f } : i))),
    updateMany: (ids, fn) => setItems((l) => l.map((i) => (ids.includes(i.id) ? fn(i) : i))),
    addItems: (list) => setItems((l) => [...l, ...list.map((x) => ({ ...x, id: ++nextId.current }))]),
    updateCollection: (id, patch) => setCollections((l) => l.map((c) => (c.id === id ? { ...c, ...patch } : c))),
    addCollection: (c) => { const id = collections.length + 1; setCollections((l) => [...l, { ...c, id }]); return id; },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
