import { Link } from "react-router-dom";
import {
  AudioLines,
  Guitar,
  Mic2,
  Radio,
  Disc3,
  Music2,
  MoveUpLeft,
} from "lucide-react";

const genres = [
  {
    name: "Hip Hop",
    description: "ریتم‌های خاص و خیابانی",
    number: "01",
    icon: Mic2,
    color: "from-indigo-500/20 via-blue-500/10 to-[#0f111a]",
    glow: "bg-indigo-400/25",
    accent: "text-indigo-300",
  },
  {
    name: "Trap",
    description: "بیت‌های مدرن و پرانرژی",
    number: "02",
    icon: AudioLines,
    color: "from-purple-500/20 via-indigo-500/10 to-[#0f111a]",
    glow: "bg-purple-400/25",
    accent: "text-purple-300",
  },
  {
    name: "R&B",
    description: "ملودی‌های احساسی",
    number: "03",
    icon: Radio,
    color: "from-cyan-500/20 via-blue-500/10 to-[#0f111a]",
    glow: "bg-cyan-400/25",
    accent: "text-cyan-300",
  },
  {
    name: "Drill",
    description: "ریتم‌های قدرتمند",
    number: "04",
    icon: Disc3,
    color: "from-blue-500/20 via-indigo-500/10 to-[#0f111a]",
    glow: "bg-blue-400/25",
    accent: "text-blue-300",
  },
  {
    name: "Pop",
    description: "ملودی‌های پرطرفدار",
    number: "05",
    icon: Music2,
    color: "from-emerald-500/20 via-teal-500/10 to-[#0f111a]",
    glow: "bg-emerald-400/25",
    accent: "text-emerald-300",
  },
  {
    name: "Rock",
    description: "صدای متفاوت گیتار",
    number: "06",
    icon: Guitar,
    color: "from-pink-500/20 via-purple-500/10 to-[#0f111a]",
    glow: "bg-pink-400/25",
    accent: "text-pink-300",
  },
];

const GenresSection = () => {
  return (
    <section
      dir="rtl"
      className="relative overflow-hidden bg-[#080a0f] px-4 py-14 sm:px-8 sm:py-24 lg:px-12 lg:py-32"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -right-40 top-20 h-72 w-72 rounded-full bg-indigo-500/[0.06] blur-[110px] sm:h-96 sm:w-96 sm:blur-[130px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-72 w-72 rounded-full bg-cyan-500/[0.05] blur-[110px] sm:h-96 sm:w-96 sm:blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300 sm:mb-4">
              <AudioLines size={15} />
              دنیای بی‌پایان موسیقی
            </div>

            <h2 className="text-2xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
              صدای خودت رو{" "}
              <span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                انتخاب کن
              </span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400 sm:mt-5 sm:text-base sm:leading-8">
              از هیپ‌هاپ و ترپ تا آر‌اند‌بی و راک؛ سبک موردعلاقه‌ات رو پیدا کن و
              مسیر موسیقی خودت رو بساز.
            </p>
          </div>
        </div>

        {/* Genres Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {genres.map((genre) => {
            const Icon = genre.icon;

            return (
              <Link
                key={genre.name}
                to="/beats"
                className={`group relative flex min-h-40 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${genre.color} p-4 shadow-xl shadow-black/20 transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-500/40 sm:min-h-52 sm:p-6`}
              >
                {/* Glow */}
                <div
                  className={`pointer-events-none absolute -left-12 -top-12 h-32 w-32 rounded-full ${genre.glow} opacity-0 blur-[55px] transition duration-500 group-hover:opacity-100 sm:h-40 sm:w-40 sm:blur-[65px]`}
                />

                {/* Number */}
                <div className="relative flex items-start justify-between">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-white/35 sm:text-xs">
                    / {genre.number}
                  </span>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0b0d14]/60 backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-white/20 sm:h-14 sm:w-14 sm:rounded-2xl">
                    <Icon
                      size={21}
                      className={`sm:h-[27px] sm:w-[27px] ${genre.accent}`}
                      strokeWidth={1.7}
                    />
                  </div>
                </div>

                {/* Content */}
                <div className="relative mt-5 flex items-end justify-between gap-2 sm:mt-8">
                  <div className="min-w-0">
                    <h3 className="text-lg font-black tracking-wide text-white transition group-hover:translate-x-[-3px] sm:text-2xl">
                      {genre.name}
                    </h3>

                    <p className="mt-1 line-clamp-1 text-xs text-gray-400 sm:mt-2 sm:text-sm">
                      {genre.description}
                    </p>
                  </div>

                  <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0b0d14]/60 text-gray-400 transition group-hover:border-indigo-500/40 group-hover:bg-indigo-500/20 group-hover:text-white sm:flex">
                    <MoveUpLeft size={17} />
                  </div>
                </div>

                {/* Bottom Line */}
                <div className="absolute bottom-0 right-4 left-4 h-px bg-gradient-to-l from-transparent via-white/10 to-transparent transition group-hover:via-indigo-400/50 sm:right-6 sm:left-6" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GenresSection;