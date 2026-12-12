import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Ticket,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const navigationLinks = [
    {
      name: "Explore Events",
      path: "/events",
      icon: CalendarDays,
    },
    ...(isAdmin
      ? [
          {
            name: "Admin Dashboard",
            path: "/admin",
            icon: LayoutDashboard,
          },
        ]
      : [
          {
            name: "My Bookings",
            path: "/my-bookings",
            icon: Ticket,
          },
        ]),
  ];

  const handleLogout = () => {
    logout();
    setMenuOpen(false);

    toast.success("Logged out successfully");

    navigate("/login", { replace: true });
  };

  const getLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2.5 rounded-lg
    text-sm font-medium transition-colors ${
      isActive
        ? "bg-violet-500/10 text-violet-400"
        : "text-zinc-400 hover:text-white hover:bg-white/5"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090f]/90 backdrop-blur-xl">

      <nav
        aria-label="Main navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex h-18 items-center justify-between">

          {/* Brand */}

          <Link
            to={isAdmin ? "/admin" : "/events"}
            className="flex items-center gap-2.5"
          >
            <div className="rounded-xl bg-violet-600 p-2">
              <Ticket size={23} className="text-white" />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              eventify.
            </span>
          </Link>

          {/* Desktop Navigation */}

          <div className="hidden md:flex items-center gap-2">

            {navigationLinks.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                className={getLinkClass}
              >
                <Icon size={17} />
                {name}
              </NavLink>
            ))}

          </div>

          {/* Account and Logout */}

          <div className="hidden md:flex items-center gap-4">

            <div className="flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-2">

              {isAdmin ? (
                <ShieldCheck
                  size={17}
                  className="text-violet-400"
                />
              ) : (
                <UserRound
                  size={17}
                  className="text-violet-400"
                />
              )}

              <span className="text-xs font-medium text-violet-400">
                {isAdmin ? "Admin" : "Attendee"}
              </span>

            </div>

            <div className="h-7 w-px bg-white/10" />

            <button
              onClick={handleLogout}
              aria-label="Logout"
              className="flex items-center gap-2 text-sm text-zinc-400 hover:text-red-400 transition"
            >
              <LogOut size={19} />
              Logout
            </button>

          </div>

          {/* Mobile Menu Toggle */}

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? "mobile-navigation" : undefined}
            onClick={() => setMenuOpen((previous) => !previous)}
            className="md:hidden p-2 rounded-lg text-zinc-400 hover:bg-white/5 hover:text-white"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>

        </div>

        {/* Mobile Navigation */}

        {menuOpen && (
          <div
            id="mobile-navigation"
            data-testid="mobile-menu"
            className="md:hidden border-t border-white/10 py-4 space-y-2"
          >
            {navigationLinks.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                className={getLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={18} />
                {name}
              </NavLink>
            ))}

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-3 rounded-lg text-sm text-red-400 hover:bg-red-500/10"
            >
              <LogOut size={18} />
              Logout
            </button>

          </div>
        )}

      </nav>
    </header>
  );
}