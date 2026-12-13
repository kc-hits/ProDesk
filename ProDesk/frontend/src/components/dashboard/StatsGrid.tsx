interface StatItem {
  title: string;
  value: string | number;
  accent?: "indigo" | "cyan" | "emerald" | "amber";
}

interface StatsGridProps {
  stats: StatItem[];
}

const accentStyles = {
  indigo: "from-indigo-400 to-blue-400",
  cyan: "from-cyan-400 to-teal-300",
  emerald: "from-emerald-400 to-green-300",
  amber: "from-amber-400 to-orange-300",
};

const StatsGrid = ({ stats }: StatsGridProps) => {
  return (
    <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item, index) => {
        const defaultAccents: Array<NonNullable<StatItem["accent"]>> = [
          "indigo",
          "cyan",
          "emerald",
          "amber",
        ];
        const accent =
          item.accent ?? defaultAccents[index % defaultAccents.length];

        return (
          <div
            key={item.title}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 transition-all duration-200 hover:border-indigo-500/30"
          >
            <div className="pointer-events-none absolute -left-6 -top-6 h-20 w-20 rounded-full bg-indigo-500/[0.06] blur-xl transition-opacity group-hover:opacity-100" />

            <p className="text-xs font-medium text-gray-400">{item.title}</p>

            <h2
              className={`mt-3 break-words bg-gradient-to-l ${accentStyles[accent]} bg-clip-text text-3xl font-extrabold text-transparent`}
            >
              {item.value}
            </h2>
          </div>
        );
      })}
    </section>
  );
};

export default StatsGrid;