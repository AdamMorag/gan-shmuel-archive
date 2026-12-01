export const DEC_WORDS = { עשרים: 20, שלושים: 30, ארבעים: 40, חמישים: 50, שישים: 60, שבעים: 70, שמונים: 80 };

// "פרדס בשנות החמישים" -> { text: "פרדס", dec: 1950 }
export function parseQuery(raw) {
  let q = raw || '', dec = 0;
  const m = q.match(/ב?שנות\s*ה?[־-]?(\d0|עשרים|שלושים|ארבעים|חמישים|שישים|שבעים|שמונים)/);
  if (m) { dec = 1900 + (DEC_WORDS[m[1]] || +m[1]); q = q.replace(m[0], ' '); }
  return { text: q.trim().replace(/\s+/g, ' '), dec };
}
export function hay(item, colName) {
  return [item.t, item.ocr, item.labs.join(' '), colName, Object.values(item.f).join(' ')].join(' ').toLowerCase();
}
export const words = (q) => (q || '').toLowerCase().split(/\s+/).filter(Boolean);
export const decadeOf = (y) => Math.floor(y / 10) * 10;
