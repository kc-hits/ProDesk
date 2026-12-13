import { useAuth } from "../../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { LogOut, ShoppingCart, ExternalLink } from "lucide-react";

interface DashboardHeaderProps {
  role: "artist" | "producer" | "admin";
}

const DashboardHeader = ({ role }: DashboardHeaderProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const titles = {
    artist: "پنل هنرمند",
    producer: "استودیو تولیدکننده",
    admin: "پنل مدیریت سامانه",
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/[0.08] bg-[#0d1018]/85 px-6 backdrop-blur-xl">
      <div className="pr-12 lg:pr-0">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-white">{titles[role]}</h2>
          <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-gray-400 sm:inline-block">
            ProDesk
          </span>
        </div>

        <p className="mt-0.5 text-xs text-gray-400">
          خوش آمدی،{" "}
          <span className="font-medium text-gray-200">{user?.fullName}</span>
        </p>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <Link
          to="/"
          className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-[#121520] px-3.5 py-2 text-xs font-medium text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white md:inline-flex"
        >
          <ExternalLink size={14} />
          صفحه اصلی سایت
        </Link>

        {role === "artist" && (
          <Link
            to="/artist/cart"
            className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-300 shadow-sm shadow-indigo-500/10 transition hover:bg-indigo-500/25 hover:text-white"
          >
            <ShoppingCart size={16} />
            <span className="hidden sm:inline">سبد خرید</span>
          </Link>
        )}

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-gray-300 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={15} />
          <span>خروج</span>
        </button>
      </div>
    </header>
  );
};

export default DashboardHeader;