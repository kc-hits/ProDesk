import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  AudioLines,
  Clock3,
  Headphones,
  Music2,
  Sparkles,
} from "lucide-react";

import { getBeats } from "../../services/beat.service";
import type { Beat } from "../../services/beat.service";

const coverThemes = [
  {
    background: "from-indigo-500/30 via-blue-950/60 to-[#090d19]",
    glow: "bg-indigo-500/30",
    accent: "text-indigo-300",
    shape: "rounded-full",
  },
  {
    background: "from-cyan-500/30 via-blue-950/60 to-[#090d19]",
    glow: "bg-cyan-400/30",
    accent: "text-cyan-300",
    shape: "rounded-[35%]",
  },
  {
    background: "from-purple-500/30 via-indigo-950/60 to-[#10091a]",
    glow: "bg-purple-400/30",
    accent: "text-purple-300",
    shape: "rounded-3xl rotate-45",
  },
  {
    background: "from-blue-500/30 via-slate-900/70 to-[#090d19]",
    glow: "bg-blue-400/30",
    accent: "text-blue-300",
    shape: "rounded-full",
  },
];

const formatPrice = (beat: Beat) => {
  if (!beat.licenses?.length) return null;

  const prices = beat.licenses
    .map((license) => Number(license.price))
    .filter((price) => Number.isFinite(price));

  if (!prices.length) return null;

  return Math.min(...prices).toLocaleString("fa-IR");
};

