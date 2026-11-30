import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";
import { useSavedCampaigns } from "../../hooks/useSavedCampaigns.js";
import { useFetch } from "../../hooks/useFetch.js";
import { fetchIncomingCount } from "../../services/collaborationsService.js";

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="CollabHub home">
      <img src="/icons/icon-192.png" alt="" width="32" height="32" />
      <span>
        Collab<b>Hub</b>
      </span>
    </Link>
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
