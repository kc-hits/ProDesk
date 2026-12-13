import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Music2, FileMusic, Sparkles } from "lucide-react";
import { getErrorMessage } from "../../utils/error";
import {
  getProducerDashboard,
  type ProducerDashboardData,
} from "../../services/producer-dashboard.service";

import DashboardPageHeader from "../../components/dashboard/DashboardPageHeader";
import StatsGrid from "../../components/dashboard/StatsGrid";
import DashboardState from "../../components/dashboard/DashboardState";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState<ProducerDashboardData | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getProducerDashboard();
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
      title: "کل بیت‌های من",
      value: dashboard?.total_beats ?? 0,
      accent: "indigo" as const,
    },
    {
      title: "بیت‌های منتشرشده",
      value: dashboard?.published_beats ?? 0,
      accent: "cyan" as const,
    },
    {
      title: "تعداد فروش",
      value: dashboard?.total_sales ?? 0,
      accent: "emerald" as const,
    },
    {
      title: "درآمد کل (تومان)",
      value: dashboard
        ? Number(dashboard.total_revenue).toLocaleString("fa-IR")
        : "۰",
      accent: "amber" as const,
    },
    {
      title: "سفارش‌های اختصاصی",
      value: dashboard?.custom_orders_count ?? 0,
      accent: "indigo" as const,
    },
    {
      title: "نظرات دریافتی",
      value: dashboard?.reviews_count ?? 0,
      accent: "cyan" as const,
    },
    {
      title: "میانگین امتیاز",
      value: dashboard
        ? Number(dashboard.average_rating).toLocaleString("fa-IR")
        : "۰",
      accent: "amber" as const,
    },
  ];

  if (isLoading || error) {
    return <DashboardState isLoading={isLoading} error={error} />;
  }

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title="داشبورد تولیدکننده"
        description="عملکرد فروش، بیت‌ها و سفارش‌های اختصاصی خودت رو در استودیو بررسی کن."
        badge="Producer Studio"
        action={
          <Link
            to="/producer/beats/create"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 hover:shadow-indigo-500/35"
          >
            <Plus size={18} />
            انتشار بیت جدید
          </Link>
        }
      />

      <StatsGrid stats={stats} />

      {/* Quick Actions & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between border-b border-white/[0.06] pb-4">
            <h2 className="text-base font-bold text-white">فعالیت‌های اخیر</h2>
            <span className="text-xs text-gray-500">گزارش لحظه‌ای</span>
          </div>

          <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0b0d14]/60 p-6 text-center">
            <Sparkles size={26} className="mb-2 text-indigo-400/70" />
            <p className="text-sm text-gray-400">
              فعالیت جدیدی برای نمایش وجود ندارد.
            </p>
            <p className="mt-1 text-xs text-gray-600">
              با انتشار بیت‌های جدید، آمار فروش و بازخوردها اینجا ثبت می‌شود.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
          <div className="mb-5 border-b border-white/[0.06] pb-4">
            <h2 className="text-base font-bold text-white">دسترسی سریع</h2>
          </div>

          <div className="space-y-3">
            <Link
              to="/producer/beats/create"
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b0d14]/80 p-3.5 text-sm font-medium text-gray-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
                <Plus size={18} />
              </div>
              <span>آپلود و انتشار بیت جدید</span>
            </Link>

            <Link
              to="/producer/beats"
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b0d14]/80 p-3.5 text-sm font-medium text-gray-200 transition hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-white"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
                <Music2 size={18} />
              </div>
              <span>مدیریت آرشیو بیت‌ها</span>
            </Link>

            <Link
              to="/producer/custom-orders"
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b0d14]/80 p-3.5 text-sm font-medium text-gray-200 transition hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-white"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
                <FileMusic size={18} />
              </div>
              <span>بررسی سفارش‌های اختصاصی</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;