import type { ReactNode } from "react";

interface DashboardPageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  action?: ReactNode;
}

const DashboardPageHeader = ({
  title,
  description,
  badge,
  action,
}: DashboardPageHeaderProps) => {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            {title}
          </h1>
          {badge && (
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
              {badge}
            </span>
          )}
        </div>

        <p className="mt-1.5 text-sm text-gray-400">{description}</p>
      </div>

      {action && <div>{action}</div>}
    </section>
  );
};

export default DashboardPageHeader;