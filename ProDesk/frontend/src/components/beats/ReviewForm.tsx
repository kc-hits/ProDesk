import { useEffect, useState } from "react";
import { Star, Send, Loader2 } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  createReview,
  updateReview,
  type BeatReview,
} from "../../services/review.service";

interface ReviewFormProps {
  beatId: string;
  existingReview: BeatReview | null;
  onSuccess: () => void;
}

const ReviewForm = ({ beatId, existingReview, onSuccess }: ReviewFormProps) => {
  const { user, isLoading: authLoading } = useAuth();
  console.log("Review Form Auth:", {
    user,
    authLoading,
  });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setRating(existingReview?.rating ?? 0);
    setComment(existingReview?.comment ?? "");
    setError("");
    setSuccess("");
  }, [existingReview]);

  if (authLoading) return null;

  if (!user || user.role !== "artist") {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (rating < 1 || rating > 5) {
      setError("لطفاً امتیاز خود را انتخاب کنید.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const data = {
        rating,
        comment: comment.trim() || null,
      };

      if (existingReview) {
        await updateReview(existingReview.id, data);
        setSuccess("نظر شما با موفقیت ویرایش شد.");
      } else {
        await createReview(beatId, data);
        setSuccess("نظر شما با موفقیت ثبت شد.");
      }

      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || "ثبت نظر با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-[#111318] p-5 sm:p-7">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-white">
          {existingReview ? "ویرایش نظر شما" : "نظر شما درباره این بیت"}
        </h3>

        <p className="mt-2 text-sm text-zinc-400">
          تجربه خودت رو با دیگر هنرمندان به اشتراک بذار.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label className="mb-3 block text-sm font-medium text-zinc-300">
            امتیاز شما
          </label>

          <div className="flex items-center gap-2" dir="ltr">
            {Array.from({ length: 5 }, (_, index) => {
              const value = index + 1;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHoverRating(value)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="transition-transform hover:scale-110"
                  aria-label={`${value} stars`}
                >
                  <Star
                    size={30}
                    className={
                      value <= (hoverRating || rating)
                        ? "fill-cyan-400 text-cyan-400"
                        : "text-zinc-600"
                    }
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-6">
          <label
            htmlFor="review-comment"
            className="mb-2 block text-sm font-medium text-zinc-300"
          >
            متن نظر
          </label>

          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={2000}
            rows={4}
            placeholder="نظرت درباره کیفیت، ملودی و فضای این بیت رو بنویس..."
            className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0d11] p-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-cyan-500"
          />

          <p className="mt-2 text-left text-xs text-zinc-500" dir="ltr">
            {comment.length}/2000
          </p>
        </div>

        {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

        {success && <p className="mb-4 text-sm text-cyan-400">{success}</p>}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-zinc-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Send size={18} />
          )}

          {existingReview ? "ذخیره تغییرات" : "ثبت نظر"}
        </button>
      </form>
    </section>
  );
};

export default ReviewForm;
