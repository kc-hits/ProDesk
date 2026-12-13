import { useEffect, useState } from "react";
import { getErrorMessage } from "../../utils/error";
import {
  getAdminDashboard,
  type AdminDashboardData,
} from "../../services/admin-dashboard.service";

import DashboardPageHeader from "../../components/dashboard/DashboardPageHeader";
import StatsGrid from "../../components/dashboard/StatsGrid";
import DashboardState from "../../components/dashboard/DashboardState";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getAdminDashboard();
        setDashboard(data);
      } catch (error: unknown) {
        setError(
          getErrorMessage(error, "خطا در دریافت اطلاعات داشبورد مدیریت."),
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = [
    {
      title: "کل کاربران",
      value: dashboard?.total_users ?? 0,
    },
    {
      title: "هنرمندان",
      value: dashboard?.total_artists ?? 0,
    },
    {
      title: "تهیه‌کنندگان",
      value: dashboard?.total_producers ?? 0,
    },
    {
      title: "کل بیت‌ها",
      value: dashboard?.total_beats ?? 0,
    },
    {
      title: "بیت‌های منتشرشده",
      value: dashboard?.published_beats ?? 0,
    },
    {
      title: "کل سفارش‌ها",
      value: dashboard?.total_orders ?? 0,
    },
    {
      title: "پرداخت‌های موفق",
      value: dashboard?.successful_payments ?? 0,
    },
    {
      title: "سفارش‌های اختصاصی",
      value: dashboard?.total_custom_orders ?? 0,
    },
  ];

  if (isLoading || error) {
    return <DashboardState isLoading={isLoading} error={error} />;
  }

  return (
    <div dir="rtl" className="space-y-8 text-white">
      <DashboardPageHeader
        title="داشبورد مدیریت"
        description="وضعیت کلی پلتفرم ProDesk رو مدیریت و بررسی کن."
      />

      <StatsGrid stats={stats} />

      <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
        <h2 className="text-lg font-bold text-white">گزارش‌های اخیر</h2>

        <div className="mt-6 flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0b0d14]/50">
          <p className="text-sm text-gray-500">
            گزارشی برای نمایش وجود ندارد.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;