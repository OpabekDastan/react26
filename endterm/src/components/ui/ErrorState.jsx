import { Link } from "react-router";

// one component for every failed request: offline, not found, forbidden, other
export function ErrorState({ error, onRetry, title }) {
  if (!error) return null;
  const offline = error.offline;
  const notFound = error.status === 404;
  const forbidden = error.status === 403;

  let heading = title || "Something went wrong";
  if (offline) heading = "You are offline";
  else if (notFound) heading = "Not found";
  else if (forbidden) heading = "No access";

  return (
    <div className={`state state--error${offline ? " state--offline" : ""}`} role="alert">
      <div className="state__icon" aria-hidden="true">
        {offline ? "offline" : notFound ? "404 · not found" : forbidden ? "403 · no access" : "error"}
      </div>
      <h2 className="state__title">{heading}</h2>
      <p className="state__text">
        {offline
          ? "This data was not saved on the device yet. Connect to the internet and try again."
          : error.message}
      </p>
      <div className="state__actions">
        {onRetry && !notFound && (
          <button type="button" className="btn btn--primary" onClick={onRetry}>
            Try again
          </button>
        )}
        {(notFound || forbidden) && (
          <Link to="/campaigns" className="btn btn--ghost">
            Browse campaigns
          </Link>
        )}
      </div>
    </div>
  );
}

// small error line inside forms
export function InlineError({ message }) {
  if (!message) return null;
  return (
    <p className="alert alert--error" role="alert">
      {message}
    </p>
  );
}
