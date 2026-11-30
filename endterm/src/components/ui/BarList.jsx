import { Link } from "react-router";

// horizontal bars for a breakdown; every row can link to the filtered records
export function BarList({ rows, valueLabel = (value) => value, emptyText = "No data yet" }) {
  if (!rows.length) return <p className="muted">{emptyText}</p>;
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <ul className="bars">
      {rows.map((row) => {
        const content = (
          <>
            <span className="bars__label">{row.label}</span>
            <span className="bars__track" aria-hidden="true">
              <span
                className={`bars__fill${row.tone ? ` bars__fill--${row.tone}` : ""}`}
                style={{ width: `${Math.max((row.value / max) * 100, 3)}%` }}
              />
            </span>
            <span className="bars__value">{valueLabel(row.value)}</span>
          </>
        );
        return (
          <li key={row.key}>
            {row.to ? (
              <Link to={row.to} className="bars__row bars__row--link" title={`Open ${row.label}`}>
                {content}
              </Link>
            ) : (
              <div className="bars__row">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
