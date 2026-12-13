import { useEffect, useState } from "react";
import {
  Star,
  MessageCircle,
  Music2,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
  Flag,
  X,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquareText,
  RefreshCw,
} from "lucide-react";

import { createReviewReport } from "../../services/review-report.service";
import {
  getProducerReviews,
  type ProducerReview,
} from "../../services/producer-review.service";

const ReviewsPage = () => {
  const [reviews, setReviews] = useState<ProducerReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState("");

  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");

  const fetchReviews = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
        setRefreshError("");
      } else {
        setIsLoading(true);
        setError("");
      }

      const data = await getProducerReviews();
      setReviews(data);
    } catch (error) {
      console.error("Fetch producer reviews error:", error);

      if (isRefresh) {
        setRefreshError("به‌روزرسانی نظرات با خطا مواجه شد.");
      } else {
        setError("دریافت نظرات با خطا مواجه شد.");
      }
    } finally {
      if (isRefresh) {
        setIsRefreshing(false);
      } else {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    void fetchReviews();
  }, []);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /
        reviews.length
      : 0;

  const handleReport = async (reviewId: string) => {
    if (!reportReason) {
      setReportError("لطفاً دلیل گزارش را انتخاب کنید.");
      return;
    }

    try {
      setReportLoading(true);
      setReportError("");

      await createReviewReport(reviewId, {
        reason: reportReason,
        description: reportDescription.trim() || null,
      });

      setReviews((previousReviews) =>
        previousReviews.map((review) =>
          review.id === reviewId
            ? {
                ...review,
                report_status: "pending",
                report_admin_note: null,
              }
            : review,
        ),
      );

      setSelectedReportId(null);
      setReportReason("");
      setReportDescription("");
    } catch (error) {
      console.error("Create review report error:", error);
      setReportError("ثبت گزارش با خطا مواجه شد.");
    } finally {
      setReportLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-indigo-500" size={34} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle size={36} className="text-red-400" />
        <p className="text-sm text-gray-400">{error}</p>

        <button
          onClick={() => void fetchReviews()}
          className="rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            نظرات دریافتی
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            بازخورد هنرمندان درباره بیت‌هایی که منتشر کرده‌اید.
          </p>
        </div>

        <button
          onClick={() => void fetchReviews(true)}
          disabled={isRefreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isRefreshing ? "animate-spin" : ""}
          />
          {isRefreshing ? "در حال به‌روزرسانی..." : "به‌روزرسانی نظرات"}
        </button>
      </div>

      {refreshError && (
        <p className="flex items-center gap-2 text-sm text-red-400">
          <AlertCircle size={16} />
          {refreshError}
        </p>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <MessageCircle size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-400">تعداد نظرات</p>
              <p className="mt-1 text-2xl font-extrabold text-white">
                {reviews.length.toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
              <Star size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-400">میانگین امتیاز</p>
              <p className="mt-1 text-2xl font-extrabold text-white">
                {averageRating.toLocaleString("fa-IR", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}{" "}
                <span className="mr-1 text-xs font-normal text-gray-500">
                  از ۵
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-white">آخرین نظرات</h2>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] px-5 py-16 text-center">
            <MessageCircle size={40} className="mx-auto text-gray-600" />
            <h3 className="mt-4 text-base font-bold text-white">
              هنوز نظری دریافت نکرده‌اید
            </h3>
            <p className="mt-1.5 text-sm text-gray-500">
              وقتی هنرمندان برای بیت‌های شما نظر ثبت کنند، اینجا نمایش داده
              می‌شود.
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 transition hover:border-indigo-500/30"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                    <Music2 size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-white">
                      {review.beat_title}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-400">
                      توسط {review.artist_name}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 rounded-xl border border-white/[0.06] bg-[#0b0d14]/80 px-3 py-1.5">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={15}
                      className={
                        index < Number(review.rating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-700"
                      }
                    />
                  ))}
                  <span className="mr-1.5 text-xs font-bold text-white">
                    {Number(review.rating).toLocaleString("fa-IR")}
                  </span>
                </div>
              </div>

              {review.comment && (
                <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <p className="text-sm leading-7 text-gray-300">
                    {review.comment}
                  </p>
                </div>
              )}

              {review.comment && (
                <div className="mt-4 space-y-3">
                  {review.report_status === "pending" ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-amber-400">
                      <Clock size={15} />
                      گزارش در انتظار بررسی ادمین است.
                    </p>
                  ) : review.report_status === "approved" ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                      <CheckCircle2 size={15} />
                      گزارش توسط ادمین تأیید شد.
                    </p>
                  ) : review.report_status === "rejected" ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-gray-400">
                      <XCircle size={15} />
                      گزارش توسط ادمین رد شد.
                    </p>
                  ) : (
                    <>
                      {selectedReportId !== review.id ? (
                        <button
                          onClick={() => {
                            setSelectedReportId(review.id);
                            setReportError("");
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 transition hover:text-red-300"
                        >
                          <Flag size={14} />
                          گزارش این نظر
                        </button>
                      ) : (
                        <div className="space-y-4 rounded-xl border border-white/10 bg-[#0b0d14]/80 p-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-white">
                              گزارش نظر
                            </h4>
                            <button
                              onClick={() => {
                                setSelectedReportId(null);
                                setReportError("");
                              }}
                              className="text-gray-400 hover:text-white"
                            >
                              <X size={17} />
                            </button>
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold text-gray-300">
                              دلیل گزارش
                            </label>
                            <select
                              value={reportReason}
                              onChange={(e) => setReportReason(e.target.value)}
                              className="w-full rounded-xl border border-white/10 bg-[#121520] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                            >
                              <option value="">انتخاب دلیل</option>
                              <option value="توهین و بی‌احترامی">
                                توهین و بی‌احترامی
                              </option>
                              <option value="اسپم و تبلیغات">
                                اسپم و تبلیغات
                              </option>
                              <option value="محتوای نامرتبط">
                                محتوای نامرتبط
                              </option>
                              <option value="محتوای نامناسب">
                                محتوای نامناسب
                              </option>
                              <option value="سایر">سایر</option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-semibold text-gray-300">
                              توضیحات تکمیلی (اختیاری)
                            </label>
                            <textarea
                              value={reportDescription}
                              onChange={(e) =>
                                setReportDescription(e.target.value)
                              }
                              maxLength={1000}
                              rows={3}
                              placeholder="دلیل خود را بیشتر توضیح دهید..."
                              className="w-full resize-none rounded-xl border border-white/10 bg-[#121520] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500"
                            />
                          </div>

                          {reportError && (
                            <p className="text-xs text-red-400">
                              {reportError}
                            </p>
                          )}

                          <button
                            onClick={() => handleReport(review.id)}
                            disabled={reportLoading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500/90 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {reportLoading ? (
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Send size={15} />
                            )}
                            ثبت گزارش
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {/* Admin response */}
                  {review.report_admin_note && (
                    <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-4">
                      <div className="mb-1.5 flex items-center gap-2 text-xs font-bold text-indigo-300">
                        <MessageSquareText size={15} />
                        پاسخ ادمین
                      </div>
                      <p className="whitespace-pre-wrap text-xs leading-6 text-gray-300">
                        {review.report_admin_note}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-500">
                <CalendarDays size={14} />
                <span>
                  {new Date(review.created_at).toLocaleDateString("fa-IR")}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewsPage;