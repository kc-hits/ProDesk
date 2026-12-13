import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Music2,
  Upload,
  LoaderCircle,
  Plus,
  CheckCircle2,
  Sparkles,
  Crown,
  Disc3,
  FileAudio,
  Sliders,
  AlertCircle,
} from "lucide-react";

import {
  createBeat,
  type CreateBeatLicense,
} from "../../services/beat.service.ts";

import {
  getGenres,
  getSubgenres,
  getMoods,
  getLicenses,
  type Genre,
  type Subgenre,
  type Mood,
  type License,
} from "../../services/metadata.service";

interface LicenseFormData {
  selected: boolean;
  price: string;
  maxSales: string;
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 hover:border-white/20 focus:border-indigo-500 focus:bg-[#0d1019] focus:ring-4 focus:ring-indigo-500/10";

const labelClass = "mb-2 block text-xs font-semibold tracking-wide text-gray-300";

const isSupportedLicense = (license: License) =>
  ["basic", "exclusive"].includes(license.name.trim().toLowerCase());

const formatFileSize = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const CreateBeatPage = () => {
  const navigate = useNavigate();

  const [genres, setGenres] = useState<Genre[]>([]);
  const [subgenres, setSubgenres] = useState<Subgenre[]>([]);
  const [moods, setMoods] = useState<Mood[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);

  const [loadingMetadata, setLoadingMetadata] = useState(true);
  const [loadingSubgenres, setLoadingSubgenres] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genreId, setGenreId] = useState("");
  const [subgenreId, setSubgenreId] = useState("");
  const [bpm, setBpm] = useState("");
  const [musicalKey, setMusicalKey] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");

  const [selectedMoodIds, setSelectedMoodIds] = useState<string[]>([]);

  const [previewAudio, setPreviewAudio] = useState<File | null>(null);
  const [originalAudio, setOriginalAudio] = useState<File | null>(null);

  const [licenseSettings, setLicenseSettings] = useState<
    Record<string, LicenseFormData>
  >({});

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [genresData, moodsData, licensesData] = await Promise.all([
          getGenres(),
          getMoods(),
          getLicenses(),
        ]);

        const supportedLicenses = licensesData.filter(isSupportedLicense);

        setGenres(genresData);
        setMoods(moodsData);
        setLicenses(supportedLicenses);

        const initialSettings: Record<string, LicenseFormData> = {};

        supportedLicenses.forEach((license) => {
          initialSettings[license.id] = {
            selected: false,
            price: "",
            maxSales: "",
          };
        });

        setLicenseSettings(initialSettings);
      } catch {
        setError("دریافت اطلاعات فرم با خطا مواجه شد.");
      } finally {
        setLoadingMetadata(false);
      }
    };

    loadMetadata();
  }, []);

  useEffect(() => {
    const loadSubgenres = async () => {
      if (!genreId) {
        setSubgenres([]);
        setSubgenreId("");
        return;
      }

      setLoadingSubgenres(true);
      setSubgenreId("");

      try {
        const data = await getSubgenres(genreId);
        setSubgenres(data);
      } catch {
        setError("دریافت زیرژانرها با خطا مواجه شد.");
      } finally {
        setLoadingSubgenres(false);
      }
    };

    loadSubgenres();
  }, [genreId]);

  const toggleMood = (moodId: string) => {
    setSelectedMoodIds((current) =>
      current.includes(moodId)
        ? current.filter((id) => id !== moodId)
        : [...current, moodId],
    );
  };

  const updateLicense = (
    licenseId: string,
    field: keyof LicenseFormData,
    value: string | boolean,
  ) => {
    setLicenseSettings((current) => ({
      ...current,
      [licenseId]: {
        ...current[licenseId],
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!previewAudio || !originalAudio) {
      setError("هر دو فایل صوتی پیش‌نمایش و نسخه اصلی الزامی هستند.");
      return;
    }

    const selectedLicenses = licenses.filter(
      (license) => licenseSettings[license.id]?.selected,
    );

    if (selectedLicenses.length === 0) {
      setError("حداقل یک لایسنس انتخاب کن.");
      return;
    }

    const invalidPrice = selectedLicenses.some(
      (license) =>
        !licenseSettings[license.id].price ||
        !Number.isFinite(Number(licenseSettings[license.id].price)) ||
        Number(licenseSettings[license.id].price) <= 0,
    );

    if (invalidPrice) {
      setError("قیمت تمام لایسنس‌های انتخاب‌شده باید بیشتر از صفر باشد.");
      return;
    }

    for (const license of selectedLicenses) {
      const isBasic = license.name.trim().toLowerCase() === "basic";
      const rawMaxSales = licenseSettings[license.id].maxSales.trim();

      if (isBasic && rawMaxSales !== "") {
        const parsedMax = Number(rawMaxSales);
        if (!Number.isInteger(parsedMax) || parsedMax <= 0) {
          setError("تعداد مجاز فروش لایسنس Basic باید یک عدد صحیح مثبت باشد.");
          return;
        }
      }
    }

    const licenseData: CreateBeatLicense[] = selectedLicenses.map(
      (license) => {
        const isExclusive =
          license.name.trim().toLowerCase() === "exclusive";
        const rawMaxSales = licenseSettings[license.id].maxSales.trim();

        const maxSales = isExclusive
          ? 1
          : rawMaxSales !== ""
            ? Number(rawMaxSales)
            : null;

        return {
          licenseId: license.id,
          price: Number(licenseSettings[license.id].price),
          maxSales,
          usageLimit: null,
          distributionLimit: null,
          allowsCommercialUse: true,
          allowsContentId: false,
          isExclusive,
        };
      },
    );

    try {
      setSubmitting(true);

      await createBeat({
        title: title.trim(),
        description,
        genreId,
        subgenreId,
        bpm: Number(bpm),
        musicalKey,
        coverImageUrl,
        moodIds: selectedMoodIds,
        licenses: licenseData,
        previewAudio,
        originalAudio,
      });

      setSuccess("بیت با موفقیت ثبت شد.");

      navigate("/producer/beats");
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message;

      setError(message || "ثبت بیت با خطا مواجه شد.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingMetadata) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="animate-spin text-indigo-500" size={34} />
        <span className="text-sm text-gray-500">در حال آماده‌سازی استودیو...</span>
      </div>
    );
  }

  return (
    <div dir="rtl" className="relative mx-auto max-w-5xl pb-12">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute -top-10 right-1/4 h-56 w-56 rounded-full bg-indigo-600/10 blur-3xl" />
      <div className="pointer-events-none absolute top-20 left-1/4 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/producer/beats")}
            className="group flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#121520] text-gray-400 transition-all hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
            title="بازگشت به بیت‌های من"
          >
            <ArrowRight
              size={20}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
                انتشار بیت جدید
              </h1>
              <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
                Producer Studio
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-400">
              مشخصات فنی، فایل‌های صوتی و مدل لایسنسینگ اثر خود را تنظیم کنید.
            </p>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300 backdrop-blur-sm">
          <AlertCircle className="shrink-0 text-red-400" size={20} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300 backdrop-blur-sm">
          <CheckCircle2 className="shrink-0 text-emerald-400" size={20} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* Section 1: Basic Info */}
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 sm:p-7">
          <div className="mb-6 flex items-center gap-3 border-b border-white/[0.06] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <Music2 size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                اطلاعات پایه و شناسنامه اثر
              </h2>
              <p className="text-xs text-gray-500">
                عنوان، سبک موسیقی و مشخصات فنی بیت
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>عنوان بیت *</label>
              <input
                required
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً Midnight Shadows"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>تمپو (BPM) *</label>
              <input
                required
                type="number"
                min="1"
                max="300"
                value={bpm}
                onChange={(e) => setBpm(e.target.value)}
                placeholder="مثلاً 140"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>ژانر اصلی *</label>
              <select
                required
                value={genreId}
                onChange={(e) => setGenreId(e.target.value)}
                className={inputClass}
              >
                <option value="">انتخاب ژانر</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>زیرژانر</label>
              <select
                value={subgenreId}
                onChange={(e) => setSubgenreId(e.target.value)}
                disabled={!genreId || loadingSubgenres}
                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <option value="">
                  {loadingSubgenres ? "در حال دریافت..." : "انتخاب زیرژانر"}
                </option>
                {subgenres.map((subgenre) => (
                  <option key={subgenre.id} value={subgenre.id}>
                    {subgenre.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>گام موسیقی (Musical Key)</label>
              <input
                value={musicalKey}
                onChange={(e) => setMusicalKey(e.target.value)}
                placeholder="مثلاً C# Minor"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>لینک تصویر کاور</label>
              <input
                type="url"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://example.com/cover.jpg"
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-5">
            <label className={labelClass}>توضیحات تکمیلی</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="فضای بیت، سازهای استفاده‌شده یا الهام‌بخش‌های ساخت این اثر..."
              className={`${inputClass} resize-none`}
            />
          </div>
        </section>

        {/* Section 2: Moods */}
        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 sm:p-7">
          <div className="mb-5 flex items-center justify-between border-b border-white/[0.06] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-400">
                <Sliders size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  حال‌وهوا و مودهای بیت
                </h2>
                <p className="text-xs text-gray-500">
                  تگ‌های احساسی را انتخاب کنید تا آرتیست‌ها سریع‌تر بیت را پیدا کنند
                </p>
              </div>
            </div>

            {selectedMoodIds.length > 0 && (
              <span className="rounded-lg bg-purple-500/15 px-2.5 py-1 text-xs font-medium text-purple-300">
                {selectedMoodIds.length} انتخاب شده
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {moods.map((mood) => {
              const selected = selectedMoodIds.includes(mood.id);

              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => toggleMood(mood.id)}
                  className={`rounded-xl border px-4 py-2 text-xs font-medium transition-all duration-200 ${
                    selected
                      ? "border-indigo-500 bg-indigo-500/20 text-indigo-200 shadow-md shadow-indigo-500/15"
                      : "border-white/10 bg-[#0b0d14]/70 text-gray-400 hover:border-white/25 hover:bg-white/[0.04] hover:text-gray-200"
                  }`}
                >
                  {selected && <span className="ml-1.5 text-indigo-400">●</span>}
                  {mood.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Audio Files */}
        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 sm:p-7">
          <div className="mb-6 flex items-center gap-3 border-b border-white/[0.06] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
              <Upload size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                فایل‌های صوتی (پیش‌نمایش و نسخه نهایی)
              </h2>
              <p className="text-xs text-gray-500">
                فرمت‌های مجاز: MP3, WAV, FLAC, M4A, OGG (حداکثر ۵۰ مگابایت)
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Preview Audio Card */}
            <label
              className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border-2 border-dashed p-5 transition-all ${
                previewAudio
                  ? "border-emerald-500/40 bg-emerald-500/[0.04]"
                  : "border-white/15 bg-[#0b0d14]/60 hover:border-cyan-500/50 hover:bg-cyan-500/[0.03]"
              }`}
            >
              <input
                required
                type="file"
                accept=".mp3,.wav,.flac,.m4a,.ogg,audio/*"
                onChange={(e) => setPreviewAudio(e.target.files?.[0] || null)}
                className="sr-only"
              />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      previewAudio
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-white/5 text-gray-400 group-hover:bg-cyan-500/15 group-hover:text-cyan-400"
                    }`}
                  >
                    <Disc3 size={22} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      فایل پیش‌نمایش (Preview) *
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      نسخه تگ‌دار یا کیفیت استاندارد برای پخش در سایت
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.06] bg-black/30 px-3.5 py-2.5 text-xs">
                {previewAudio ? (
                  <>
                    <span className="truncate font-medium text-emerald-300">
                      {previewAudio.name}
                    </span>
                    <span className="mr-2 shrink-0 text-gray-400">
                      {formatFileSize(previewAudio.size)}
                    </span>
                  </>
                ) : (
                  <span className="text-gray-400 group-hover:text-cyan-300">
                    برای انتخاب فایل پیش‌نمایش کلیک کنید...
                  </span>
                )}
              </div>
            </label>

            {/* Original Audio Card */}
            <label
              className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border-2 border-dashed p-5 transition-all ${
                originalAudio
                  ? "border-emerald-500/40 bg-emerald-500/[0.04]"
                  : "border-white/15 bg-[#0b0d14]/60 hover:border-indigo-500/50 hover:bg-indigo-500/[0.03]"
              }`}
            >
              <input
                required
                type="file"
                accept=".mp3,.wav,.flac,.m4a,.ogg,audio/*"
                onChange={(e) => setOriginalAudio(e.target.files?.[0] || null)}
                className="sr-only"
              />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      originalAudio
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-white/5 text-gray-400 group-hover:bg-indigo-500/15 group-hover:text-indigo-400"
                    }`}
                  >
                    <FileAudio size={22} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      فایل اصلی و بدون تگ (Original) *
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      فایل باکیفیت که فقط پس از خرید در اختیار آرتیست قرار می‌گیرد
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.06] bg-black/30 px-3.5 py-2.5 text-xs">
                {originalAudio ? (
                  <>
                    <span className="truncate font-medium text-emerald-300">
                      {originalAudio.name}
                    </span>
                    <span className="mr-2 shrink-0 text-gray-400">
                      {formatFileSize(originalAudio.size)}
                    </span>
                  </>
                ) : (
                  <span className="text-gray-400 group-hover:text-indigo-300">
                    برای انتخاب فایل اصلی کلیک کنید...
                  </span>
                )}
              </div>
            </label>
          </div>
        </section>

        {/* Section 4: Licensing & Pricing */}
        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
                <Crown size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  لایسنس‌ها و قیمت‌گذاری
                </h2>
                <p className="text-xs text-gray-500">
                  نوع لایسنس‌های قابل فروش و قیمت هر کدام را مشخص کنید
                </p>
              </div>
            </div>

            <span className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-gray-400">
              Basic & Exclusive
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {licenses.map((license) => {
              const settings = licenseSettings[license.id];
              const isExclusive =
                license.name.trim().toLowerCase() === "exclusive";

              if (!settings) return null;

              const activeBorder = isExclusive
                ? "border-amber-500/50 bg-gradient-to-b from-amber-500/[0.08] to-[#0b0d14] shadow-lg shadow-amber-500/5"
                : "border-indigo-500/50 bg-gradient-to-b from-indigo-500/[0.08] to-[#0b0d14] shadow-lg shadow-indigo-500/5";

              return (
                <div
                  key={license.id}
                  className={`rounded-2xl border p-5 transition-all duration-200 ${
                    settings.selected
                      ? activeBorder
                      : "border-white/10 bg-[#0b0d14]/70 hover:border-white/20"
                  }`}
                >
                  <label className="flex cursor-pointer items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={settings.selected}
                        onChange={(e) =>
                          updateLicense(
                            license.id,
                            "selected",
                            e.target.checked,
                          )
                        }
                        className={`h-4 w-4 rounded ${
                          isExclusive ? "accent-amber-500" : "accent-indigo-500"
                        }`}
                      />

                      <div className="flex items-center gap-2">
                        {isExclusive ? (
                          <Crown size={18} className="text-amber-400" />
                        ) : (
                          <Sparkles size={18} className="text-indigo-400" />
                        )}
                        <span className="text-base font-bold text-white">
                          {license.name}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        isExclusive
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-indigo-500/15 text-indigo-300"
                      }`}
                    >
                      {isExclusive ? "فروش انحصاری" : "فروش غیرانحصاری"}
                    </span>
                  </label>

                  <p className="mt-2.5 text-xs leading-relaxed text-gray-400">
                    {isExclusive
                      ? "با اولین خرید، مالکیت انحصاری واگذار شده و بیت بلافاصله از سایت حذف می‌شود."
                      : "امکان فروش همزمان به چندین آرتیست (با قابلیت تعیین سقف تعداد فروش)."}
                  </p>

                  {settings.selected && (
                    <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
                      <div>
                        <label className={labelClass}>قیمت (تومان) *</label>
                        <div className="relative">
                          <input
                            required
                            type="number"
                            min="1"
                            value={settings.price}
                            onChange={(e) =>
                              updateLicense(
                                license.id,
                                "price",
                                e.target.value,
                              )
                            }
                            placeholder={isExclusive ? "مثلاً 5000000" : "مثلاً 500000"}
                            className={`${inputClass} pl-14 font-medium`}
                          />
                          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xs text-gray-500">
                            تومان
                          </span>
                        </div>
                      </div>

                      {!isExclusive && (
                        <div>
                          <label className={labelClass}>
                            حداکثر تعداد فروش مجاز (اختیاری)
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={settings.maxSales}
                            onChange={(e) =>
                              updateLicense(
                                license.id,
                                "maxSales",
                                e.target.value,
                              )
                            }
                            placeholder="خالی بگذارید = فروش نامحدود"
                            className={inputClass}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse items-center justify-end gap-3 pt-2 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/producer/beats")}
            className="w-full rounded-xl border border-white/10 bg-[#121520] px-6 py-3 text-sm font-medium text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white sm:w-auto"
          >
            انصراف و بازگشت
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:from-indigo-500 hover:to-blue-500 hover:shadow-indigo-500/35 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {submitting ? (
              <>
                <LoaderCircle className="animate-spin" size={18} />
                در حال ثبت بیت...
              </>
            ) : (
              <>
                <Plus size={18} />
                ثبت و ذخیره بیت
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBeatPage;