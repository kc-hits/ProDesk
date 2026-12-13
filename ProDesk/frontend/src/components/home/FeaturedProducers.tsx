import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Music2,
  UserRound,
  Headphones,
  Sparkles,
} from "lucide-react";

import { getFeaturedProducers } from "../../services/featured-producer.service";
import type { FeaturedProducer } from "../../services/featured-producer.service";

const gradients = [
  "from-indigo-500/30 to-blue-600/10 border-indigo-500/25",
  "from-cyan-500/30 to-indigo-600/10 border-cyan-500/25",
  "from-purple-500/30 to-indigo-600/10 border-purple-500/25",
];

const FeaturedProducers = () => {
  const [producers, setProducers] = useState<FeaturedProducer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducers = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getFeaturedProducers();
        setProducers(data);
      } catch {
        setError("دریافت تهیه‌کنندگان با خطا مواجه شد.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducers();
  }, []);

  return (
    <section dir="rtl" className="bg-[#0a0c13] px-4 py-14 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300 sm:mb-4">
              <Sparkles size={15} />
              سازندگان موسیقی
            </div>

            <h2 className="text-2xl font-black text-white sm:text-3xl md:text-4xl">
              تهیه‌کنندگان{" "}
              <span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                منتخب
              </span>
            </h2>

            <p className="mt-3 text-sm text-gray-400 sm:mt-4 sm:text-base">
              با استعدادهای موسیقی آشنا شو و آثارشون رو کشف کن.
            </p>
          </div>

          <Link
            to="/producers"
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-5 py-3 text-sm font-semibold text-gray-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white sm:w-fit"
          >
            مشاهده همه
            <ArrowLeft
              size={17}
              className="transition-transform group-hover:-translate-x-1"
            />
          </Link>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] sm:h-80"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-6 text-center sm:p-8">
            <p className="text-sm text-red-300 sm:text-base">{error}</p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && producers.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-8 text-center sm:rounded-3xl sm:p-10">
            <UserRound size={36} className="mx-auto text-gray-600" />
            <p className="mt-4 text-sm text-gray-300 sm:text-base">
              هنوز تهیه‌کننده‌ای برای نمایش وجود نداره.
            </p>
          </div>
        )}

        {/* Producers Grid */}
        {!loading && !error && producers.length > 0 && (
          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            {producers.map((producer, index) => (
              <div
                key={producer.id}
                className="group rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/25 transition duration-300 hover:-translate-y-2 hover:border-indigo-500/40 sm:p-6"
              >
                {/* Avatar & Name Row on Mobile */}
                <div className="flex items-center gap-4 md:block">
                  <div
                    className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-gradient-to-br sm:h-24 sm:w-24 ${
                      gradients[index % gradients.length]
                    }`}
                  >
                    {producer.avatar_url ? (
                      <img
                        src={producer.avatar_url}
                        alt={producer.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound
                        size={32}
                        className="text-white/85 sm:h-11 sm:w-11"
                      />
                    )}
                  </div>

                  <div className="min-w-0 md:mt-6">
                    <h3 className="truncate text-lg font-bold text-white transition group-hover:text-indigo-300 sm:text-xl">
                      {producer.name}
                    </h3>

                    {producer.bio && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-gray-400 sm:mt-2 sm:text-sm sm:leading-7">
                        {producer.bio}
                      </p>
                    )}
                  </div>
                </div>

                {/* Stats */}
                <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 sm:space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-gray-300 sm:text-sm">
                    <Music2 size={16} className="shrink-0 text-indigo-400" />
                    {producer.published_beats.toLocaleString("fa-IR")} بیت
                    منتشرشده
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-400 sm:text-sm">
                    <Headphones size={16} className="shrink-0 text-cyan-400" />
                    <span className="line-clamp-1">
                      {producer.genres.length > 0
                        ? producer.genres.join(" / ")
                        : "ژانر مشخص نشده"}
                    </span>
                  </div>
                </div>

                {/* Action */}
                <Link
                  to="/producers"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0b0d14]/80 py-3 text-xs font-semibold text-gray-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/15 hover:text-white sm:mt-7 sm:text-sm"
                >
                  مشاهده پروفایل
                  <ArrowLeft size={16} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProducers;