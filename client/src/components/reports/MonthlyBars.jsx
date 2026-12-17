import { formatMoney, formatMonth } from '../../utils/money.js';

// Spending by month as a vertical bar chart, only HTML + CSS (Flexbox).
// The highest month gets 100% height, the others are drawn relative to it.
// items: [{ month: '2026-11', total }]   (oldest first)
const MAX_MONTHS = 12;

export default function MonthlyBars({ items }) {
  const shown = items.slice(-MAX_MONTHS); // last 12 months for long-running groups
  const max = Math.max(...shown.map((m) => m.total), 1);
  const showYear = new Set(shown.map((m) => m.month.slice(0, 4))).size > 1;

  return (
    <div className="monthly-chart" role="img" aria-label="Spending by month chart">
      {shown.map((m) => (
        <div key={m.month} className="month-col" title={`${formatMonth(m.month, true)}: ${formatMoney(m.total)}`}>
          <span className="month-value">{m.total > 0 ? formatMoney(m.total).replace(',00', '') : ''}</span>
          <div className="month-bar-area">
            <div className="month-bar" style={{ height: `${(m.total / max) * 100}%` }} />
          </div>
          <span className="month-label mc-small">{formatMonth(m.month, showYear)}</span>
        </div>
      ))}
    </div>
  );
}
