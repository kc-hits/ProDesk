import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  Menu,
  X,
  Search,
  ShoppingBag,
  ShoppingCart,
  Heart,
  FileMusic,
  MessageCircle,
  Music2,
  Star,
  Users,
  AudioLines,
  Flag,
  Sparkles,
  PlusCircle,
} from "lucide-react";

interface DashboardSidebarProps {
  role: "artist" | "producer" | "admin";
}

const menuItems = {
  artist: [
    {
      section: "فضای کاری",
      items: [
        {
          title: "داشبورد",
          path: "/artist/dashboard",
          icon: LayoutDashboard,
        },
        {
          title: "جست‌وجوی بیت‌ها",
          path: "/artist/beats",
          icon: Search,
        },
        {
          title: "سبد خرید",
          path: "/artist/cart",
          icon: ShoppingCart,
        },
      ],
    },
    {
      section: "فعالیت‌های من",
      items: [
        {
          title: "خریدهای من",
          path: "/artist/purchases",
          icon: ShoppingBag,
        },
        {
          title: "علاقه‌مندی‌ها",
          path: "/artist/favorites",
          icon: Heart,
        },
        {
          title: "سفارش‌های اختصاصی",
          path: "/artist/custom-orders",
          icon: FileMusic,
        },
        {
          title: "نظرات من",
          path: "/artist/reviews",
          icon: MessageCircle,
        },
      ],
    },
    {
      section: "حساب کاربری",
      items: [
        {
          title: "پروفایل من",
          path: "/artist/profile",
          icon: UserRound,
        },
      ],
    },
  ],

  producer: [
    {
      section: "استودیو",
      items: [
        {
          title: "داشبورد",
          path: "/producer/dashboard",
          icon: LayoutDashboard,
        },
        {
          title: "بیت‌های من",
          path: "/producer/beats",
          icon: Music2,
        },
        {
          title: "انتشار بیت جدید",
          path: "/producer/beats/create",
          icon: PlusCircle,
        },
        {
          title: "سفارش‌های اختصاصی",
          path: "/producer/custom-orders",
          icon: FileMusic,
        },
        {
          title: "نظرات دریافتی",
          path: "/producer/reviews",
          icon: Star,
        },
      ],
    },
    {
      section: "حساب کاربری",
      items: [
        {
          title: "پروفایل من",
          path: "/producer/profile",
          icon: UserRound,
        },
      ],
    },
  ],

  admin: [
    {
      section: "مدیریت سامانه",
      items: [
        {
          title: "داشبورد",
          path: "/admin/dashboard",
          icon: LayoutDashboard,
        },
        {
          title: "مدیریت کاربران",
          path: "/admin/users",
          icon: Users,
        },
        {
          title: "مدیریت بیت‌ها",
          path: "/admin/beats",
          icon: AudioLines,
        },
        {
          title: "گزارش نظرات",
          path: "/admin/reports",
          icon: Flag,
        },
      ],
    },
    {
      section: "حساب کاربری",
      items: [
        {
          title: "پروفایل من",
          path: "/admin/profile",
          icon: UserRound,
        },
      ],
    },
  ],
};

const DashboardSidebar = ({ role }: DashboardSidebarProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const panelTitle =
    role === "artist"
      ? "پنل هنرمند"
      : role === "producer"
        ? "استودیو پرودوسر"
        : "پنل مدیریت";

  const roleBadge =
    role === "artist"
      ? {
          label: "Artist Workspace",
          color: "border-cyan-500/25 bg-cyan-500/10 text-cyan-300",
        }
      : role === "producer"
        ? {
            label: "Producer Studio",
            color: "border-indigo-500/25 bg-indigo-500/10 text-indigo-300",
          }
        : {
            label: "Admin Control",
            color: "border-amber-500/25 bg-amber-500/10 text-amber-300",
          };

  return (
    <>
      {/* Mobile Menu Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="باز کردن منو"
          className="fixed right-4 top-5 z-[60] flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#121520]/90 text-white shadow-lg backdrop-blur-md transition hover:border-indigo-500/40 hover:bg-indigo-500/10 lg:hidden"
        >
          <Menu size={20} />
        </button>
      )}

      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="بستن منو"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-screen w-72 max-w-[85vw] flex-col border-l border-white/10 bg-gradient-to-b from-[#111420] to-[#0b0d14] transition-transform duration-300 lg:z-40 lg:w-64 lg:max-w-none lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="relative border-b border-white/[0.08] px-6 py-5">
          {isOpen && (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="بستن منو"
              className="absolute left-4 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-400 transition hover:text-white lg:hidden"
            >
              <X size={18} />
            </button>
          )}

          <Link to="/" className="group flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-600/25 transition-transform group-hover:scale-105">
              <Music2 size={22} />
            </div>

            <div>
              <h1 className="text-xl font-black tracking-wider text-white">
                PRO
                <span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                  DESK
                </span>
              </h1>

              <p className="mt-0.5 text-xs text-gray-400">{panelTitle}</p>
            </div>
          </Link>
        </div>

        {/* Role Badge Card */}
        <div className="mx-4 mt-5 rounded-2xl border border-white/[0.08] bg-[#0b0d14]/80 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-gray-500">نقش کاربری</span>
            <Sparkles size={13} className="text-indigo-400" />
          </div>

          <div className="mt-2">
            <span
              className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${roleBadge.color}`}
            >
              {roleBadge.label}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6">
          {menuItems[role].map((group) => (
            <div key={group.section}>
              <p className="mb-2.5 px-3 text-[11px] font-bold tracking-wider text-gray-500">
                {group.section}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={
                        item.path.endsWith("/dashboard") ||
                        item.path === "/producer/beats"
                      }
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "border border-indigo-500/30 bg-gradient-to-l from-indigo-500/20 to-blue-500/10 text-white shadow-md shadow-indigo-500/10"
                            : "border border-transparent text-gray-400 hover:bg-white/[0.04] hover:text-gray-100"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={18}
                            className={
                              isActive
                                ? "text-indigo-400"
                                : "text-gray-500 transition-colors group-hover:text-gray-300"
                            }
                          />
                          <span>{item.title}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/[0.08] p-4">
          <Link
            to={`/${role}/profile`}
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 transition hover:border-indigo-500/30 hover:bg-indigo-500/[0.06]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <UserRound size={18} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                تنظیمات پروفایل
              </p>
              <p className="mt-0.5 truncate text-[11px] text-gray-500">
                مدیریت اطلاعات حساب
              </p>
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;