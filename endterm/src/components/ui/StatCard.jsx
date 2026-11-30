import { Link } from "react-router";

export function StatCard({ label, value, hint, tone = "default", to, icon }) {
  const content = (
    <>
      <div className="stat__top">
        <span className="stat__label">{label}</span>
        {icon && (
          <span className="stat__icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <strong className="stat__value">{value}</strong>
      {hint && <span className="stat__hint">{hint}</span>}
    </>
  );
  return to ? (
    <Link to={to} className={`stat stat--${tone} stat--link`}>
      {content}
    </Link>
  ) : (
    <div className={`stat stat--${tone}`}>{content}</div>
  );
}
