import { Outlet } from "react-router-dom";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import DashboardHeader from "../../components/dashboard/DashboardHeader";

interface DashboardLayoutProps {
  role: "artist" | "producer" | "admin";
}

const DashboardLayout = ({ role }: DashboardLayoutProps) => {
  return (
    <div dir="rtl" className="relative min-h-screen bg-[#080a0f] text-white">
      {/* Ambient Studio Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 right-72 h-72 w-72 rounded-full bg-indigo-600/[0.07] blur-3xl" />
        <div className="absolute top-1/3 left-10 h-72 w-72 rounded-full bg-cyan-500/[0.05] blur-3xl" />
      </div>

      <DashboardSidebar role={role} />

      <div className="relative min-h-screen lg:mr-64">
        <DashboardHeader role={role} />

        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;