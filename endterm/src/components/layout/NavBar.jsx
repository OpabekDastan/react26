import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";
import { useSavedCampaigns } from "../../hooks/useSavedCampaigns.js";
import { useFetch } from "../../hooks/useFetch.js";
import { useTheme } from "../../hooks/useTheme.js";
import { fetchIncomingCount } from "../../services/collaborationsService.js";

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="CollabHub home">
      <span className="logo__mark" aria-hidden="true" />
      <span>CollabHub</span>
    </Link>
  );
}

const THEME_LABEL = { system: "System theme", light: "Light theme", dark: "Dark theme" };
const NEXT_THEME = { system: "light", light: "dark", dark: "system" };

function ThemeIcon({ theme }) {
  const common = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (theme === "light") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  }
  if (theme === "dark") {
    return (
      <svg {...common}>
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </svg>
  );
}

function ThemeToggle() {
  const { theme, cycle } = useTheme();
  return (
    <button
      type="button"
      className="btn btn--ghost btn--sm theme-toggle"
      onClick={cycle}
      title={`${THEME_LABEL[theme]} · click for ${THEME_LABEL[NEXT_THEME[theme]].toLowerCase()}`}
      aria-label={`${THEME_LABEL[theme]}. Switch to ${THEME_LABEL[NEXT_THEME[theme]].toLowerCase()}`}
    >
      <ThemeIcon theme={theme} />
      <span className="theme-toggle__label">{THEME_LABEL[theme]}</span>
    </button>
  );
}

export function NavBar() {
  const { user, isAuthenticated, isBusiness, logout } = useAuth();
  const online = useOnlineStatus();
  const { count: savedCount } = useSavedCampaigns();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // a business sees how many applications wait for an answer (Redis counter on the server)
  const incoming = useFetch(isBusiness && online ? "incoming-count" : null, fetchIncomingCount, {
    ttl: 60 * 1000,
  });

  useEffect(() => setOpen(false), [location.pathname]); // close the mobile menu after navigation

  const linkClass = ({ isActive }) => `nav__link${isActive ? " nav__link--active" : ""}`;

  return (
    <header className="topbar">
      <div className="topbar__inner container">
        <Logo />
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav id="main-nav" className={`nav${open ? " nav--open" : ""}`} aria-label="Main">
          <NavLink to="/campaigns" className={linkClass}>
            Campaigns
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/applications" className={linkClass}>
                Applications
                {isBusiness && incoming.data?.count > 0 && (
                  <span className="pill" aria-label={`${incoming.data.count} waiting`}>
                    {incoming.data.count}
                  </span>
                )}
              </NavLink>
              <NavLink to="/contracts" className={linkClass}>
                Contracts
              </NavLink>
              {isBusiness && (
                <NavLink to="/my-campaigns" className={linkClass}>
                  My campaigns
                </NavLink>
              )}
            </>
          )}
          <NavLink to="/saved" className={linkClass}>
            Saved{savedCount > 0 && <span className="pill pill--soft">{savedCount}</span>}
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>

          <div className="nav__end">
            <ThemeToggle />
            <span
              className={`net ${online ? "net--on" : "net--off"}`}
              role="status"
              title={online ? "Online" : "Offline: saved data is shown"}
            >
              <span className="net__dot" aria-hidden="true" />
              {online ? "Online" : "Offline"}
            </span>
            {isAuthenticated ? (
              <>
                <NavLink to="/profile" className="user-chip">
                  <span className="avatar" aria-hidden="true">
                    {user.full_name?.[0]?.toUpperCase() || "U"}
                  </span>
                  <span className="user-chip__text">
                    <b>{user.full_name}</b>
                    <small>{user.role === "business" ? "Business" : "Blogger"}</small>
                  </span>
                </NavLink>
                <button type="button" className="btn btn--ghost btn--sm" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="btn btn--ghost btn--sm">
                  Log in
                </NavLink>
                <NavLink to="/signup" className="btn btn--primary btn--sm">
                  Sign up
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
