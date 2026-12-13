import { useEffect, useState } from "react";
import {
  Download,
  Music2,
  LoaderCircle,
  ShoppingBag,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";

import {
  getPurchasedBeats,
  downloadPurchasedBeat,
  type PurchasedBeat,
} from "../../services/download.service";

const PurchasedBeatsPage = () => {
  const [beats, setBeats] = useState<PurchasedBeat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadPurchasedBeats = async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getPurchasedBeats();
      setBeats(data);
    } catch {
      setError("دریافت لیست خریدهای شما با خطا مواجه شد.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPurchasedBeats();
  }, []);

  const handleDownload = async (beat: PurchasedBeat) => {
    try {
      setDownloadingId(beat.order_item_id);

      const blob = await downloadPurchasedBeat(beat.order_item_id);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${beat.beat_title}.mp3`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch {
      setError("دانلود فایل با خطا مواجه شد. لطفاً دوباره تلاش کنید.");
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="animate-spin text-indigo-400" size={32} />
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-7 text-white">
      {/* Header */}
      <div className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
            <ShoppingBag size={24} />
          </div>

          <div>
            <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
              خریدهای من
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              مدیریت بیت‌های خریداری‌شده و دانلود فایل باکیفیت اصلی
            </p>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* List */}
      {beats.length === 0 ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-8 text-center shadow-xl shadow-black/20">
          <Music2 size={44} className="mb-4 text-gray-600" />

          <h2 className="text-base font-bold text-white">
            هنوز خریدی انجام نداده‌اید
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            بیت‌های خریداری‌شده شما در این قسمت نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {beats.map((beat) => (
            <div
              key={beat.order_item_id}
              className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20 transition hover:border-indigo-500/30 sm:p-6"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                    <Music2 size={25} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-white">
                      {beat.beat_title}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      تولیدکننده: {beat.producer_name}
                    </p>

                    <span className="mt-2 inline-block rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
                      لایسنس: {beat.license_name}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5">
                  <div className="rounded-xl bg-[#0b0d14]/70 px-3.5 py-2">
                    <p className="text-[11px] text-gray-500">مبلغ خرید</p>
                    <p className="mt-1 text-sm font-extrabold text-indigo-300">
                      {Number(beat.unit_price).toLocaleString("fa-IR")}{" "}
                      <span className="text-xs font-normal text-gray-400">
                        {beat.currency}
                      </span>
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#0b0d14]/70 px-3.5 py-2">
                    <p className="text-[11px] text-gray-500">تعداد دانلود</p>
                    <p className="mt-1 text-sm font-semibold text-gray-200">
                      {Number(beat.download_count).toLocaleString("fa-IR")}
                      {beat.max_downloads !== null
                        ? ` / ${Number(beat.max_downloads).toLocaleString("fa-IR")}`
                        : " / نامحدود"}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!beat.can_download || downloadingId !== null}
                    onClick={() => handleDownload(beat)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 disabled:shadow-none"
                  >
                    {downloadingId === beat.order_item_id ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Download size={17} />
                    )}

                    {downloadingId === beat.order_item_id
                      ? "در حال دانلود..."
                      : beat.can_download
                        ? "دانلود فایل"
                        : "غیرفعال"}
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
                <p className="flex items-center gap-1.5 text-xs text-gray-500">
                  <CalendarDays size={14} />
                  تاریخ خرید:{" "}
                  {new Date(beat.purchased_at).toLocaleDateString("fa-IR")}
                </p>

                <span
                  className={`flex items-center gap-1.5 text-xs font-medium ${
                    beat.can_download ? "text-emerald-400" : "text-amber-400"
                  }`}
                >
                  <CheckCircle2 size={14} />
                  {beat.can_download
                    ? "قابل دانلود"
                    : "دانلود در دسترس نیست"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PurchasedBeatsPage;