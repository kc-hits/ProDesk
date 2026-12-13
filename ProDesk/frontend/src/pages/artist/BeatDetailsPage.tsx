import { useEffect, useRef, useState } from "react";
import {
  ShoppingCart,
  CheckCircle2,
  Crown,
  Sparkles,
  Lock,
  Layers,
} from "lucide-react";
import { addToCart } from "../../services/cart.service";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  Music2,
  AudioLines,
  Disc3,
  Clock3,
  RefreshCw,
  Play,
  Pause,
  Heart,
} from "lucide-react";
import ReviewsSection from "../../components/beats/ReviewsSection";
import { getBeatById, type Beat } from "../../services/beat.service";
import { getErrorMessage } from "../../utils/error";
import {
  addFavorite,
  removeFavorite,
  checkFavorite,
} from "../../services/favorite.service";

const BeatDetailsPage = () => {
  const { beatId } = useParams<{ beatId: string }>();
  const [selectedLicenseId, setSelectedLicenseId] = useState("");
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");
  const [beat, setBeat] = useState<Beat | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
  const [favoriteError, setFavoriteError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const fetchBeat = async () => {
      if (!beatId) {
        setError("شناسه بیت معتبر نیست.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const data = await getBeatById(beatId);
        setBeat(data);

        const favoriteStatus = await checkFavorite(beatId);
        setIsFavorite(favoriteStatus);
      } catch (error: unknown) {
        setError(getErrorMessage(error, "دریافت اطلاعات بیت با خطا مواجه شد."));
      } finally {
        setIsLoading(false);
      }
    };

    fetchBeat();
  }, [beatId]);

  const togglePreview = async () => {
    const audio = audioRef.current;

    if (!audio || !beat?.preview_audio_url) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center gap-4 text-white">
        <RefreshCw size={30} className="animate-spin text-indigo-400" />
        <p className="text-sm text-gray-400">در حال دریافت اطلاعات بیت...</p>
      </div>
    );
  }

  if (error || !beat) {
    return (
      <div
        dir="rtl"
        className="flex min-h-96 flex-col items-center justify-center gap-5 text-center text-white"
      >
        <Music2 size={45} className="text-gray-600" />

        <p className="text-sm text-red-400">
          {error || "بیت موردنظر پیدا نشد."}
        </p>

        <Link
          to="/artist/beats"
          className="rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white"
        >
          بازگشت به جست‌وجوی بیت‌ها
        </Link>
      </div>
    );
  }

  const handleAddToCart = async () => {
    if (!beat || !selectedLicenseId) {
      setCartError("لطفاً ابتدا یک لایسنس انتخاب کنید.");
      return;
    }

    try {
      setIsAddingToCart(true);
      setCartError("");
      setCartMessage("");

      await addToCart(beat.id, selectedLicenseId);

      setCartMessage("بیت با موفقیت به سبد خرید اضافه شد.");
    } catch (error: unknown) {
      setCartError(getErrorMessage(error, "افزودن بیت به سبد خرید انجام نشد."));
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!beat) return;

    try {
      setIsFavoriteLoading(true);
      setFavoriteError("");

      if (isFavorite) {
        await removeFavorite(beat.id);
        setIsFavorite(false);
      } else {
        await addFavorite(beat.id);
        setIsFavorite(true);
      }
    } catch (error: unknown) {
      setFavoriteError(
        getErrorMessage(error, "تغییر وضعیت علاقه‌مندی انجام نشد."),
      );
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  // محاسبه وضعیت فروش و موجودی لایسنس Basic
  const basicLicense = beat.licenses.find((lic) => {
    const label = (lic.license_name || lic.name || "").trim().toLowerCase();
    return !lic.is_exclusive && (label.includes("basic") || label !== "exclusive");
  });

  const basicMaxSales = basicLicense?.max_sales ?? null;
  const basicSoldCount = basicLicense?.sold_count ?? 0;
  const basicRemaining =
    basicMaxSales !== null ? Math.max(0, basicMaxSales - basicSoldCount) : null;

  const isBasicSoldOut =
    basicMaxSales !== null && basicSoldCount >= basicMaxSales;

  const isBeatExclusivelySold =
    beat.status === "sold_exclusive" || Boolean(beat.is_exclusively_sold);

  // اگر Exclusive فروخته شده یا ظرفیت Basic تکمیل شده باشد، کل بیت ناموجود می‌شود
  const isBeatUnavailable = isBeatExclusivelySold || isBasicSoldOut;

  return (
    <div dir="rtl" className="mx-auto max-w-5xl space-y-8 pb-10 text-white">
      {/* Back Button */}
      <Link
        to="/artist/beats"
        className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-indigo-400"
      >
        <ArrowRight size={17} />
        بازگشت به جست‌وجوی بیت‌ها
      </Link>

      {/* Beat Header */}
      <section className="grid grid-cols-1 gap-8 rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-2xl shadow-black/25 lg:grid-cols-2 lg:p-8">
        {/* Cover */}
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d14]">
          {beat.cover_image_url ? (
            <img
              src={beat.cover_image_url}
              alt={beat.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-500/15 to-cyan-500/10">
              <Music2 size={90} className="text-gray-700" />
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={isFavoriteLoading}
            title={
              isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
            }
            className={`absolute left-4 top-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 backdrop-blur-md transition disabled:opacity-50 ${
              isFavorite
                ? "bg-pink-500 text-white shadow-lg shadow-pink-500/30"
                : "bg-black/60 text-white hover:bg-pink-500"
            }`}
          >
            {isFavoriteLoading ? (
              <RefreshCw size={20} className="animate-spin" />
            ) : (
              <Heart size={21} fill={isFavorite ? "currentColor" : "none"} />
            )}
          </button>

          <button
            type="button"
            onClick={togglePreview}
            disabled={!beat.preview_audio_url}
            className="absolute bottom-4 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-l from-indigo-600 to-blue-600 text-white shadow-xl shadow-indigo-600/35 transition hover:scale-105 disabled:opacity-40"
          >
            {isPlaying ? (
              <Pause size={24} fill="currentColor" />
            ) : (
              <Play size={24} fill="currentColor" className="mr-0.5" />
            )}
          </button>
        </div>

        {/* Main Information */}
        <div className="flex flex-col justify-center">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
              {beat.genre_name}
            </span>

            {isBeatExclusivelySold && (
              <span className="rounded-full border border-purple-500/30 bg-purple-500/15 px-3.5 py-1 text-xs font-semibold text-purple-300">
                فروخته شده به صورت انحصاری
              </span>
            )}

            {!isBeatExclusivelySold && isBasicSoldOut && (
              <span className="rounded-full border border-red-500/30 bg-red-500/15 px-3.5 py-1 text-xs font-semibold text-red-300">
                اتمام موجودی لایسنس Basic
              </span>
            )}
          </div>

          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
            {beat.title}
          </h1>

          <p className="mt-2.5 text-sm text-gray-400">
            تهیه‌کننده:{" "}
            <span className="font-semibold text-gray-200">
              {beat.producer_name}
            </span>
          </p>

          {favoriteError && (
            <p className="mt-2 text-xs text-red-400">{favoriteError}</p>
          )}

          <div className="mt-7 grid grid-cols-2 gap-3.5">
            <div className="rounded-2xl border border-white/10 bg-[#0b0d14]/80 p-4">
              <AudioLines className="mb-2 text-indigo-400" size={20} />
              <p className="text-xs text-gray-500">BPM</p>
              <p className="mt-1 text-lg font-extrabold text-white">
                {beat.bpm}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0b0d14]/80 p-4">
              <Disc3 className="mb-2 text-cyan-400" size={20} />
              <p className="text-xs text-gray-500">گام موسیقی</p>
              <p className="mt-1 text-lg font-extrabold text-white">
                {beat.musical_key || "نامشخص"}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0b0d14]/80 p-4">
              <Music2 className="mb-2 text-purple-400" size={20} />
              <p className="text-xs text-gray-500">زیرژانر</p>
              <p className="mt-1 text-sm font-bold text-white">
                {beat.subgenre_name || "نامشخص"}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0b0d14]/80 p-4">
              <Clock3 className="mb-2 text-amber-400" size={20} />
              <p className="text-xs text-gray-500">تاریخ انتشار</p>
              <p className="mt-1 text-sm font-bold text-white">
                {new Date(beat.created_at).toLocaleDateString("fa-IR")}
              </p>
            </div>
          </div>

          {/* نمایش وضعیت موجودی لایسنس Basic */}
          {basicLicense && basicMaxSales !== null && !isBeatExclusivelySold && (
            <div className="mt-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/[0.07] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-bold text-indigo-200">
                  <Layers size={15} className="text-indigo-400" />
                  موجودی لایسنس Basic
                </span>

                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    (basicRemaining ?? 0) > 1
                      ? "bg-emerald-500/15 text-emerald-300"
                      : basicRemaining === 1
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-red-500/15 text-red-300"
                  }`}
                >
                  {(basicRemaining ?? 0) > 0
                    ? `${basicRemaining?.toLocaleString("fa-IR")} عدد باقی‌مانده`
                    : "ناموجود"}
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-indigo-500 to-cyan-400 transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (basicSoldCount / basicMaxSales) * 100)}%`,
                  }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-gray-400">
                <span>
                  خریداری‌شده تا الان:{" "}
                  <strong className="text-white">
                    {basicSoldCount.toLocaleString("fa-IR")}
                  </strong>{" "}
                  از {basicMaxSales.toLocaleString("fa-IR")}
                </span>

                <span>
                  باقی‌مانده:{" "}
                  <strong className="text-indigo-300">
                    {basicRemaining?.toLocaleString("fa-IR")}
                  </strong>
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Description */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
        <h2 className="text-base font-bold text-white">درباره این بیت</h2>

        <p className="mt-3 whitespace-pre-line text-sm leading-8 text-gray-400">
          {beat.description || "توضیحی برای این بیت ثبت نشده است."}
        </p>

        {beat.moods.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {beat.moods.map((mood) => (
              <span
                key={mood.id}
                className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-200"
              >
                {mood.name}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Licenses */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
        <h2 className="mb-5 text-base font-bold text-white">
          لایسنس‌های قابل خرید
        </h2>

        {beat.licenses.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0b0d14]/60 p-6 text-sm text-gray-400">
            در حال حاضر لایسنسی برای این بیت ثبت نشده است.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {beat.licenses.map((license) => {
                const label = license.license_name || license.name || "";
                const isExclusive =
                  license.is_exclusive ||
                  label.trim().toLowerCase() === "exclusive";

                const maxSales = license.max_sales ?? null;
                const soldCount = license.sold_count ?? 0;
                const remainingCount =
                  maxSales !== null ? Math.max(0, maxSales - soldCount) : null;

                // اگر کل بیت غیرقابل خرید شده باشد یا ظرفیت این لایسنس تمام شده باشد
                const isSoldOut =
                  isBeatUnavailable ||
                  (maxSales !== null && soldCount >= maxSales);

                const isSelected = selectedLicenseId === license.id;

                return (
                  <button
                    key={license.id}
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => {
                      if (isSoldOut) return;
                      setSelectedLicenseId(license.id);
                      setCartMessage("");
                      setCartError("");
                    }}
                    className={`rounded-2xl border p-5 text-right transition ${
                      isSoldOut
                        ? "cursor-not-allowed border-white/10 bg-[#0b0d14]/40 opacity-55"
                        : isSelected
                          ? isExclusive
                            ? "border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/10"
                            : "border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10"
                          : "border-white/10 bg-[#0b0d14]/80 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {isExclusive ? (
                          <Crown size={18} className="text-amber-400" />
                        ) : (
                          <Sparkles size={18} className="text-indigo-400" />
                        )}
                        <h3 className="font-bold text-white">{label}</h3>
                      </div>

                      {isSoldOut ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-gray-300">
                          <Lock size={12} />
                          ناموجود
                        </span>
                      ) : (
                        isSelected && (
                          <CheckCircle2
                            size={20}
                            className={`shrink-0 ${
                              isExclusive ? "text-amber-400" : "text-indigo-400"
                            }`}
                          />
                        )
                      )}
                    </div>

                    <p
                      className={`mt-4 text-2xl font-extrabold ${
                        isExclusive ? "text-amber-300" : "text-indigo-300"
                      }`}
                    >
                      {Number(license.price).toLocaleString("fa-IR")}
                      <span className="mr-1.5 text-xs font-normal text-gray-400">
                        تومان
                      </span>
                    </p>

                    <div className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-4 text-xs text-gray-400">
                      {!isExclusive && maxSales !== null && (
                        <>
                          <p>
                            تعداد خریداری‌شده:{" "}
                            <span className="font-semibold text-white">
                              {soldCount.toLocaleString("fa-IR")} عدد
                            </span>
                          </p>

                          <p>
                            ظرفیت باقی‌مانده:{" "}
                            <span
                              className={`font-semibold ${
                                (remainingCount ?? 0) > 0
                                  ? "text-emerald-400"
                                  : "text-red-400"
                              }`}
                            >
                              {remainingCount?.toLocaleString("fa-IR")} از{" "}
                              {maxSales.toLocaleString("fa-IR")} عدد
                            </span>
                          </p>
                        </>
                      )}

                      <p>
                        محدودیت استفاده:{" "}
                        <span className="text-gray-200">
                          {license.usage_limit?.toLocaleString("fa-IR") ??
                            "نامحدود"}
                        </span>
                      </p>

                      <p>
                        محدودیت انتشار:{" "}
                        <span className="text-gray-200">
                          {license.distribution_limit?.toLocaleString(
                            "fa-IR",
                          ) ?? "نامحدود"}
                        </span>
                      </p>

                      <p>
                        استفاده تجاری:{" "}
                        <span className="text-gray-200">
                          {license.allows_commercial_use ? "مجاز" : "غیرمجاز"}
                        </span>
                      </p>

                      <p>
                        Content ID:{" "}
                        <span className="text-gray-200">
                          {license.allows_content_id ? "مجاز" : "غیرمجاز"}
                        </span>
                      </p>

                      <p>
                        نوع واگذاری:{" "}
                        <span className="text-gray-200">
                          {isExclusive
                            ? "انحصاری (Exclusive)"
                            : "غیراختصاصی (Basic)"}
                        </span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {!isBeatUnavailable && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!selectedLicenseId || isAddingToCart}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingCart size={19} />
                  {isAddingToCart ? "در حال افزودن..." : "افزودن به سبد خرید"}
                </button>

                {cartMessage && (
                  <p className="mt-3 text-center text-xs font-medium text-emerald-400">
                    {cartMessage}
                  </p>
                )}

                {cartError && (
                  <p className="mt-3 text-center text-xs font-medium text-red-400">
                    {cartError}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <audio
        ref={audioRef}
        src={beat.preview_audio_url}
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* Reviews Section */}
      <ReviewsSection beatId={beat.id} />
    </div>
  );
};

export default BeatDetailsPage;