import { Suspense } from "react";
import { Link, Outlet } from "react-router";
import { NavBar } from "./NavBar.jsx";
import { PageLoader } from "../ui/Loader.jsx";
import { Toasts } from "../ui/Toasts.jsx";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";
import { useSwUpdate } from "../../hooks/useSwUpdate.js";

function UpdateBanner() {
  const { updateAvailable, applyUpdate } = useSwUpdate();
  if (!updateAvailable) return null;
  return (
    <div className="banner banner--update" role="status">
      <span>A new version of CollabHub is ready.</span>
      <button type="button" className="btn btn--sm btn--light" onClick={applyUpdate}>
        Update
      </button>
    </div>
  );
}

function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div className="banner banner--offline" role="status">
      You are offline. Pages and lists you opened before are still available; changes need the
      internet.
    </div>
  );
}

// shared layout of every page: header, banners, page content, footer, toasts
export default function RootLayout() {
  return (
    <div className="app">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <NavBar />
      <UpdateBanner />
      <OfflineBanner />
      <main id="main" className="main container">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="footer">
        <div className="container footer__inner">
          <span>© {new Date().getFullYear()} CollabHub · KBTU React end-term</span>
          <nav aria-label="Footer">
            <Link to="/about">About</Link>
            <Link to="/campaigns">Campaigns</Link>
            <Link to="/saved">Saved</Link>
          </nav>
        </div>
      </footer>
      <Toasts />
    </div>
  );
}
