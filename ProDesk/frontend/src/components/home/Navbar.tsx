import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Headphones,
  Menu,
  X,
  UserRound,
  LogIn,
  AudioLines,
  LayoutDashboard,
  Music2,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useAuth();

  const isLoggedIn = Boolean(user);

  const dashboardPath =
    user?.role === "producer"
      ? "/producer/dashboard"
      : user?.role === "admin"
        ? "/admin/dashboard"
        : "/artist/dashboard";

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#080a0f]/90 backdrop-blur-2xl"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[76px] sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setIsMenuOpen(false)}
          className="group flex items-center gap-2.5 sm:gap-3"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-600/25 transition duration-300 group-hover:scale-105 sm:h-11 sm:w-11">
            <Headphones size={19} className="sm:h-[22px] sm:w-[22px]" />
            <span className="absolute -bottom-0.5 -left-0.5 h-2 w-2 rounded-full border-2 border-[#080a0f] bg-cyan-400 sm:-bottom-1 sm:-left-1 sm:h-2.5 sm:w-2.5" />
          </div>

          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight text-white sm:text-2xl">
              Pro
              <span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                Desk
              </span>
            </span>

            <span className="hidden text-[9px] font-medium tracking-[2px] text-gray-500 sm:block">
              MUSIC MARKETPLACE
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-2 md:flex">
          <NavLink
            to="/beats"
            className={({ isActive }) =>
              `rounded-xl px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-500/15 text-indigo-300"
                  : "text-gray-400 hover:bg-white/[0.04] hover:text-white"
              }`
            }
          >
            مارکت‌پلیس بیت‌ها
          </NavLink>
          <NavLink
            to="/producers"
            className={({ isActive }) =>
              `rounded-xl px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-500/15 text-indigo-300"
                  : "text-gray-400 hover:bg-white/[0.04] hover:text-white"
              }`
            }
          >
            پرودوسرها
          </NavLink>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isLoggedIn && user ? (
            <Link
              to={dashboardPath}
              className="group flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition duration-300 hover:from-indigo-500 hover:to-blue-500"
            >
              <LayoutDashboard size={17} />
              ورود به پنل کاربری
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="group flex items-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-2.5 text-sm font-medium text-gray-300 transition duration-300 hover:border-white/20 hover:bg-white/5 hover:text-white"
              >
                <LogIn
                  size={17}
                  className="transition group-hover:text-indigo-400"
                />
                ورود
              </Link>

              <Link
                to="/register"
                className="group flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition duration-300 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-blue-500"
              >
                <UserRound size={17} />
                ثبت‌نام
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions & Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          {isLoggedIn && user ? (
            <Link
              to={dashboardPath}
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/20"
            >
              <LayoutDashboard size={15} />
              <span>پنل کاربری</span>
            </Link>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsMenuOpen(false)}
              className="rounded-xl border border-white/10 bg-[#121520] px-3 py-2 text-xs font-medium text-gray-200 transition hover:border-indigo-500/40"
            >
              ورود
            </Link>
          )}

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#121520] text-gray-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10"
            aria-label={isMenuOpen ? "بستن منو" : "باز کردن منو"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <div
        className={`grid transition-all duration-300 md:hidden ${
          isMenuOpen
            ? "grid-rows-[1fr] border-t border-white/[0.08] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden bg-[#0b0d14]/95 backdrop-blur-2xl">
          <div className="space-y-4 px-4 py-5">
            <div className="grid grid-cols-1 gap-2">
              <NavLink
                to="/beats"
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "border border-indigo-500/30 bg-indigo-500/15 text-indigo-300"
                      : "bg-white/[0.02] text-gray-300 hover:bg-white/[0.05] hover:text-white"
                  }`
                }
              >
                <Music2 size={18} className="text-indigo-400" />
                مارکت‌پلیس بیت‌ها
              </NavLink>

              <NavLink
                to="/producers"
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "border border-indigo-500/30 bg-indigo-500/15 text-indigo-300"
                      : "bg-white/[0.02] text-gray-300 hover:bg-white/[0.05] hover:text-white"
                  }`
                }
              >
                <Users size={18} className="text-cyan-400" />
                پرودوسرها
              </NavLink>
            </div>

            {isLoggedIn && user ? (
              <Link
                to={dashboardPath}
                onClick={() => setIsMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25"
              >
                <LayoutDashboard size={18} />
                ورود به پنل کاربری
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#121520] py-3 text-sm font-medium text-gray-200 transition hover:border-white/20"
                >
                  <LogIn size={17} />
                  ورود
                </Link>

                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20"
                >
                  <UserRound size={17} />
                  ثبت‌نام
                </Link>
              </div>
            )}

            <div className="flex items-center justify-center gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-gray-500">
              <AudioLines size={14} className="text-indigo-400" />
              <span>Made for Music Creators</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;