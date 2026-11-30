export function Spinner({ label = "Loading…", inline = false }) {
  return (
    <div className={inline ? "spinner spinner--inline" : "spinner"} role="status" aria-live="polite">
      <span className="spinner__circle" aria-hidden="true" />
      <span className={inline ? "sr-only" : "spinner__label"}>{label}</span>
    </div>
  );
}

// grey placeholder cards while a list loads
export function CardSkeletons({ count = 6 }) {
  return (
    <div className="grid grid--cards" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card skeleton">
          <div className="skeleton__line skeleton__line--short" />
          <div className="skeleton__line" />
          <div className="skeleton__line" />
          <div className="skeleton__line skeleton__line--short" />
        </div>
      ))}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="page-loader">
      <Spinner label="Loading page…" />
    </div>
  );
}
