import { useEffect, useState } from "react";
import { Star, MessageSquare, RefreshCw, CalendarDays } from "lucide-react";

import { getMyReviews, type ArtistReview } from "../../services/review.service";

const ReviewsPage = () => {
  const [reviews, setReviews] = useState<ArtistReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getMyReviews();
      setReviews(data);
    } catch (err) {
      console.error("Fetch reviews error:", err);
      setError("دریافت نظرات با خطا مواجه شد.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("fa-IR");
  };

  return (
    <div dir="rtl" className="space-y-8 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            نظرات من
          </h1>

          <p className="mt-1.5 text-sm text-gray-400">
            نظرات و امتیازهایی که برای بیت‌ها ثبت کرده‌ای.
          </p>
        </div>

        <button
          onClick={fetchReviews}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white disabled:opacity-50"
        >
          <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      {/* Review Count */}
      {!isLoading && !error && (
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <MessageSquare size={21} />
            </div>

            <div>
              <p className="text-xs text-gray-400">تعداد نظرات ثبت‌شده</p>

              <p className="mt-1 text-2xl font-extrabold text-white">
                {reviews.length.toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a]">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw size={28} className="animate-spin text-indigo-400" />
            <p className="text-sm text-gray-400">در حال دریافت نظرات...</p>
          </div>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="flex min-h-[250px] flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/25 bg-red-500/10 p-6 text-center">
          <p className="text-sm text-red-300">{error}</p>

          <button
            onClick={fetchReviews}
            className="rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && reviews.length === 0 && (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] px-5 text-center shadow-xl shadow-black/20">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
            <MessageSquare size={28} />
          </div>

          <h2 className="mt-5 text-base font-bold text-white">
            هنوز نظری ثبت نکرده‌ای
          </h2>

          <p className="mt-2 max-w-md text-sm leading-7 text-gray-400">
            بعد از ثبت نظر برای بیت‌های مورد علاقه‌ات، می‌توانی آن‌ها را از این
            قسمت مدیریت کنی.
          </p>
        </div>
      )}

      {/* Reviews List */}
      {!isLoading && !error && reviews.length > 0 && (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20 transition hover:border-indigo-500/30 sm:p-6"
            >
              <div className="flex flex-col gap-5 sm:flex-row">
                {/* Beat Image */}
                <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0b0d14] sm:w-24">
                  {review.beat_cover_image ? (
                    <img
                      src={review.beat_cover_image}
                      alt={review.beat_title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-700">
                      <MessageSquare size={28} />
                    </div>
                  )}
                </div>

                {/* Review Information */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {review.beat_title}
                      </h3>

                      <p className="mt-1 text-xs text-gray-400">
                        تهیه‌کننده: {review.producer_name}
                      </p>
                    </div>

                    <span className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0b0d14]/80 px-3 py-1 text-xs text-gray-400">
                      <CalendarDays size={13} />
                      {formatDate(review.created_at)}
                    </span>
                  </div>

                  {/* Rating */}
                  <div className="mt-3.5 flex items-center gap-1">
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        size={15}
                        className={
                          index < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-700"
                        }
                      />
                    ))}

                    <span className="mr-2 text-xs font-semibold text-gray-400">
                      {review.rating.toLocaleString("fa-IR")} از ۵
                    </span>
                  </div>

                  {/* Comment */}
                  <div className="mt-3 rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-3.5">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-300">
                      {review.comment || "بدون متن"}
                    </p>
                  </div>

                  {/* Status */}
                  <div className="mt-4">
                    <span
                      className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${
                        review.status === "published"
                          ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                          : review.status === "hidden"
                            ? "border-amber-500/25 bg-amber-500/10 text-amber-300"
                            : "border-red-500/25 bg-red-500/10 text-red-300"
                      }`}
                    >
                      {review.status === "published"
                        ? "منتشر شده"
                        : review.status === "hidden"
                          ? "مخفی شده"
                          : "حذف شده"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewsPage;