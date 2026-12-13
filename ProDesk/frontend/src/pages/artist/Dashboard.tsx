import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Heart,
  MessageCircle,
  FileMusic,
  Activity,
  Music2,
  Sparkles,
  ArrowLeft,
} from "lucide-react";

import { getErrorMessage } from "../../utils/error";
import {
  getArtistDashboard,
  type ArtistDashboardData,
} from "../../services/artist-dashboard.service";

import DashboardState from "../../components/dashboard/DashboardState";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState<ArtistDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getArtistDashboard();
        setDashboard(data);
      } catch (error: unknown) {
        setError(getErrorMessage(error, "خطا در دریافت اطلاعات داشبورد."));
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = [
    {
      title: "خریدهای من",
      value: dashboard?.purchases_count ?? 0,
      description: "تعداد بیت‌های خریداری‌شده",
      icon: ShoppingBag,
      color: "text-indigo-400",
      background: "bg-indigo-500/10 border-indigo-500/20",
    },
    {
      title: "علاقه‌مندی‌ها",
      value: dashboard?.favorites_count ?? 0,
      description: "بیت‌های ذخیره‌شده",
      icon: Heart,
      color: "text-pink-400",
      background: "bg-pink-500/10 border-pink-500/20",
    },
    {
      title: "نظرات من",
      value: dashboard?.reviews_count ?? 0,
      description: "نظرات ثبت‌شده",
      icon: MessageCircle,
      color: "text-cyan-400",
      background: "bg-cyan-500/10 border-cyan-500/20",
    },
    {
      title: "سفارش‌های اختصاصی",
      value: dashboard?.custom_orders_count ?? 0,
      description: "سفارش‌های ثبت‌شده",
      icon: FileMusic,
      color: "text-amber-400",
      background: "bg-amber-500/10 border-amber-500/20",
    },
  ];

  if (isLoading || error) {
    return <DashboardState isLoading={isLoading} error={error} />;
  }

  return (
    <div dir="rtl" className="space-y-8">
      {/* Page Header */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-2xl shadow-black/25 sm:p-8">
        <div className="pointer-events-none absolute -left-20 -top-20 h-60 w-60 rounded-full bg-indigo-600/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-10 h-52 w-52 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles size={14} />
              فضای هنری شما
            </div>

            <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent sm:text-3xl">
              داشبورد هنرمند
            </h1>

            <p className="mt-2.5 max-w-xl text-sm leading-7 text-gray-400">
              اینجا می‌تونی وضعیت خریدها، علاقه‌مندی‌ها و فعالیت‌های موسیقی
              خودت رو مدیریت و بررسی کنی.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/artist/beats"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
            >
              <Music2 size={18} />
              جست‌وجوی بیت
              <ArrowLeft size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-base font-bold text-white">آمار حساب کاربری</h2>
          <p className="mt-1 text-xs text-gray-500">
            خلاصه‌ای از فعالیت‌های شما در ProDesk
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="group rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/30"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-400">
                      {stat.title}
                    </p>

                    <p className="mt-3.5 text-3xl font-extrabold text-white">
                      {Number(stat.value).toLocaleString("fa-IR")}
                    </p>
                  </div>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${stat.background} ${stat.color}`}
                  >
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-gray-500">{stat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activities */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
        <div className="flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
            <Activity size={20} />
          </div>

          <div>
            <h2 className="text-base font-bold text-white">فعالیت‌های اخیر</h2>
            <p className="text-xs text-gray-500">
              آخرین فعالیت‌های حساب کاربری شما
            </p>
          </div>
        </div>

        <div className="mt-6 flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0b0d14]/60 px-4 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#121520] text-gray-500">
            <Activity size={22} />
          </div>

          <h3 className="text-sm font-bold text-gray-300">
            هنوز فعالیتی ثبت نشده
          </h3>

          <p className="mt-1.5 max-w-sm text-xs leading-6 text-gray-500">
            بعد از شروع فعالیت در ProDesk، خلاصه فعالیت‌های اخیرت در این بخش
            نمایش داده می‌شه.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;