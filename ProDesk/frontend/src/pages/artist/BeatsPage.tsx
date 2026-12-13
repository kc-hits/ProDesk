import { useEffect, useMemo, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Music2,
  AudioLines,
  Disc3,
  ArrowLeft,
  RefreshCw,
  SlidersHorizontal,
  X,
  Heart,
  Play,
  Pause,
} from "lucide-react";
import {
  addFavorite,
  removeFavorite,
  getMyFavorites,
} from "../../services/favorite.service";
import { getBeats, type Beat } from "../../services/beat.service";
import { getErrorMessage } from "../../utils/error";

type SortOption = "newest" | "price-low" | "price-high";

const BeatsPage = () => {
  const [beats, setBeats] = useState<Beat[]>([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoriteLoadingId, setFavoriteLoadingId] = useState<string | null>(
    null,
  );
  const [favoriteError, setFavoriteError] = useState("");
  const [activeBeatId, setActiveBeatId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePreview = async (beat: Beat) => {
    const audio = audioRef.current;
    if (!audio || !beat.preview_audio_url) return;

    if (activeBeatId === beat.id && !audio.paused) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      audio.pause();

      if (activeBeatId !== beat.id) {
        audio.src = beat.preview_audio_url;
        audio.load();
      }

      await audio.play();

      setActiveBeatId(beat.id);
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setActiveBeatId(null);
    }
  };

  useEffect(() => {
    const fetchBeats = async () => {
      try {
        setIsLoading(true);
        setError("");

        const data = await getBeats();
        setBeats(data);
      } catch (error: unknown) {
        setError(getErrorMessage(error, "دریافت بیت‌ها با خطا مواجه شد."));
      } finally {
        setIsLoading(false);
      }
    };

    const fetchFavorites = async () => {
      try {
        const data = await getMyFavorites();
        setFavoriteIds(data.map((favorite) => favorite.beat_id));
      } catch (error) {
        console.error("Fetch favorites error:", error);
      }
    };

    fetchBeats();
    fetchFavorites();
  }, []);

  const genres = useMemo(
    () => [...new Set(beats.map((beat) => beat.genre_name))],
    [beats],
  );

  const getMinimumPrice = (beat: Beat) => {
    if (!beat.licenses.length) return null;
    return Math.min(...beat.licenses.map((license) => Number(license.price)));
  };

  const formatPrice = (price: number) => price.toLocaleString("fa-IR");

  const filteredBeats = useMemo(() => {
    let result = [...beats];

    if (search.trim()) {
      const query = search.trim().toLowerCase();

      result = result.filter(
        (beat) =>
          beat.title.toLowerCase().includes(query) ||
          beat.producer_name.toLowerCase().includes(query),
      );
    }

    if (selectedGenre !== "all") {
      result = result.filter((beat) => beat.genre_name === selectedGenre);
    }

    if (sortBy === "price-low") {
      result.sort(
        (a, b) =>
          (getMinimumPrice(a) ?? Infinity) - (getMinimumPrice(b) ?? Infinity),
      );
    } else if (sortBy === "price-high") {
      result.sort(
        (a, b) =>
          (getMinimumPrice(b) ?? -Infinity) - (getMinimumPrice(a) ?? -Infinity),
      );
    } else {
      result.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    }

    return result;
  }, [beats, search, selectedGenre, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setSelectedGenre("all");
    setSortBy("newest");
  };

  const handleToggleFavorite = async (beatId: string) => {
    try {
      setFavoriteLoadingId(beatId);
      setFavoriteError("");

      const isFavorite = favoriteIds.includes(beatId);

      if (isFavorite) {
        await removeFavorite(beatId);
        setFavoriteIds((prev) => prev.filter((id) => id !== beatId));

        setBeats((prev) =>
          prev.map((beat) =>
            beat.id === beatId
              ? {
                  ...beat,
                  favorite_count: Math.max(
                    0,
                    (Number(beat.favorite_count) || 0) - 1,
                  ),
                }
              : beat,
          ),
        );
      } else {
        await addFavorite(beatId);
        setFavoriteIds((prev) => [...prev, beatId]);

        setBeats((prev) =>
          prev.map((beat) =>
            beat.id === beatId
              ? {
                  ...beat,
                  favorite_count: (Number(beat.favorite_count) || 0) + 1,
                }
              : beat,
          ),
        );
      }
    } catch (error: unknown) {
      setFavoriteError(
        getErrorMessage(error, "تغییر وضعیت علاقه‌مندی انجام نشد."),
      );
    } finally {
      setFavoriteLoadingId(null);
    }
  };

  return (
    <div dir="rtl" className="space-y-8 text-white">
      {/* Header */}
      <section className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
            <Music2 size={24} />
          </div>

          <div>
            <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
              جست‌وجوی بیت‌ها
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              بیت مناسب پروژه موسیقی خودت رو پیدا کن و پیش‌نمایش‌ها رو بشنو.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal size={17} className="text-indigo-400" />
          <h2 className="text-sm font-bold text-white">جست‌وجو و فیلتر</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative md:col-span-1">
            <Search
              size={18}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="نام بیت یا تهیه‌کننده..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 py-3 pl-4 pr-11 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <select
            value={selectedGenre}
            onChange={(event) => setSelectedGenre(event.target.value)}
            className="rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-gray-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="all">تمام ژانرها</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            className="rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-gray-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="newest">جدیدترین</option>
            <option value="price-low">ارزان‌ترین</option>
            <option value="price-high">گران‌ترین</option>
          </select>
        </div>

        {(search || selectedGenre !== "all" || sortBy !== "newest") && (
          <button
            onClick={clearFilters}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition hover:text-indigo-400"
          >
            <X size={14} />
            پاک کردن فیلترها
          </button>
        )}
      </section>

      {/* Results */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">بیت‌های موجود</h2>
            {favoriteError && (
              <p className="mt-1 text-xs text-red-400">{favoriteError}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              {filteredBeats.length.toLocaleString("fa-IR")} بیت پیدا شد
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a]">
            <RefreshCw size={28} className="animate-spin text-indigo-400" />
            <p className="text-sm text-gray-400">در حال دریافت بیت‌ها...</p>
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/25 bg-red-500/10 px-5 text-center">
            <p className="text-sm text-red-300">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="rounded-xl border border-white/10 bg-[#121520] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
            >
              تلاش مجدد
            </button>
          </div>
        ) : filteredBeats.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] text-center">
            <Music2 size={40} className="mb-4 text-gray-600" />
            <h3 className="font-bold text-white">بیتی پیدا نشد</h3>
            <p className="mt-1.5 text-sm text-gray-500">
              عبارت جست‌وجو یا فیلترها رو تغییر بده.
            </p>

            <button
              onClick={clearFilters}
              className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              پاک کردن فیلترها
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredBeats.map((beat) => {
              const minimumPrice = getMinimumPrice(beat);

              return (
                <article
                  key={beat.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-xl shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/35"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0b0d14]">
                    {beat.cover_image_url ? (
                      <img
                        src={beat.cover_image_url}
                        alt={beat.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-500/10 to-cyan-500/5">
                        <Music2 size={55} className="text-gray-700" />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => togglePreview(beat)}
                      disabled={!beat.preview_audio_url}
                      aria-label={
                        activeBeatId === beat.id && isPlaying
                          ? "توقف پیش‌نمایش"
                          : "پخش پیش‌نمایش"
                      }
                      className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white shadow-xl backdrop-blur-md transition hover:scale-110 hover:border-indigo-400 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {activeBeatId === beat.id && isPlaying ? (
                        <Pause size={24} fill="currentColor" />
                      ) : (
                        <Play
                          size={24}
                          fill="currentColor"
                          className="mr-0.5"
                        />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(beat.id)}
                      disabled={favoriteLoadingId === beat.id}
                      title={
                        favoriteIds.includes(beat.id)
                          ? "حذف از علاقه‌مندی‌ها"
                          : "افزودن به علاقه‌مندی‌ها"
                      }
                      aria-label="علاقه‌مندی‌ها"
                      className={`absolute left-3 top-3 z-20 flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 backdrop-blur-md transition duration-300 hover:scale-105 disabled:opacity-50 ${
                        favoriteIds.includes(beat.id)
                          ? "bg-pink-500 text-white shadow-lg shadow-pink-500/25"
                          : "bg-black/60 text-white hover:bg-pink-500"
                      }`}
                    >
                      {favoriteLoadingId === beat.id ? (
                        <RefreshCw size={15} className="animate-spin" />
                      ) : (
                        <Heart
                          size={15}
                          fill={
                            favoriteIds.includes(beat.id)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      )}

                      <span className="text-xs font-semibold">
                        {Number(beat.favorite_count) || 0}
                      </span>
                    </button>

                    <span className="absolute bottom-3 right-3 rounded-lg border border-white/15 bg-black/65 px-3 py-1 text-xs font-medium text-gray-200 backdrop-blur-md">
                      {beat.genre_name}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="truncate text-lg font-bold text-white transition group-hover:text-indigo-300">
                      {beat.title}
                    </h3>

                    <p className="mt-1.5 text-xs text-gray-400">
                      {beat.producer_name}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1">
                        <AudioLines size={13} className="text-indigo-400" />
                        {beat.bpm} BPM
                      </span>

                      {beat.musical_key && (
                        <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1">
                          <Disc3 size={13} className="text-cyan-400" />
                          {beat.musical_key}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
                      <div>
                        <p className="text-[11px] text-gray-500">
                          {minimumPrice !== null ? "شروع قیمت" : "قیمت"}
                        </p>

                        <p className="mt-0.5 text-sm font-extrabold text-indigo-300">
                          {minimumPrice !== null
                            ? `${formatPrice(minimumPrice)} تومان`
                            : "نامشخص"}
                        </p>
                      </div>

                      <Link
                        to={`/artist/beats/${beat.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-blue-500"
                      >
                        مشاهده جزئیات
                        <ArrowLeft size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <audio
        ref={audioRef}
        onEnded={() => {
          setActiveBeatId(null);
          setIsPlaying(false);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onError={() => {
          console.error("Audio error:", audioRef.current?.error);
          console.error("Audio source:", audioRef.current?.src);
        }}
      />
    </div>
  );
};

export default BeatsPage;