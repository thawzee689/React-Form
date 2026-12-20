import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { initials } from "../lib/format";
import { CloseIcon, DashboardIcon, JoinIcon, LogOutIcon, MenuIcon, PlusCircleIcon } from "./icons";

const NAV = [
  { to: "/", label: "Dashboard", icon: DashboardIcon, end: true },
  { to: "/classes/new", label: "Create class", icon: PlusCircleIcon, end: false },
  { to: "/classes/join", label: "Join class", icon: JoinIcon, end: false },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>

      <header className="d-lg-none sticky-top bg-white border-bottom px-3 py-2 d-flex align-items-center gap-2">
        <button type="button" className="btn btn-light p-1 lh-1" aria-label="Open menu" onClick={() => setOpen(true)}>
          <MenuIcon />
        </button>
        <span className="fw-semibold">Classroom</span>
      </header>

      {open && <div className="app-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside className={`app-sidebar${open ? " open" : ""}`}>
        <div className="d-flex align-items-center justify-content-between px-4 py-4">
          <div className="d-flex align-items-center gap-2">
            <span className="brand-mark">C</span>
            <span className="fs-5 fw-semibold">Classroom</span>
          </div>
          <button type="button" className="btn btn-light p-1 lh-1 d-lg-none" aria-label="Close menu" onClick={() => setOpen(false)}>
            <CloseIcon />
          </button>
        </div>

        <nav className="flex-grow-1 px-3" aria-label="Main">
          <ul className="nav nav-pills flex-column gap-1">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <li className="nav-item" key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `nav-link d-flex align-items-center gap-2${isActive ? " active" : ""}`}
                >
                  <Icon />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-top p-3">
          <div className="d-flex align-items-center gap-3">
            <span className="avatar">{initials(user?.name ?? "")}</span>
            <div className="overflow-hidden">
              <div className="small fw-medium text-truncate">{user?.name}</div>
              <div className="small text-body-secondary text-truncate">{user?.email}</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-light w-100 text-start d-flex align-items-center gap-2 mt-3"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            <LogOutIcon />
            Log out
          </button>
        </div>
      </aside>

      <div className="app-content">
        <main className="container-xl py-4 px-3 px-lg-4">
          <Outlet />
        </main>
      </div>
    </>
  );
}
