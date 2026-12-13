import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  Music2,
  Pencil,
  Clock3,
  Disc3,
  Headphones,
  AudioLines,
  CheckCircle2,
  XCircle,
  Crown,
  Sparkles,
  Lock,
} from "lucide-react";

import { getMyBeatById, type Beat } from "../../services/beat.service";
import { getErrorMessage } from "../../utils/error";

const statusLabels: Record<string, string> = {
  draft: "پیش‌نویس",
  published: "منتشرشده",
  rejected: "ردشده",
  pending: "در انتظار بررسی",
  removed: "حذف‌شده",
  sold_exclusive: "فروخته شده (انحصاری)",
};

const BeatDetailsPage = () => {
  const { beatId } = useParams<{ beatId: string }>();

  const [beat, setBeat] = useState<Beat | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBeat = async () => {
      if (!beatId) {
        setError("شناسه بیت معتبر نیست.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getMyBeatById(beatId);
        setBeat(data);
      } catch (err) {
        setError(getErrorMessage(err, "خطا در دریافت اطلاعات بیت."));
      } finally {
        setLoading(false);
      }
    };

    fetchBeat();
  }, [beatId]);

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center text-sm text-gray-400">
        در حال دریافت اطلاعات بیت...
      </div>
    );
  }

  if (error || !beat) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-8 text-center">
        <Music2 size={42} className="text-gray-600" />

        <p className="text-sm text-red-400">
          {error || "بیت موردنظر پیدا نشد."}
        </p>

        <Link
          to="/producer/beats"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-2.5 text-sm text-gray-300 transition hover:border-indigo-500/40 hover:text-white"
        >
          <ArrowRight size={17} />
          بازگشت به بیت‌های من
        </Link>
      </div>
    );
  }

  const isExclusivelySold =
    beat.status === "sold_exclusive" || Boolean(beat.is_exclusively_sold);

  const statusColor = isExclusivelySold
    ? "border border-purple-500/30 bg-purple-500/15 text-purple-300"
    : beat.status === "published"
      ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
      : beat.status === "draft"
        ? "border border-amber-500/30 bg-amber-500/15 text-amber-300"
        : "border border-white/10 bg-white/5 text-gray-400";

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Link
              to="/producer/beats"
              className="transition hover:text-indigo-400"
            >
              بیت‌های من
            </Link>
            <span>/</span>
            <span className="text-gray-400">جزئیات بیت</span>
          </div>

          <h1 className="mt-2 bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            جزئیات اثر
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            مشاهده و بررسی اطلاعات کامل، پیش‌نمایش صوتی و وضعیت لایسنس‌ها
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/producer/beats"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
          >
            <ArrowRight size={17} />
            بازگشت
          </Link>

          {isExclusivelySold ? (
            <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-gray-500">
              <Lock size={16} />
              فروخته شده (غیرقابل ویرایش)
            </span>
          ) : (
            <Link
              to={`/producer/beats/${beat.id}/edit`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
            >
              <Pencil size={16} />
              ویرایش بیت
            </Link>
          )}
        </div>
      </div>

      {/* Main Information */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-xl shadow-black/20">
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-7">
          <div className="h-40 w-full shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d14] sm:h-44 sm:w-44">
            {beat.cover_image_url ? (
              <img
                src={beat.cover_image_url}
                alt={beat.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500/15 to-cyan-500/10 text-indigo-400">
                <Music2 size={56} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusColor}`}
            >
              {statusLabels[beat.status] ?? beat.status}
            </span>

            <h2 className="mt-3.5 text-2xl font-extrabold text-white">
              {beat.title}
            </h2>

            <p className="mt-1.5 text-sm text-gray-400">{beat.producer_name}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-xl border border-white/10 bg-[#0b0d14]/80 px-3.5 py-1.5 text-xs font-medium text-gray-300">
                {beat.genre_name}
              </span>

              {beat.subgenre_name && (
                <span className="rounded-xl border border-white/10 bg-[#0b0d14]/80 px-3.5 py-1.5 text-xs font-medium text-gray-300">
                  {beat.subgenre_name}
                </span>
              )}

              <span className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300">
                {beat.bpm} BPM
              </span>

              {beat.musical_key && (
                <span className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
                  {beat.musical_key}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Audio Preview */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
        <div className="mb-5 flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
            <Headphones size={20} />
          </div>

          <div>
            <h3 className="text-base font-bold text-white">پیش‌نمایش صوتی</h3>
            <p className="text-xs text-gray-500">
              نسخه قابل پخش در مارکت‌پلیس
            </p>
          </div>
        </div>

        <audio
          controls
          preload="none"
          src={beat.preview_audio_url}
          className="w-full rounded-xl"
        >
          مرورگر شما از پخش فایل صوتی پشتیبانی نمی‌کند.
        </audio>
      </section>

      {/* Description & Moods Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
          <div className="mb-4 flex items-center gap-3 border-b border-white/[0.06] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <AudioLines size={20} />
            </div>

            <h3 className="text-base font-bold text-white">توضیحات بیت</h3>
          </div>

          <p className="whitespace-pre-wrap text-sm leading-8 text-gray-400">
            {beat.description || "توضیحاتی برای این بیت ثبت نشده است."}
          </p>
        </section>

        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
          <div className="mb-4 flex items-center gap-3 border-b border-white/[0.06] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-400">
              <Disc3 size={20} />
            </div>

            <h3 className="text-base font-bold text-white">حال‌وهوای موسیقی</h3>
          </div>

          {beat.moods.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {beat.moods.map((mood) => (
                <span
                  key={mood.id}
                  className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-200"
                >
                  {mood.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">مود موسیقی ثبت نشده است.</p>
          )}
        </section>
      </div>

      {/* Licenses */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
        <div className="mb-6 flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
            <Crown size={20} />
          </div>

          <div>
            <h3 className="text-base font-bold text-white">
              لایسنس‌های فروش و آمار
            </h3>
            <p className="text-xs text-gray-500">
              مجوزها، تعرفه و تعداد نسخه‌های فروخته‌شده
            </p>
          </div>
        </div>

        {beat.licenses.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {beat.licenses.map((license) => {
              const label = license.license_name || license.name || "";
              const isExclusive =
                license.is_exclusive ||
                label.trim().toLowerCase() === "exclusive";

              return (
                <div
                  key={license.id}
                  className={`rounded-2xl border p-5 ${
                    isExclusive
                      ? "border-amber-500/30 bg-gradient-to-b from-amber-500/[0.06] to-[#0b0d14]"
                      : "border-indigo-500/30 bg-gradient-to-b from-indigo-500/[0.06] to-[#0b0d14]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div className="flex items-center gap-2">
                      {isExclusive ? (
                        <Crown size={18} className="text-amber-400" />
                      ) : (
                        <Sparkles size={18} className="text-indigo-400" />
                      )}
                      <h4 className="font-bold text-white">{label}</h4>
                    </div>

                    <span
                      className={`text-lg font-extrabold ${
                        isExclusive ? "text-amber-300" : "text-indigo-300"
                      }`}
                    >
                      {Number(license.price).toLocaleString("fa-IR")} تومان
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 text-xs sm:text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-gray-400">آمار فروش</span>
                      <span className="font-semibold text-white">
                        {isExclusive
                          ? isExclusivelySold
                            ? "۱ / ۱ (فروخته شد)"
                            : "۰ / ۱ (موجود)"
                          : license.max_sales != null
                            ? `${license.sold_count ?? 0} / ${license.max_sales} نسخه`
                            : `${license.sold_count ?? 0} فروش (نامحدود)`}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-400">محدودیت استفاده</span>
                      <span className="text-gray-200">
                        {license.usage_limit?.toLocaleString("fa-IR") ??
                          "نامحدود"}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-400">محدودیت توزیع</span>
                      <span className="text-gray-200">
                        {license.distribution_limit?.toLocaleString("fa-IR") ??
                          "نامحدود"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-400">استفاده تجاری</span>
                      {license.allows_commercial_use ? (
                        <CheckCircle2 size={17} className="text-emerald-400" />
                      ) : (
                        <XCircle size={17} className="text-red-400" />
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-gray-400">Content ID</span>
                      {license.allows_content_id ? (
                        <CheckCircle2 size={17} className="text-emerald-400" />
                      ) : (
                        <XCircle size={17} className="text-red-400" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            هنوز لایسنسی برای این بیت ثبت نشده است.
          </p>
        )}
      </section>

      {/* Creation Date */}
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <Clock3 size={14} />
        تاریخ ثبت:{" "}
        <span>{new Date(beat.created_at).toLocaleDateString("fa-IR")}</span>
      </div>
    </div>
  );
};

export default BeatDetailsPage;