const FeaturedBeats = () => {
  const [beats, setBeats] = useState<Beat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBeats = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getBeats();
        setBeats(data.slice(0, 4));
      } catch {
        setError("دریافت بیت‌ها با خطا مواجه شد.");
      } finally {
        setLoading(false);
      }
    };

    fetchBeats();
  }, []);

  return (
    <section
      dir="rtl"
      className="relative overflow-hidden bg-[#0a0c13] px-4 py-14 sm:px-8 sm:py-24 lg:px-12 lg:py-28"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 top-40 h-72 w-72 rounded-full bg-indigo-500/[0.06] blur-[110px] sm:h-96 sm:w-96 sm:blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300 sm:mb-4">
              <Sparkles size={15} />
              انتخاب‌های ویژه ProDesk
            </div>

            <h2 className="text-2xl font-black text-white sm:text-4xl">
              بیت‌هایی برای{" "}
              <span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                صدای تو
              </span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400 sm:mt-4 sm:text-base sm:leading-8">
              از میان بیت‌های منتشرشده توسط تهیه‌کنندگان خلاق، صدای مناسب پروژه
              بعدی خودت رو پیدا کن.
            </p>
          </div>

          <Link
            to="/beats"
            className="group flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#121520] px-5 py-3 text-sm font-semibold text-gray-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white sm:w-fit"
          >
            مشاهده همه بیت‌ها
            <ArrowLeft
              size={17}
              className="transition-transform group-hover:-translate-x-1"
            />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a]"
              >
                <div className="aspect-[16/11] animate-pulse bg-white/5 sm:aspect-square" />

                <div className="space-y-3 p-4 sm:space-y-4 sm:p-5">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-white/10" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-white/5" />
                  <div className="h-10 animate-pulse rounded-xl bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.06] px-5 py-10 text-center sm:px-6 sm:py-14">
            <Music2 size={34} className="mx-auto text-red-400" />

            <p className="mt-4 text-sm font-semibold text-red-300 sm:text-base">
              {error}
            </p>

            <p className="mt-2 text-xs text-gray-500 sm:text-sm">
              لطفاً چند لحظه بعد دوباره تلاش کن.
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && beats.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] px-5 py-12 text-center sm:rounded-3xl sm:px-6 sm:py-16">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400 sm:h-16 sm:w-16">
              <Music2 size={28} />
            </div>

            <h3 className="mt-4 text-base font-bold text-white sm:mt-5 sm:text-lg">
              هنوز بیتی منتشر نشده
            </h3>

            <p className="mt-2 text-xs text-gray-500 sm:text-sm">
              به‌زودی بیت‌های جدیدی در این بخش قرار می‌گیرند.
            </p>
          </div>
        )}

        {/* Beats Grid */}
        {!loading && !error && beats.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {beats.map((beat, index) => {
              const price = formatPrice(beat);

              return (
                <article
                  key={beat.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-xl shadow-black/25 transition-all duration-300 hover:-translate-y-2 hover:border-indigo-500/40 hover:shadow-indigo-950/30"
                >
                  {/* Cover */}
                  <div
                    className={`group/cover relative aspect-[16/11] overflow-hidden bg-gradient-to-br sm:aspect-square ${
                      coverThemes[index % coverThemes.length].background
                    }`}
                  >
                    {beat.cover_image_url ? (
                      <img
                        src={beat.cover_image_url}
                        alt={beat.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <>
                        {/* Background Glow */}
                        <div
                          className={`absolute -right-12 -top-12 h-52 w-52 rounded-full blur-[70px] sm:h-64 sm:w-64 sm:blur-[80px] ${
                            coverThemes[index % coverThemes.length].glow
                          }`}
                        />

                        <div
                          className={`absolute -bottom-16 -left-12 h-48 w-48 rounded-full blur-[65px] sm:h-56 sm:w-56 sm:blur-[70px] ${
                            coverThemes[(index + 1) % coverThemes.length].glow
                          }`}
                        />

                        {/* Decorative Circles */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-white/[0.08] sm:h-64 sm:w-64">
                            <div className="absolute inset-4 rounded-full border border-white/[0.08] sm:inset-5" />
                            <div className="absolute inset-8 rounded-full border border-white/[0.08] sm:inset-10" />
                            <div className="absolute inset-12 rounded-full border border-white/[0.08] sm:inset-16" />

                            <div
                              className={`flex h-20 w-20 items-center justify-center border border-white/20 bg-black/25 shadow-2xl backdrop-blur-md sm:h-28 sm:w-28 ${
                                coverThemes[index % coverThemes.length].shape
                              }`}
                            >
                              <AudioLines
                                size={36}
                                strokeWidth={1.3}
                                className={`sm:h-12 sm:w-12 ${
                                  coverThemes[index % coverThemes.length].accent
                                }`}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Waveform Decoration */}
                        <div className="absolute bottom-14 left-0 right-0 flex h-10 items-center justify-center gap-1 opacity-40 sm:bottom-16 sm:h-12">
                          {Array.from({ length: 28 }).map((_, i) => (
                            <div
                              key={i}
                              className="w-1 rounded-full bg-white"
                              style={{
                                height: `${10 + ((i * 17 + index * 13) % 28)}px`,
                              }}
                            />
                          ))}
                        </div>

                        {/* Artwork Label */}
                        <div className="absolute left-4 top-4 sm:left-5 sm:top-5">
                          <p className="text-[9px] font-bold uppercase tracking-[0.35em] text-white/50 sm:text-[10px]">
                            PRODESK
                          </p>

                          <p className="mt-0.5 text-[8px] tracking-[0.25em] text-white/30 sm:mt-1 sm:text-[9px]">
                            ORIGINAL SOUND
                          </p>
                        </div>

                        <div className="absolute bottom-4 right-4 sm:bottom-5 sm:right-5">
                          <span className="text-xs font-semibold tracking-widest text-white/50">
                            0{index + 1}
                          </span>
                        </div>
                      </>
                    )}

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d14] via-black/15 to-black/20" />

                    {/* Beat Badge */}
                    <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md sm:right-4 sm:top-4 sm:px-3 sm:text-xs">
                      <Sparkles size={12} className="text-indigo-400" />
                      Beat
                    </div>

                    {/* Beat Information */}
                    <div className="absolute bottom-3.5 right-3.5 left-3.5 flex items-end justify-between gap-3 sm:bottom-4 sm:right-4 sm:left-4">
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-white sm:text-lg">
                          {beat.title}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-gray-300 sm:mt-1">
                          {beat.producer_name}
                        </p>
                      </div>

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md sm:h-11 sm:w-11">
                        <Headphones size={18} />
                      </div>
                    </div>
                  </div>

                  {/* Information */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-xs text-gray-300 sm:gap-2 sm:px-3">
                        <Music2 size={14} className="shrink-0 text-indigo-400" />
                        <span className="max-w-[110px] truncate">
                          {beat.genre_name || "بدون ژانر"}
                        </span>
                      </span>

                      <span className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Clock3 size={14} className="text-cyan-400" />
                        {beat.bpm.toLocaleString("fa-IR")} BPM
                      </span>
                    </div>

                    {/* Price */}
                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3.5 sm:mt-5 sm:pt-4">
                      <div>
                        <p className="text-[11px] text-gray-500">شروع قیمت</p>

                        <p className="mt-0.5 font-bold text-white sm:mt-1">
                          {price ? (
                            <>
                              <span className="text-base font-extrabold text-indigo-300 sm:text-lg">
                                {price}
                              </span>
                              <span className="mr-1 text-xs font-normal text-gray-400">
                                تومان
                              </span>
                            </>
                          ) : (
                            <span className="text-sm text-gray-400">
                              بدون قیمت
                            </span>
                          )}
                        </p>
                      </div>

                      <Link
                        to={`/beats`}
                        className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20 hover:text-white"
                      >
                        بررسی
                      </Link>
                    </div>

                    {/* Audio Preview */}
                    {beat.preview_audio_url && (
                      <div className="mt-3.5 rounded-xl border border-white/[0.06] bg-[#0b0d14]/80 p-2 sm:mt-4">
                        <audio
                          controls
                          preload="none"
                          src={beat.preview_audio_url}
                          className="h-9 w-full"
                        />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedBeats;