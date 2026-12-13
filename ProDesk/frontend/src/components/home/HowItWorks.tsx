import {
  UserPlus,
  UserRound,
  Headphones,
  ArrowLeft,
  AudioLines,
  Music2,
  Sparkles,
  MoveLeft,
} from "lucide-react";
import { Link } from "react-router-dom";

const steps = [
  {
    number: "01",
    title: "ثبت‌نام در ProDesk",
    description:
      "حساب کاربری خودت رو بساز و نقش Artist رو برای شروع فعالیت انتخاب کن.",
    icon: UserPlus,
  },
  {
    number: "02",
    title: "ساخت پروفایل هنری",
    description:
      "اطلاعات و مشخصات هنری خودت رو تکمیل کن تا هویت حرفه‌ای خودت رو داشته باشی.",
    icon: UserRound,
  },
  {
    number: "03",
    title: "شروع فعالیت موسیقی",
    description:
      "وارد فضای کاری خودت شو، بیت‌ها رو بررسی کن و با تهیه‌کنندگان ارتباط بگیر.",
    icon: Headphones,
  },
];

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      dir="rtl"
      className="relative overflow-hidden bg-[#080a0f] px-4 py-14 sm:px-8 sm:py-24 lg:px-12 lg:py-32"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -right-40 top-20 h-72 w-72 rounded-full bg-indigo-500/[0.06] blur-[110px] sm:h-96 sm:w-96 sm:blur-[130px]" />
      <div className="pointer-events-none absolute -left-40 bottom-20 h-72 w-72 rounded-full bg-cyan-500/[0.05] blur-[110px] sm:h-96 sm:w-96 sm:blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-16">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300 sm:mb-5 sm:px-4 sm:text-sm">
            <Sparkles size={15} />
            شروع فعالیت در ProDesk
          </div>

          <h2 className="text-2xl font-black leading-relaxed text-white sm:text-4xl lg:text-5xl">
            مسیر حرفه‌ای شدن{" "}
            <span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
              از اینجا شروع می‌شه
            </span>
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-400 sm:mt-5 sm:text-base sm:leading-8">
            با چند قدم ساده وارد دنیای موسیقی شو، هویت هنری خودت رو بساز و
            فعالیتت رو در ProDesk شروع کن.
          </p>
        </div>

        {/* Steps */}
        <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20 transition-all duration-300 hover:-translate-y-2 hover:border-indigo-500/40 sm:p-7"
              >
                {/* Decorative Glow */}
                <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-indigo-500/10 opacity-0 blur-[60px] transition duration-500 group-hover:opacity-100" />

                <div className="relative mb-6 flex items-center justify-between sm:mb-10">
                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-3 text-indigo-400 transition duration-300 group-hover:scale-110 group-hover:bg-indigo-500/20 sm:h-16 sm:w-16">
                    <Icon size={26} strokeWidth={1.7} />
                  </div>

                  <span className="font-mono text-3xl font-black text-white/[0.08] sm:text-4xl">
                    {step.number}
                  </span>
                </div>

                <div className="relative">
                  <h3 className="text-lg font-bold text-white sm:text-xl">
                    {step.title}
                  </h3>

                  <p className="mt-2.5 text-xs leading-7 text-gray-400 sm:mt-4 sm:text-sm sm:leading-8">
                    {step.description}
                  </p>
                </div>

                {/* Bottom Accent */}
                <div
                  className={`absolute bottom-0 right-5 left-5 h-px transition sm:right-7 sm:left-7 ${
                    index === 0
                      ? "bg-gradient-to-l from-transparent via-indigo-400/50 to-transparent"
                      : "bg-gradient-to-l from-transparent via-white/10 to-transparent group-hover:via-indigo-400/50"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Producer CTA */}
        <div className="relative mt-8 overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-l from-indigo-500/[0.14] via-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/25 sm:mt-10 sm:rounded-3xl sm:p-10">
          <div className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-indigo-500/15 blur-[90px]" />

          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center md:gap-8">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/15 text-indigo-300 sm:h-14 sm:w-14">
                <Music2 size={24} />
              </div>

              <div>
                <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-indigo-300 sm:mb-2 sm:text-xs">
                  FOR PRODUCERS
                </p>

                <h3 className="text-lg font-black text-white sm:text-2xl">
                  تهیه‌کننده موسیقی هستی؟
                </h3>

                <p className="mt-2 max-w-xl text-xs leading-7 text-gray-400 sm:mt-3 sm:text-sm sm:leading-8">
                  استعدادت رو به نمایش بذار، آثار خودت رو منتشر کن و فعالیت
                  حرفه‌ای خودت رو در ProDesk گسترش بده.
                </p>
              </div>
            </div>

            <Link
              to="/register"
              className="group flex w-full items-center justify-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-5 py-3.5 text-xs font-bold text-indigo-200 transition hover:border-indigo-400/50 hover:bg-indigo-500/25 hover:text-white sm:w-auto sm:shrink-0 sm:px-6 sm:text-sm"
            >
              شروع فعالیت به عنوان Producer
              <ArrowLeft
                size={17}
                className="transition-transform group-hover:-translate-x-1"
              />
            </Link>
          </div>
        </div>

        {/* Final CTA */}
        <div className="relative mt-14 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] px-5 py-10 text-center shadow-2xl shadow-black/30 sm:mt-24 sm:rounded-3xl sm:px-10 sm:py-20">
          <div className="pointer-events-none absolute left-1/2 top-0 h-52 w-72 -translate-x-1/2 rounded-full bg-indigo-500/15 blur-[90px] sm:h-64 sm:w-96 sm:blur-[100px]" />

          <div className="relative">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400 sm:mb-6 sm:h-14 sm:w-14">
              <AudioLines size={25} />
            </div>

            <h3 className="text-xl font-black leading-relaxed text-white sm:text-3xl">
              آماده‌ای صدای خودت رو بسازی؟
            </h3>

            <p className="mt-3 text-xs leading-7 text-gray-400 sm:mt-4 sm:text-sm sm:leading-8">
              همین امروز به جامعه موسیقی ProDesk بپیوند.
            </p>

            <Link
              to="/register"
              className="group mt-6 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-1 hover:from-indigo-500 hover:to-blue-500 sm:mt-8 sm:w-auto sm:px-8 sm:py-4"
            >
              ساخت حساب کاربری
              <MoveLeft
                size={18}
                className="transition-transform group-hover:-translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;