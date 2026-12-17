import { formatMoney } from '../../utils/money.js';

// Spending by category as horizontal percentage bars.
// No chart library: the width of each bar is a CSS percentage.
// items: [{ category, total, percent }]
export default function CategoryBars({ items }) {
  return (
    <ul className="category-bars">
      {items.map((item) => (
        <li key={item.category}>
          <div className="category-label">
            <span>{item.category}</span>
            <span className="mc-muted mc-small">
              {formatMoney(item.total)} · {item.percent}%
            </span>
          </div>
          <div className="bar-track">
            <div className={`bar-fill cat-${item.category.toLowerCase()}`} style={{ width: `${item.percent}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
