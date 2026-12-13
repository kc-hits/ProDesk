import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Music2,
  Search,
  RefreshCw,
  Eye,
  Pencil,
  Clock3,
  Upload,
  EyeOff,
  Crown,
  Sparkles,
  Lock,
} from "lucide-react";

import {
  getMyBeats,
  publishBeat,
  unpublishBeat,
  type Beat,
} from "../../services/beat.service";

import { getErrorMessage } from "../../utils/error";

const statusLabels: Record<string, string> = {
  draft: "پیش‌نویس",
  published: "منتشرشده",
  rejected: "ردشده",
  pending: "در انتظار بررسی",
  removed: "حذف‌شده",
  sold_exclusive: "فروخته شده (انحصاری)",
};

const BeatsPage = () => {
  const [beats, setBeats] = useState<Beat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [unpublishingId, setUnpublishingId] = useState<string | null>(null);

  const fetchBeats = async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getMyBeats();
      setBeats(data);
    } catch (error: unknown) {
      setError(getErrorMessage(error, "خطا در دریافت بیت‌ها."));
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async (beatId: string) => {
    try {
      setPublishingId(beatId);
      setActionError("");

      await publishBeat(beatId);
      await fetchBeats();
    } catch (error: unknown) {
      setActionError(getErrorMessage(error, "انتشار بیت با خطا مواجه شد."));
    } finally {
      setPublishingId(null);
    }
  };

  const handleUnpublish = async (beatId: string) => {
    try {
      setUnpublishingId(beatId);
      setActionError("");

      await unpublishBeat(beatId);
      await fetchBeats();
    } catch (error: unknown) {
      setActionError(getErrorMessage(error, "لغو انتشار بیت با خطا مواجه شد."));
    } finally {
      setUnpublishingId(null);
    }
  };

  useEffect(() => {
    fetchBeats();
  }, []);

  const filteredBeats = beats.filter((beat) =>
    beat.title.toLowerCase().includes(search.toLowerCase()),
  );

  const publishedCount = beats.filter(
    (beat) => beat.status === "published",
  ).length;

  const draftCount = beats.filter((beat) => beat.status === "draft").length;

  const exclusiveSoldCount = beats.filter(
    (beat) => beat.status === "sold_exclusive" || beat.is_exclusively_sold,
  ).length;

  const isActionLoading = publishingId !== null || unpublishingId !== null;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">بیت‌های من</h1>
          <p className="mt-2 text-sm text-zinc-400">
            مدیریت و بررسی تمام بیت‌های آپلودشده و وضعیت فروش لایسنس‌ها
          </p>
        </div>

        <Link
          to="/producer/beats/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-cyan-300"
        >
          <Plus size={19} />
          افزودن بیت جدید
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">
          <p className="text-sm text-zinc-400">کل بیت‌ها</p>
          <p className="mt-3 text-3xl font-bold">{beats.length}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">
          <p className="text-sm text-zinc-400">منتشرشده</p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">
            {publishedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">
          <p className="text-sm text-zinc-400">پیش‌نویس</p>
          <p className="mt-3 text-3xl font-bold text-amber-400">{draftCount}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">
          <p className="text-sm text-zinc-400">فروش انحصاری (Exclusive)</p>
          <p className="mt-3 text-3xl font-bold text-purple-400">
            {exclusiveSoldCount}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جست‌وجوی نام بیت..."
            className="w-full rounded-xl border border-white/10 bg-[#101116] py-3 pr-12 pl-4 text-sm text-white outline-none transition focus:border-cyan-400"
          />
        </div>

        <button
          type="button"
          onClick={fetchBeats}
          disabled={isLoading || isActionLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-300 transition hover:border-cyan-400 hover:text-cyan-400 disabled:opacity-50"
        >
          <RefreshCw size={17} />
          بروزرسانی
        </button>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
          {actionError}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-white/10 bg-[#101116] py-20 text-center text-zinc-400">
          در حال دریافت بیت‌ها...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
          <p className="text-sm text-red-400">{error}</p>

          <button
            type="button"
            onClick={fetchBeats}
            className="mt-4 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400"
          >
            تلاش مجدد
          </button>
        </div>
      ) : filteredBeats.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#101116] py-20 text-center">
          <Music2 size={40} className="mx-auto text-zinc-600" />

          <p className="mt-4 font-semibold text-white">
            {search ? "بیتی با این نام پیدا نشد." : "هنوز بیتی ثبت نکرده‌ای."}
          </p>

          {!search && (
            <Link
              to="/producer/beats/create"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-400"
            >
              <Plus size={17} />
              اولین بیت خودت رو اضافه کن
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101116]">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="font-semibold">
              فهرست بیت‌ها ({filteredBeats.length})
            </h2>
          </div>

          <div className="divide-y divide-white/5">
            {filteredBeats.map((beat) => {
              const isExclusivelySold =
                beat.status === "sold_exclusive" ||
                Boolean(beat.is_exclusively_sold);

              return (
                <div
                  key={beat.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cyan-400/10 text-cyan-400">
                      {beat.cover_image_url ? (
                        <img
                          src={beat.cover_image_url}
                          alt={beat.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Music2 size={25} />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <h3 className="truncate font-semibold text-white">
                        {beat.title}
                      </h3>

                      <p className="text-xs text-zinc-500">
                        {beat.genre_name} · {beat.bpm} BPM
                      </p>

                      {/* License sales stats badges */}
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        {beat.licenses.map((lic) => {
                          const label = lic.license_name || lic.name || "";
                          const isExclusive =
                            lic.is_exclusive ||
                            label.trim().toLowerCase() === "exclusive";

                          if (isExclusive) {
                            return (
                              <span
                                key={lic.id}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                  isExclusivelySold
                                    ? "bg-purple-500/15 text-purple-300"
                                    : "bg-amber-500/10 text-amber-300"
                                }`}
                              >
                                <Crown size={11} />
                                Exclusive:{" "}
                                {isExclusivelySold ? "فروخته شد" : "موجود"}
                              </span>
                            );
                          }

                          const sold = lic.sold_count ?? 0;
                          const max = lic.max_sales;
                          const isSoldOut = max !== null && sold >= max;

                          return (
                            <span
                              key={lic.id}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                isSoldOut
                                  ? "bg-red-500/10 text-red-300"
                                  : "bg-indigo-500/10 text-indigo-300"
                              }`}
                            >
                              <Sparkles size={11} />
                              Basic:{" "}
                              {max !== null
                                ? `${sold} / ${max} فروش`
                                : `${sold} فروش (نامحدود)`}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                        isExclusivelySold
                          ? "bg-purple-500/15 text-purple-300"
                          : beat.status === "published"
                            ? "bg-emerald-400/10 text-emerald-400"
                            : beat.status === "draft"
                              ? "bg-amber-400/10 text-amber-400"
                              : "bg-zinc-400/10 text-zinc-400"
                      }`}
                    >
                      {statusLabels[beat.status] ?? beat.status}
                    </span>

                    {!isExclusivelySold && beat.status === "draft" && (
                      <button
                        type="button"
                        onClick={() => handlePublish(beat.id)}
                        disabled={isActionLoading}
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-400/10 px-3 text-xs font-medium text-emerald-400 transition hover:bg-emerald-400/20 disabled:opacity-50"
                      >
                        <Upload size={15} />
                        {publishingId === beat.id
                          ? "در حال انتشار..."
                          : "انتشار"}
                      </button>
                    )}

                    {!isExclusivelySold && beat.status === "published" && (
                      <button
                        type="button"
                        onClick={() => handleUnpublish(beat.id)}
                        disabled={isActionLoading}
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-amber-400/10 px-3 text-xs font-medium text-amber-400 transition hover:bg-amber-400/20 disabled:opacity-50"
                      >
                        <EyeOff size={15} />
                        {unpublishingId === beat.id
                          ? "در حال لغو انتشار..."
                          : "لغو انتشار"}
                      </button>
                    )}

                    <Link
                      to={`/producer/beats/${beat.id}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-cyan-400 hover:text-cyan-400"
                      title="مشاهده بیت"
                    >
                      <Eye size={17} />
                    </Link>

                    {isExclusivelySold ? (
                      <span
                        className="flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-lg border border-white/5 text-zinc-600"
                        title="بیت فروخته‌شده به صورت انحصاری قابل ویرایش نیست"
                      >
                        <Lock size={16} />
                      </span>
                    ) : (
                      <Link
                        to={`/producer/beats/${beat.id}/edit`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition hover:border-cyan-400 hover:text-cyan-400"
                        title="ویرایش بیت"
                      >
                        <Pencil size={17} />
                      </Link>
                    )}

                    <span className="flex items-center gap-1 text-xs text-zinc-500">
                      <Clock3 size={14} />
                      {new Date(beat.created_at).toLocaleDateString("fa-IR")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default BeatsPage;