import { Link } from "react-router-dom";
import {
  ArrowLeft,
  AudioLines,
  Headphones,
  Mic2,
  Music2,
  Play,
  Sparkles,
  Waves,
} from "lucide-react";

const HeroSection = () => {
  return (
    <section
      dir="rtl"
      className="relative isolate overflow-hidden bg-[#080a0f] px-4 pb-14 pt-10 sm:px-8 sm:py-20 lg:px-12 lg:py-28"
    >
      {/* Background */}
      <div className="pointer-events-none absolute -right-40 top-0 -z-10 h-[350px] w-[350px] rounded-full bg-indigo-600/[0.12] blur-[120px] sm:h-[520px] sm:w-[520px] sm:blur-[140px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 -z-10 h-[300px] w-[300px] rounded-full bg-cyan-500/[0.08] blur-[110px] sm:h-[450px] sm:w-[450px] sm:blur-[130px]" />

      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        {/* Content */}
        <div className="relative z-10 text-center lg:text-right">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300 sm:mb-8 sm:px-4 sm:py-2 sm:text-sm">
            <Sparkles size={15} />
            دنیای حرفه‌ای تولید و همکاری موسیقی
          </div>

          <h1 className="mx-auto max-w-2xl text-3xl font-black leading-[1.45] tracking-tight text-white sm:text-5xl lg:mx-0 lg:text-[62px]">
            موسیقی تو،{" "}
            <span className="bg-gradient-to-l from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
              امضای توئه.
            </span>
            <br />
            حرفه‌ای‌تر بسازش.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:mt-7 sm:text-lg sm:leading-9 lg:mx-0">
            در ProDesk بیت موردنظرت رو پیدا کن، با تهیه‌کننده‌های حرفه‌ای ارتباط
            بگیر و ایده‌های موسیقی خودت رو به واقعیت تبدیل کن.
          </p>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:justify-center sm:gap-4 lg:justify-start">
            <Link
              to="/beats"
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition-all duration-300 hover:-translate-y-1 hover:from-indigo-500 hover:to-blue-500 sm:w-auto sm:px-7 sm:py-4 sm:text-base"
            >
              کشف دنیای بیت‌ها
              <ArrowLeft
                size={18}
                className="transition-transform group-hover:-translate-x-1"
              />
            </Link>

            <Link
              to="/register"
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#121520] px-6 py-3.5 text-sm font-semibold text-gray-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white sm:w-auto sm:px-7 sm:py-4 sm:text-base"
            >
              شروع همکاری
            </Link>
          </div>

          {/* Bottom Info */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-6 text-right sm:mt-14 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-10 sm:gap-y-5 sm:pt-8 lg:justify-start">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400 sm:h-11 sm:w-11">
                <Music2 size={19} />
              </div>
              <div>
                <p className="text-xs font-bold text-white sm:text-base">
                  بیت‌های متنوع
                </p>
                <p className="mt-0.5 text-[11px] text-gray-500 sm:mt-1 sm:text-xs">
                  برای هر سبک و سلیقه
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400 sm:h-11 sm:w-11">
                <Headphones size={19} />
              </div>
              <div>
                <p className="text-xs font-bold text-white sm:text-base">
                  همکاری حرفه‌ای
                </p>
                <p className="mt-0.5 text-[11px] text-gray-500 sm:mt-1 sm:text-xs">
                  ارتباط هنرمند و پرودوسر
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Visual */}
        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute inset-8 -z-10 rounded-full bg-indigo-500/15 blur-[80px] sm:inset-10 sm:blur-[100px]" />

          <div className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-2.5 shadow-2xl shadow-black/60 sm:rounded-[28px] sm:p-5">
            {/* Image */}
            <div className="relative overflow-hidden rounded-xl sm:rounded-2xl">
              <img
                src="/images/music-studio.png"
                alt="استودیوی تولید موسیقی"
                className="h-[220px] w-full object-cover sm:h-[390px]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#080a0f] via-black/20 to-black/20" />

              <div className="absolute right-3.5 top-3.5 flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[11px] text-white backdrop-blur-md sm:right-5 sm:top-5 sm:px-4 sm:py-2 sm:text-xs">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                PRODESK STUDIO
              </div>

              <div className="absolute bottom-4 right-4 left-4 sm:bottom-6 sm:right-6 sm:left-6">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-cyan-300 sm:text-xs">
                  CREATE YOUR SOUND
                </p>
                <h2 className="mt-1.5 text-lg font-black text-white sm:mt-3 sm:text-3xl">
                  ایده‌هات رو به صدا تبدیل کن.
                </h2>
              </div>
            </div>

            {/* Audio Player Preview */}
            <div className="mt-3 rounded-xl border border-white/[0.08] bg-[#0b0d14]/90 p-3.5 sm:mt-4 sm:rounded-2xl sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-indigo-300 sm:h-12 sm:w-12">
                    <AudioLines size={22} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-white sm:text-base">
                      صدای جدید تو
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-500 sm:mt-1 sm:text-xs">
                      تجربه‌ای متفاوت از موسیقی
                    </p>
                  </div>
                </div>

                <Link
                  to="/beats"
                  aria-label="مشاهده بیت‌ها"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-l from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/30 transition hover:scale-105 sm:h-11 sm:w-11"
                >
                  <Play size={17} fill="currentColor" className="mr-0.5" />
                </Link>
              </div>

              {/* Waveform */}
              <div className="mt-4 flex h-8 items-center justify-between gap-[2px] overflow-hidden sm:mt-6 sm:h-10 sm:gap-[3px]">
                {Array.from({ length: 40 }).map((_, index) => (
                  <div
                    key={index}
                    className={`w-[2.5px] rounded-full sm:w-[3px] ${
                      index < 16
                        ? "bg-gradient-to-t from-indigo-500 to-cyan-400"
                        : "bg-white/15"
                    }`}
                    style={{
                      height: `${6 + Math.abs(Math.sin(index * 0.65)) * 24}px`,
                    }}
                  />
                ))}
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[10px] text-gray-500 sm:mt-3 sm:text-[11px]">
                <span>YOUR NEXT HIT</span>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Waves size={13} className="text-indigo-400" />
                  <span>PRODESK EXPERIENCE</span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Card */}
          <div className="absolute -bottom-7 -left-4 hidden rounded-2xl border border-white/10 bg-[#131622] p-4 shadow-2xl sm:block">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400">
                <Mic2 size={22} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">همکاری خلاقانه</p>
                <p className="mt-1 text-xs text-gray-400">از ایده تا تولید</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;