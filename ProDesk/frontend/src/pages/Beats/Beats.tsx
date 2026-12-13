
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AudioLines,
  Music2,
  Disc3,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

import { getBeats, type Beat } from "../../services/beat.service";
import { getErrorMessage } from "../../utils/error";

const Beats = () => {
  const [beats, setBeats] = useState<Beat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBeats = async () => {
      try {
        setIsLoading(true);
        setError("");

        const data = await getBeats();
        setBeats(data);
      } catch (error: unknown) {
        setError(getErrorMessage(error, "دریافت بیت‌ها با خطا مواجه شد."));
      } finally {
        setIsLoading(false);
      }
    };

    fetchBeats();
  }, []);

  const getMinimumPrice = (licenses: Beat["licenses"]) => {
    if (!licenses.length) return null;

    return Math.min(...licenses.map((license) => Number(license.price)));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US").format(price);
  };

  return (
    <main dir="rtl" className="min-h-screen bg-[#08090d] px-5 py-10 text-white md:px-10">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Page Header */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-l from-cyan-500/10 via-[#11141d] to-[#11141d] p-8 md:p-12">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
              <AudioLines size={16} />
              Beat Marketplace
            </span>

            <h1 className="text-3xl font-black leading-tight md:text-5xl">
              صدای بعدی خودت رو پیدا کن
            </h1>

            <p className="mt-5 text-sm leading-8 text-zinc-400 md:text-base">
              مجموعه‌ای از بیت‌های منتشرشده توسط تهیه‌کنندگان موسیقی را
              بررسی کن و صدای مناسب پروژه بعدی خودت را پیدا کن.
            </p>

            <div className="mt-7 flex items-center gap-3 text-sm text-zinc-400">
              <Disc3 size={18} className="text-cyan-400" />
              {beats.length} بیت منتشرشده
            </div>
          </div>
        </section>

        {/* Beats Section */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">جدیدترین بیت‌ها</h2>
              <p className="mt-2 text-sm text-zinc-500">
                بیت‌های منتشرشده در ProDesk
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-[#11141d]">
              <RefreshCw size={28} className="animate-spin text-cyan-400" />
              <p className="text-sm text-zinc-400">
                در حال دریافت بیت‌ها...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 px-5 text-center">
              <p className="text-sm text-red-400">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm transition hover:bg-white/15"
              >
                <RefreshCw size={16} />
                تلاش مجدد
              </button>
            </div>
          ) : beats.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#11141d] text-center">
              <Music2 size={40} className="mb-4 text-zinc-600" />
              <h3 className="font-bold">هنوز بیتی منتشر نشده</h3>
              <p className="mt-2 text-sm text-zinc-500">
                بعداً دوباره به این صفحه سر بزن.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {beats.map((beat) => {
                const minimumPrice = getMinimumPrice(beat.licenses);

                return (
                  <article
                    key={beat.id}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#11141d] transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-[#151923]"
                  >
                    {/* Cover */}
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-zinc-800 to-zinc-950">
                      {beat.cover_image_url ? (
                        <img
                          src={beat.cover_image_url}
                          alt={beat.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Music2 size={64} className="text-zinc-700" />
                        </div>
                      )}

                      <div className="absolute bottom-3 right-3 rounded-lg border border-white/10 bg-black/60 px-3 py-1.5 text-xs text-zinc-200 backdrop-blur">
                        {beat.genre_name}
                      </div>
                    </div>

                    {/* Information */}
                    <div className="p-5">
                      <div className="mb-4">
                        <h3 className="truncate text-lg font-bold transition group-hover:text-cyan-300">
                          {beat.title}
                        </h3>

                        <p className="mt-2 text-sm text-zinc-400">
                          {beat.producer_name}
                        </p>
                      </div>

                      <div className="mb-5 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                        <span className="flex items-center gap-1.5">
                          <AudioLines size={14} />
                          {beat.bpm} BPM
                        </span>

                        {beat.musical_key && (
                          <span className="flex items-center gap-1.5">
                            <Disc3 size={14} />
                            {beat.musical_key}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-white/10 pt-4">
                        <div>
                          <p className="text-xs text-zinc-500">
                            {minimumPrice !== null ? "شروع قیمت" : "قیمت"}
                          </p>

                          <p className="mt-1 font-bold text-cyan-300">
                            {minimumPrice !== null
                              ? `${formatPrice(minimumPrice)}`
                              : "نامشخص"}
                          </p>
                        </div>

                        <Link
                          to={`/beats/${beat.id}`}
                          className="flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-cyan-300"
                        >
                          مشاهده
                          <ArrowLeft size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default Beats;
