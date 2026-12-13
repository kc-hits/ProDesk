import { useEffect, useState } from "react";
import { Heart, RefreshCw, Music2, Trash2, Clock3, Gauge } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getMyFavorites,
  removeFavorite,
  type Favorite,
} from "../../services/favorite.service";

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchFavorites = async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getMyFavorites();
      setFavorites(data);
    } catch (err) {
      console.error("Fetch favorites error:", err);
      setError("دریافت علاقه‌مندی‌ها با خطا مواجه شد.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleRemove = async (beatId: string) => {
    try {
      setRemovingId(beatId);

      await removeFavorite(beatId);

      setFavorites((prev) =>
        prev.filter((favorite) => favorite.beat_id !== beatId),
      );
    } catch (err) {
      console.error("Remove favorite error:", err);
      setError("حذف بیت از علاقه‌مندی‌ها انجام نشد.");
    } finally {
      setRemovingId(null);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("fa-IR");

  return (
    <div dir="rtl" className="space-y-8 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            علاقه‌مندی‌های من
          </h1>

          <p className="mt-1.5 text-sm text-gray-400">
            بیت‌هایی که برای دسترسی سریع‌تر ذخیره کرده‌ای.
          </p>
        </div>

        <button
          onClick={fetchFavorites}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white disabled:opacity-50"
        >
          <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      {/* Count */}
      {!isLoading && !error && (
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
              <Heart size={21} />
            </div>

            <div>
              <p className="text-xs text-gray-400">تعداد بیت‌های ذخیره‌شده</p>

              <p className="mt-1 text-2xl font-extrabold text-white">
                {favorites.length.toLocaleString("fa-IR")}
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
            <p className="text-sm text-gray-400">
              در حال دریافت علاقه‌مندی‌ها...
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="flex min-h-[250px] flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/25 bg-red-500/10 p-6 text-center">
          <p className="text-sm text-red-300">{error}</p>

          <button
            onClick={fetchFavorites}
            className="rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && favorites.length === 0 && (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] px-5 text-center shadow-xl shadow-black/20">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
            <Heart size={28} />
          </div>

          <h2 className="mt-5 text-base font-bold text-white">
            هنوز بیتی ذخیره نکرده‌ای
          </h2>

          <p className="mt-2 max-w-md text-sm leading-7 text-gray-400">
            از صفحه بیت‌ها می‌توانی بیت‌های مورد علاقه‌ات را ذخیره کنی تا بعداً
            راحت‌تر به آن‌ها دسترسی داشته باشی.
          </p>
        </div>
      )}

      {/* Favorites List */}
      {!isLoading && !error && favorites.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {favorites.map((favorite) => (
            <div
              key={favorite.favorite_id}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-xl shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/35"
            >
              {/* Cover */}
              <div className="relative aspect-[16/10] overflow-hidden bg-[#0b0d14]">
                <Link
                  to={`/artist/beats/${favorite.beat_id}`}
                  className="absolute inset-0 z-0 block overflow-hidden"
                >
                  {favorite.cover_image_url ? (
                    <img
                      src={favorite.cover_image_url}
                      alt={favorite.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-500/10 to-cyan-500/5 text-gray-700">
                      <Music2 size={42} />
                    </div>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={() => handleRemove(favorite.beat_id)}
                  disabled={removingId === favorite.beat_id}
                  title="حذف از علاقه‌مندی‌ها"
                  className="absolute left-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/65 text-red-400 backdrop-blur-md transition hover:bg-red-500 hover:text-white disabled:opacity-50"
                >
                  {removingId === favorite.beat_id ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>

              {/* Information */}
              <div className="space-y-4 p-5">
                <div>
                  <Link
                    to={`/artist/beats/${favorite.beat_id}`}
                    className="block truncate text-base font-bold text-white transition group-hover:text-indigo-300"
                  >
                    {favorite.title}
                  </Link>

                  <p className="mt-1 text-xs text-gray-400">
                    تهیه‌کننده: {favorite.producer_name}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1">
                    <Gauge size={14} className="text-indigo-400" />
                    {favorite.bpm.toLocaleString("fa-IR")} BPM
                  </span>

                  {favorite.musical_key && (
                    <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1">
                      <Music2 size={14} className="text-cyan-400" />
                      {favorite.musical_key}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.08] pt-3.5">
                  <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock3 size={14} />
                    {formatDate(favorite.favorited_at)}
                  </span>

                  <span className="rounded-full border border-pink-500/25 bg-pink-500/10 px-2.5 py-0.5 text-[11px] font-medium text-pink-300">
                    ذخیره‌شده
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;