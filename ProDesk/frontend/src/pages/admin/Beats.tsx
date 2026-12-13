import { useRef, useEffect, useMemo, useState } from "react";
import {
  Search,
  Music2,
  Eye,
  X,
  UserRound,
  CalendarDays,
  Copy,
  Check,
  AudioLines,
  Clock3,
  Disc3,
  Play,
  Pause,
  Volume2,
} from "lucide-react";

import { getErrorMessage } from "../../utils/error";
import {
  getAdminBeats,
  type AdminBeat,
} from "../../services/admin-dashboard.service";

import DashboardPageHeader from "../../components/dashboard/DashboardPageHeader";
import DashboardState from "../../components/dashboard/DashboardState";

interface AudioPlayerProps {
  src: string;
}

const formatTime = (time: number) => {
  if (!Number.isFinite(time)) return "00:00";

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

const AudioPlayer = ({ src }: AudioPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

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

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = value;
    setCurrentTime(value);
  };

  const handleVolume = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = value;
    setVolume(value);
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#0b0d14]/85 p-4">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-l from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
          aria-label={isPlaying ? "توقف" : "پخش"}
        >
          {isPlaying ? <Pause size={21} /> : <Play size={21} />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center justify-between text-xs text-gray-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>

          <input
            dir="ltr"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            onChange={(e) => handleSeek(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-indigo-500"
            aria-label="موقعیت پخش"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-white/[0.06] pt-3">
        <Volume2 size={17} className="text-gray-400" />

        <input
          dir="ltr"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => handleVolume(Number(e.target.value))}
          className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-white/10 accent-indigo-500"
          aria-label="میزان صدا"
        />

        <span className="text-xs text-gray-500">
          {Math.round(volume * 100)}%
        </span>
      </div>
    </div>
  );
};

const Beats = () => {
  const [beats, setBeats] = useState<AdminBeat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedBeat, setSelectedBeat] = useState<AdminBeat | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchBeats = async () => {
      try {
        const data = await getAdminBeats();
        setBeats(data);
      } catch (error: unknown) {
        setError(getErrorMessage(error, "خطا در دریافت لیست بیت‌ها."));
      } finally {
        setIsLoading(false);
      }
    };

    fetchBeats();
  }, []);

  const statusLabels: Record<AdminBeat["status"], string> = {
    draft: "پیش‌نویس",
    published: "منتشرشده",
    removed: "حذف‌شده",
  };

  const filteredBeats = useMemo(() => {
    return beats.filter((beat) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        beat.title.toLowerCase().includes(searchValue) ||
        beat.producer_name.toLowerCase().includes(searchValue) ||
        beat.producer_email.toLowerCase().includes(searchValue) ||
        beat.genre_name.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" || beat.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [beats, search, statusFilter]);

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (isLoading || error) {
    return <DashboardState isLoading={isLoading} error={error} />;
  }

  return (
    <div dir="rtl" className="space-y-8 text-white">
      <DashboardPageHeader
        title="مدیریت بیت‌ها"
        description="مدیریت و بررسی تمام بیت‌های ثبت‌شده در پلتفرم ProDesk."
      />

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-xl shadow-black/20">
        {/* Header */}
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">همه بیت‌ها</h2>
              <p className="mt-1 text-sm text-gray-400">
                نمایش {filteredBeats.length.toLocaleString("fa-IR")} بیت از{" "}
                {beats.length.toLocaleString("fa-IR")} بیت
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <Music2 size={21} />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid gap-4 border-b border-white/10 p-6 md:grid-cols-2">
          <div className="relative">
            <Search
              size={18}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جست‌وجوی نام بیت، تولیدکننده یا ژانر..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 py-3 pr-10 pl-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-gray-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="draft">پیش‌نویس</option>
            <option value="published">منتشرشده</option>
            <option value="removed">حذف‌شده</option>
          </select>
        </div>

        {/* Table */}
        {filteredBeats.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-gray-500">
              بیتی با این مشخصات پیدا نشد.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-right text-sm">
              <thead className="bg-white/[0.03] text-gray-400">
                <tr>
                  <th className="px-6 py-4 font-medium">نام بیت</th>
                  <th className="px-6 py-4 font-medium">تولیدکننده</th>
                  <th className="px-6 py-4 font-medium">ژانر</th>
                  <th className="px-6 py-4 font-medium">BPM</th>
                  <th className="px-6 py-4 font-medium">وضعیت</th>
                  <th className="px-6 py-4 font-medium">تاریخ ثبت</th>
                  <th className="px-6 py-4 font-medium">عملیات</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {filteredBeats.map((beat) => (
                  <tr
                    key={beat.id}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="px-6 py-4 font-semibold text-white">
                      {beat.title}
                    </td>

                    <td className="px-6 py-4 text-gray-400">
                      {beat.producer_name}
                    </td>

                    <td className="px-6 py-4 text-gray-300">
                      {beat.genre_name}
                    </td>

                    <td className="px-6 py-4 text-gray-300">
                      {beat.bpm.toLocaleString("fa-IR")}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          beat.status === "published"
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                            : beat.status === "draft"
                              ? "border-amber-500/25 bg-amber-500/10 text-amber-300"
                              : "border-red-500/25 bg-red-500/10 text-red-300"
                        }`}
                      >
                        {statusLabels[beat.status]}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-400">
                      {new Date(beat.created_at).toLocaleDateString("fa-IR")}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedBeat(beat)}
                        className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-2 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/20 hover:text-white"
                      >
                        <Eye size={15} />
                        مشاهده جزئیات
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Beat Details Modal */}
      {selectedBeat && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBeat(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="beat-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2
                  id="beat-modal-title"
                  className="text-lg font-bold text-white"
                >
                  جزئیات بیت
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  اطلاعات بیت در ProDesk
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBeat(null)}
                aria-label="بستن پنجره"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Beat Cover */}
              <div className="flex items-center gap-4">
                {selectedBeat.cover_image_url ? (
                  <img
                    src={selectedBeat.cover_image_url}
                    alt={selectedBeat.title}
                    className="h-20 w-20 rounded-2xl border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                    <Music2 size={30} />
                  </div>
                )}

                <div>
                  <h3 className="text-base font-bold text-white">
                    {selectedBeat.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-400">
                    {selectedBeat.genre_name}
                    {selectedBeat.subgenre_name
                      ? ` / ${selectedBeat.subgenre_name}`
                      : ""}
                  </p>
                  <span
                    className={`mt-2 inline-block rounded-full border px-3 py-1 text-xs font-medium ${
                      selectedBeat.status === "published"
                        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                        : selectedBeat.status === "draft"
                          ? "border-amber-500/25 bg-amber-500/10 text-amber-300"
                          : "border-red-500/25 bg-red-500/10 text-red-300"
                    }`}
                  >
                    {statusLabels[selectedBeat.status]}
                  </span>
                </div>
              </div>

              <div className="h-px bg-white/10" />

              {/* Beat Information */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <div className="flex items-center gap-2 text-gray-500">
                    <AudioLines size={16} className="text-indigo-400" />
                    <span className="text-xs">سرعت (BPM)</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {selectedBeat.bpm.toLocaleString("fa-IR")}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Disc3 size={16} className="text-cyan-400" />
                    <span className="text-xs">گام موسیقی</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {selectedBeat.musical_key || "ثبت نشده"}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <div className="flex items-center gap-2 text-gray-500">
                    <UserRound size={16} className="text-purple-400" />
                    <span className="text-xs">تولیدکننده</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {selectedBeat.producer_name}
                  </p>
                  <p className="mt-1 break-all text-xs text-gray-500">
                    {selectedBeat.producer_email}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Clock3 size={16} className="text-amber-400" />
                    <span className="text-xs">فروش انحصاری</span>
                  </div>
                  <p
                    className={`mt-2 text-sm font-semibold ${
                      selectedBeat.is_exclusively_sold
                        ? "text-red-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {selectedBeat.is_exclusively_sold
                      ? "فروخته شده"
                      : "فروخته نشده"}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4 sm:col-span-2">
                  <div className="flex items-center gap-2 text-gray-500">
                    <CalendarDays size={16} />
                    <span className="text-xs">تاریخ ثبت</span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-white">
                    {new Date(selectedBeat.created_at).toLocaleString("fa-IR")}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4 sm:col-span-2">
                  <p className="mb-2 text-xs text-gray-500">توضیحات بیت</p>
                  <p className="text-sm leading-7 text-gray-300">
                    {selectedBeat.description || "توضیحاتی ثبت نشده است."}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4 sm:col-span-2">
                  <p className="mb-3 text-xs text-gray-500">پخش پیش‌نمایش</p>
                  <AudioPlayer src={selectedBeat.preview_audio_url} />
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4 sm:col-span-2">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <Copy size={16} />
                    <span className="text-xs">شناسه بیت</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="break-all text-xs text-gray-300">
                      {selectedBeat.id}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyId(selectedBeat.id)}
                      className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-300 transition hover:bg-white/10"
                    >
                      {copied ? <Check size={15} /> : <Copy size={15} />}
                      {copied ? "کپی شد" : "کپی"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-white/10 p-5">
              <button
                type="button"
                onClick={() => setSelectedBeat(null)}
                className="w-full rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Beats;