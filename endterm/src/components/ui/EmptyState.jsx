export function EmptyState({ title, text, children }) {
  return (
    <div className="state state--empty">
      <div className="state__icon" aria-hidden="true">
        0 results
      </div>
      <h2 className="state__title">{title}</h2>
      {text && <p className="state__text">{text}</p>}
      {children && <div className="state__actions">{children}</div>}
    </div>
  );
}
