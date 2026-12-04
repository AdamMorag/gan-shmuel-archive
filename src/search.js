export const DEC_WORDS = { עשרים: 20, שלושים: 30, ארבעים: 40, חמישים: 50, שישים: 60, שבעים: 70, שמונים: 80 };

// "פרדס בשנות החמישים" -> { text: "פרדס", dec: 1950 }
export function parseQuery(raw) {
  let q = raw || '', dec = 0;
  const m = q.match(/ב?שנות\s*ה?[־-]?(\d0|עשרים|שלושים|ארבעים|חמישים|שישים|שבעים|שמונים)/);
  if (m) { dec = 1900 + (DEC_WORDS[m[1]] || +m[1]); q = q.replace(m[0], ' '); }
  return { text: q.trim().replace(/\s+/g, ' '), dec };
}
export function hay(item, colName, hidden = []) {
  const vals = Object.entries(item.f).filter(([k]) => !hidden.includes(k)).map(([, v]) => v);
  return [item.t, item.ocr, item.labs.join(' '), colName, vals.join(' ')].join(' ').toLowerCase();
}
// Field keys marked internal (not shown to the public) for a collection.
export const hiddenKeys = (col) => (col ? col.fields.filter((f) => f.pr).map((f) => f.k) : []);
export const words = (q) => (q || '').toLowerCase().split(/\s+/).filter(Boolean);
export const decadeOf = (y) => Math.floor(y / 10) * 10;
