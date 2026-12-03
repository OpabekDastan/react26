import { Link } from "react-router";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { usePageTitle } from "../hooks/usePageTitle.js";

export default function Offline() {
  usePageTitle("Offline");
  const online = useOnlineStatus();
  return (
    <div className="page">
      <div className="state">
        <div className="state__icon state__icon--big" aria-hidden="true">offline</div>
        <h1 className="state__title">{online ? "You are back online" : "No internet connection"}</h1>
        <p className="state__text">Pages you opened before still work from the device cache. New data loads when the connection is back.</p>
        <div className="state__actions">
          <Link to="/saved" className="btn btn--ghost">Saved campaigns</Link>
          <Link to="/campaigns" className="btn btn--primary">Campaigns</Link>
        </div>
      </div>
    </div>
  );
}
