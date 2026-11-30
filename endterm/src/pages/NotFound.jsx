import { Link } from "react-router";
import { usePageTitle } from "../hooks/usePageTitle.js";

export default function NotFound() {
  usePageTitle("Page not found");
  return (
    <div className="page">
      <div className="state">
        <div className="state__icon state__icon--big" aria-hidden="true">
          404
        </div>
        <h1 className="state__title">This page does not exist</h1>
        <p className="state__text">The link may be broken or the page was moved.</p>
        <div className="state__actions">
          <Link to="/" className="btn btn--primary">
            Go home
          </Link>
          <Link to="/campaigns" className="btn btn--ghost">
            Browse campaigns
          </Link>
        </div>
      </div>
    </div>
  );
}
