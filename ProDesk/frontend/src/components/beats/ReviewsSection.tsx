
import { useCallback, useEffect, useState } from "react";
import {
  Star,
  MessageSquare,
  Loader2,
  Trash2,
  Pencil,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getBeatReviews,
  deleteReview,
  type BeatReview,
  type BeatRatingSummary,
} from "../../services/review.service";

import ReviewForm from "./ReviewForm";

interface ReviewsSectionProps {
  beatId: string;
}

const ReviewsSection = ({ beatId }: ReviewsSectionProps) => {
  const { user } = useAuth();

  const [reviews, setReviews] = useState<BeatReview[]>([]);
  const [summary, setSummary] = useState<BeatRatingSummary>({
    average_rating: 0,
    total_reviews: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [editing, setEditing] = useState(false);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getBeatReviews(beatId);

      setReviews(data.reviews);
      setSummary(data.summary);
    } catch {
      setError("دریافت نظرات با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  }, [beatId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const myReview =
    user?.role === "artist"
      ? reviews.find((review) => review.artist_id === user.id) ?? null
      : null;

  const handleDelete = async () => {
    if (!myReview) return;

    const confirmed = window.confirm(
      "آیا از حذف نظر خود اطمینان دارید؟",
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteReview(myReview.id);

      setEditing(false);
      await fetchReviews();
    } catch {
      setDeleteError("حذف نظر با خطا مواجه شد.");
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(date));

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-1" dir="ltr">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={15}
          className={
            index < rating
              ? "fill-cyan-400 text-cyan-400"
              : "text-zinc-600"
          }
        />
      ))}
    </div>
  );

  return (
    <section className="mt-10">
      {/* Reviews Header */}
      <div className="mb-7 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">
            نظرات و امتیاز کاربران
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            تجربه هنرمندان از این بیت
          </p>
        </div>

        <div className="flex items-center gap-2 text-cyan-400">
          <MessageSquare size={20} />

          <span className="text-sm font-medium">
            {summary.total_reviews} نظر
          </span>
        </div>
      </div>

      {/* Rating Summary */}
      <div className="mb-7 flex flex-wrap items-center gap-4 rounded-xl border border-white/5 bg-[#111318] p-5">
        <div className="text-4xl font-bold text-white">
          {Number(summary.average_rating).toFixed(1)}
        </div>

        <div>
          {renderStars(Math.round(Number(summary.average_rating)))}

          <p className="mt-2 text-sm text-zinc-400">
            بر اساس {summary.total_reviews} نظر
          </p>
        </div>
      </div>

      {/* My Review Actions */}
      {myReview && !editing && (
        <div className="mb-6 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-white">
                نظر شما برای این بیت ثبت شده است.
              </p>

              <p className="mt-1 text-sm text-zinc-400">
                می‌توانید نظر خود را ویرایش یا حذف کنید.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 transition hover:border-cyan-400 hover:text-cyan-400"
              >
                <Pencil size={15} />
                ویرایش
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}

                حذف
              </button>
            </div>
          </div>

          {deleteError && (
            <p className="mt-3 text-sm text-red-400">
              {deleteError}
            </p>
          )}
        </div>
      )}

      {/* Review Form */}
      {user?.role === "artist" && (!myReview || editing) && (
        <div className="mb-8">
          <ReviewForm
            beatId={beatId}
            existingReview={editing ? myReview : null}
            onSuccess={async () => {
              setEditing(false);
              await fetchReviews();
            }}
          />

          {editing && (
            <button
              onClick={() => setEditing(false)}
              className="mt-3 text-sm text-zinc-400 transition hover:text-white"
            >
              انصراف از ویرایش
            </button>
          )}
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2
            className="animate-spin text-cyan-400"
            size={28}
          />
        </div>
      ) : error ? (
        <p className="py-8 text-center text-sm text-red-400">
          {error}
        </p>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-[#111318] py-10 text-center">
          <MessageSquare
            className="mx-auto mb-3 text-zinc-600"
            size={32}
          />

          <p className="text-zinc-300">
            هنوز نظری برای این بیت ثبت نشده.
          </p>

          <p className="mt-2 text-sm text-zinc-500">
            اولین نفری باش که تجربه‌اش رو به اشتراک می‌ذاره.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-xl border border-white/5 bg-[#111318] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">
                    {review.artist_name}
                  </h3>

                  <p className="mt-1 text-xs text-zinc-500">
                    {formatDate(review.created_at)}
                  </p>
                </div>

                {renderStars(review.rating)}
              </div>

              {review.comment && (
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-zinc-300">
                  {review.comment}
                </p>
              )}

              {review.artist_id === user?.id && (
                <p className="mt-3 text-xs text-cyan-400">
                  نظر شما
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default ReviewsSection;
