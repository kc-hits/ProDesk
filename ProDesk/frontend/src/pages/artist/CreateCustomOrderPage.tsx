import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  LoaderCircle,
  Music2,
  Send,
  UserRound,
  FileText,
  Disc3,
  Search,
  AlertCircle,
} from "lucide-react";

import { createCustomOrder } from "../../services/custom-order.service";
import {
  getAllProducers,
  type Producer,
} from "../../services/producer.service";
import { getGenres, type Genre } from "../../services/metadata.service";
import { getErrorMessage } from "../../utils/error";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 hover:border-white/20 focus:border-indigo-500 focus:bg-[#0d1019] focus:ring-4 focus:ring-indigo-500/10";

const CreateCustomOrderPage = () => {
  const navigate = useNavigate();

  const [producers, setProducers] = useState<Producer[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);

  const [producerId, setProducerId] = useState("");
  const [genreId, setGenreId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [producerSearch, setProducerSearch] = useState("");

  const filteredProducers = producers.filter((producer) =>
    producer.name.toLowerCase().includes(producerSearch.toLowerCase().trim()),
  );

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        setError("");

        const [producerData, genreData] = await Promise.all([
          getAllProducers(),
          getGenres(),
        ]);

        setProducers(producerData);
        setGenres(genreData);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!producerId || !title.trim() || !description.trim()) {
      setError("لطفاً تمام فیلدهای ضروری را تکمیل کنید.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await createCustomOrder({
        producerId,
        title: title.trim(),
        description: description.trim(),
        genreId: genreId || null,
      });

      navigate("/artist/custom-orders");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7 pb-10 text-white" dir="rtl">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-white/10 pb-6">
        <button
          type="button"
          onClick={() => navigate("/artist/custom-orders")}
          className="rounded-xl border border-white/10 bg-[#121520] p-3 text-gray-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
        >
          <ArrowRight size={20} />
        </button>

        <div>
          <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            ثبت سفارش اختصاصی
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            درخواست ساخت یک بیت اختصاصی از تهیه‌کننده موردنظرت
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={19} className="shrink-0 text-red-400" />
          {error}
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 md:p-8"
      >
        {/* Producer Selection */}
        <div className="space-y-3.5">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-300">
            <UserRound size={17} className="text-indigo-400" />
            انتخاب تهیه‌کننده
          </label>

          {producers.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-[#0b0d14]/70 p-4 text-sm text-gray-400">
              در حال حاضر تهیه‌کننده فعالی برای انتخاب وجود ندارد.
            </p>
          ) : (
            <div className="space-y-4">
              {/* Producer Search */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  value={producerSearch}
                  onChange={(event) => setProducerSearch(event.target.value)}
                  placeholder="جستجوی نام تهیه‌کننده..."
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 py-3 pr-11 pl-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              {/* Producer List */}
              {filteredProducers.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#0b0d14]/70 p-6 text-center">
                  <Search size={24} className="mx-auto text-gray-600" />

                  <p className="mt-2.5 text-sm text-gray-400">
                    تهیه‌کننده‌ای با این نام پیدا نشد.
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredProducers.map((producer) => {
                    const isSelected = producerId === producer.id;

                    return (
                      <button
                        key={producer.id}
                        type="button"
                        onClick={() => setProducerId(producer.id)}
                        className={`rounded-2xl border p-4 text-right transition ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10"
                            : "border-white/10 bg-[#0b0d14]/75 hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          {producer.avatar_url ? (
                            <img
                              src={producer.avatar_url}
                              alt={producer.name}
                              className="h-11 w-11 rounded-full border border-white/10 object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                              <UserRound size={20} />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-white">
                              {producer.name}
                            </p>

                            <p className="mt-1 line-clamp-2 text-xs text-gray-400">
                              {producer.bio || "تهیه‌کننده موسیقی"}
                            </p>
                          </div>

                          <div
                            className={`h-4 w-4 shrink-0 rounded-full border transition ${
                              isSelected
                                ? "border-indigo-400 bg-indigo-500 shadow-sm shadow-indigo-500/50"
                                : "border-gray-600"
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Title */}
        <div className="space-y-2">
          <label
            htmlFor="order-title"
            className="flex items-center gap-2 text-xs font-semibold text-gray-300"
          >
            <Music2 size={17} className="text-indigo-400" />
            عنوان سفارش
          </label>

          <input
            id="order-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="مثلاً ساخت بیت اختصاصی سبک ترپ"
            maxLength={150}
            required
            className={inputClass}
          />

          <p className="text-left text-xs text-gray-500">
            {title.length.toLocaleString("fa-IR")} / ۱۵۰
          </p>
        </div>

        {/* Genre */}
        <div className="space-y-2">
          <label
            htmlFor="order-genre"
            className="flex items-center gap-2 text-xs font-semibold text-gray-300"
          >
            <Disc3 size={17} className="text-indigo-400" />
            ژانر موسیقی
          </label>

          <select
            id="order-genre"
            value={genreId}
            onChange={(event) => setGenreId(event.target.value)}
            className={inputClass}
          >
            <option value="">انتخاب ژانر (اختیاری)</option>

            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label
            htmlFor="order-description"
            className="flex items-center gap-2 text-xs font-semibold text-gray-300"
          >
            <FileText size={17} className="text-indigo-400" />
            توضیحات سفارش
          </label>

          <textarea
            id="order-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="سبک موردنظر، سازها، تمپو (BPM)، حس‌وحال موسیقی و جزئیات سفارش رو توضیح بده..."
            rows={6}
            maxLength={3000}
            required
            className={`${inputClass} resize-y leading-7`}
          />

          <p className="text-left text-xs text-gray-500">
            {description.length.toLocaleString("fa-IR")} / ۳۰۰۰
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/artist/custom-orders")}
            className="rounded-xl border border-white/10 bg-[#121520] px-6 py-3 text-sm font-medium text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
          >
            انصراف
          </button>

          <button
            type="submit"
            disabled={submitting || producers.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Send size={18} />
            )}

            {submitting ? "در حال ثبت..." : "ثبت سفارش"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCustomOrderPage;