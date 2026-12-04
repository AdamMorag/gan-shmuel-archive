import { Checkbox } from '@mantine/core';
import { Scene } from './ui';
import { cv } from './store';

// Column widths by kind, so numbers stay narrow and long text gets room.
const MIN = { title: 340, year: 96, number: 120, text: 170, tags: 240, status: 130 };
const stop = (e) => e.stopPropagation();

function Value({ row, col }) {
  const v = String(cv(row, col.k));
  if (v === '') return <span className="dt-empty" aria-label="ריק">—</span>;
  if (col.type === 'tags') {
    const parts = v.split(/[,،]/).map((x) => x.trim()).filter(Boolean);
    return <span className="dt-tags">{parts.slice(0, 2).map((x) => <span key={x} className="dt-mini">{x}</span>)}{parts.length > 2 && <span className="dt-more">+{parts.length - 2}</span>}</span>;
  }
  return <span className="dt-text">{v}</span>;
}

// Read-only table. A click on a row opens the item for editing; the checkbox column drives bulk actions.
export function DataTable({ rows, cols, sort, onSort, sel = {}, setSel = () => {}, onOpen, mobile, selectable = true, actionLabel = 'עריכה', hint = 'לחיצה על שורה פותחת אותה לעריכה.' }) {
  const allOn = rows.length > 0 && rows.every((r) => sel[r.id]);
  const someOn = rows.some((r) => sel[r.id]);
  const toggleAll = (on) => setSel(on ? Object.fromEntries(rows.map((r) => [r.id, true])) : {});
  const head = (c) => {
    const active = sort.k === c.k;
    return (
      <button type="button" className="dt-sort" onClick={() => onSort(c.k)}>
        {c.label}<span className={'dt-arrow' + (active ? ' on' : '')} aria-hidden="true">{active ? (sort.dir > 0 ? '↑' : '↓') : '↕'}</span>
      </button>
    );
  };
  return (
    <div className="dt-wrap">
      <div className="dt-scroll">
        <table className="dt">
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c.k} className={c.type === 'title' ? 'c-title' : ''} style={{ minWidth: c.type === 'title' && mobile ? 230 : MIN[c.type] }}
                  aria-sort={sort.k === c.k ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
                  {c.type === 'title' ? (
                    <div className="dt-tcell">
                      {selectable && <Checkbox aria-label="בחירת כל השורות" size="md" checked={allOn} indeterminate={someOn && !allOn} onChange={(e) => toggleAll(e.currentTarget.checked)} />}
                      {!mobile && <span className="dt-thumbgap" />}
                      {head(c)}
                    </div>
                  ) : head(c)}
                </th>))}
              <th className="c-act"><span className="dt-sr">פעולות</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const on = !!sel[r.id];
              return (
                <tr key={r.id} className={on ? 'sel' : ''} onClick={() => onOpen(r)}>
                  {cols.map((c) => c.type === 'title' ? (
                    <td key={c.k} className="c-title">
                      <div className="dt-tcell">
                        {selectable && <span onClick={stop}><Checkbox aria-label={`בחירה: ${r.t}`} size="md" checked={on} onChange={(e) => setSel({ ...sel, [r.id]: e.currentTarget.checked })} /></span>}
                        {!mobile && <Scene item={r} className="scene dt-thumb" style={{ width: 56, aspectRatio: '4/3', borderRadius: 4, flex: 'none' }} />}
                        <span className="dt-title">{r.t}</span>
                      </div>
                    </td>
                  ) : c.type === 'status' ? (
                    <td key={c.k}><span className={'dt-status ' + r.st}><i aria-hidden="true" />{r.st === 'pub' ? 'מוצג' : 'טיוטה'}</span></td>
                  ) : (
                    <td key={c.k} className={c.type === 'year' || c.type === 'number' ? 'num' : ''}><Value row={r} col={c} /></td>))}
                  <td className="c-act" onClick={stop}><button type="button" className="dt-btn" onClick={() => onOpen(r)}>{actionLabel}</button></td>
                </tr>);
            })}
          </tbody>
        </table>
      </div>
      <div className="dt-foot">{rows.length} פריטים בטבלה. {hint}</div>
    </div>
  );
}
