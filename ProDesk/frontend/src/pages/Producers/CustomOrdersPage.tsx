import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Music2,
  Clock3,
  Wallet,
  UserRound,
  CalendarDays,
  ClipboardList,
  Send,
  X,
  Upload,
} from "lucide-react";

import {
  getMyCustomOrders,
  proposeCustomOrder,
  deliverCustomOrder,
  type CustomOrder,
  type CustomOrderStatus,
} from "../../services/custom-order.service";

import { getErrorMessage } from "../../utils/error";

const statusLabels: Record<CustomOrderStatus, string> = {
  pending: "در انتظار بررسی",
  proposed: "پیشنهاد ارسال شده",
  rejected: "رد شده",
  awaiting_payment: "در انتظار پرداخت",
  in_progress: "در حال انجام",
  delivered: "تحویل داده شده",
  completed: "تکمیل شده",
};

const statusStyles: Record<CustomOrderStatus, string> = {
  pending: "bg-amber-500/10 text-amber-300 border-amber-500/25",
  proposed: "bg-indigo-500/10 text-indigo-300 border-indigo-500/25",
  rejected: "bg-red-500/10 text-red-300 border-red-500/25",
  awaiting_payment: "bg-orange-500/10 text-orange-300 border-orange-500/25",
  in_progress: "bg-cyan-500/10 text-cyan-300 border-cyan-500/25",
  delivered: "bg-purple-500/10 text-purple-300 border-purple-500/25",
  completed: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
};

const paymentLabels = {
  unpaid: "پرداخت نشده",
  pending: "در انتظار پرداخت",
  successful: "پرداخت موفق",
  failed: "پرداخت ناموفق",
};

const formatPrice = (price: number | string | null) => {
  if (price === null) return "تعیین نشده";
  return `${Number(price).toLocaleString("fa-IR")} تومان`;
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("fa-IR");
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 hover:border-white/20 focus:border-indigo-500 focus:bg-[#0d1019] focus:ring-4 focus:ring-indigo-500/10";

export default function CustomOrdersPage() {
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState<CustomOrder | null>(null);
  const [proposedPrice, setProposedPrice] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedDeliveryOrder, setSelectedDeliveryOrder] =
    useState<CustomOrder | null>(null);

  const [deliveryFile, setDeliveryFile] = useState<File | null>(null);
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [delivering, setDelivering] = useState(false);

  const fetchOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getMyCustomOrders();
      setOrders(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchOrders();
  }, []);

  const handleOpenProposal = (order: CustomOrder) => {
    setSelectedOrder(order);
    setProposedPrice("");
    setDeliveryDays("");
    setError("");
  };

  const handleCloseProposal = () => {
    if (submitting) return;

    setSelectedOrder(null);
    setProposedPrice("");
    setDeliveryDays("");
  };

  const handleProposeOrder = async () => {
    if (!selectedOrder || submitting) return;

    const price = Number(proposedPrice);
    const days = Number(deliveryDays);

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(days) ||
      days <= 0
    ) {
      setError("قیمت و زمان تحویل باید مقادیر معتبر و مثبت باشند.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await proposeCustomOrder(selectedOrder.id, {
        proposedPrice: price,
        deliveryDays: days,
      });

      setSelectedOrder(null);
      setProposedPrice("");
      setDeliveryDays("");

      await fetchOrders(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDelivery = (order: CustomOrder) => {
    setSelectedDeliveryOrder(order);
    setDeliveryFile(null);
    setDeliveryMessage("");
    setError("");
  };

  const handleCloseDelivery = () => {
    if (delivering) return;

    setSelectedDeliveryOrder(null);
    setDeliveryFile(null);
    setDeliveryMessage("");
  };

  const handleDeliverOrder = async () => {
    if (!selectedDeliveryOrder || !deliveryFile || delivering) return;

    const allowedMimeTypes = [
      "audio/mpeg",
      "audio/wav",
      "audio/mp4",
      "audio/x-wav",
      "audio/flac",
      "audio/ogg",
    ];

    if (!allowedMimeTypes.includes(deliveryFile.type)) {
      setError("فرمت فایل صوتی پشتیبانی نمی‌شود.");
      return;
    }

    if (deliveryFile.size > 100 * 1024 * 1024) {
      setError("حجم فایل نباید بیشتر از ۱۰۰ مگابایت باشد.");
      return;
    }

    try {
      setDelivering(true);
      setError("");

      await deliverCustomOrder(selectedDeliveryOrder.id, {
        file: deliveryFile,
        deliveryMessage: deliveryMessage.trim() || undefined,
      });

      setSelectedDeliveryOrder(null);
      setDeliveryFile(null);
      setDeliveryMessage("");

      await fetchOrders(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDelivering(false);
    }
  };

  const filters = [
    { label: "همه سفارش‌ها", value: "all" },
    { label: "در انتظار بررسی", value: "pending" },
    { label: "پیشنهاد ارسال شده", value: "proposed" },
    { label: "در حال انجام", value: "in_progress" },
    { label: "تحویل داده شده", value: "delivered" },
    { label: "تکمیل شده", value: "completed" },
  ];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        order.title.toLowerCase().includes(query) ||
        (order.other_user_name || "").toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === "all" || order.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, activeFilter]);

  const stats = [
    {
      label: "کل سفارش‌ها",
      value: orders.length,
      icon: ClipboardList,
      accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      label: "در انتظار بررسی",
      value: orders.filter((o) => o.status === "pending").length,
      icon: Clock3,
      accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      label: "در حال انجام",
      value: orders.filter((o) => o.status === "in_progress").length,
      icon: Music2,
      accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
    {
      label: "تکمیل شده",
      value: orders.filter((o) => o.status === "completed").length,
      icon: Wallet,
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
  ];

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            سفارش‌های اختصاصی
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            مدیریت درخواست‌های ساخت بیت اختصاصی و ارسال پیشنهاد قیمت
          </p>
        </div>

        <button
          onClick={() => void fetchOrders(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          تازه‌سازی
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-400">
                    {stat.label}
                  </p>
                  <p className="mt-2.5 text-2xl font-extrabold text-white">
                    {stat.value.toLocaleString("fa-IR")}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${stat.accent}`}
                >
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-4 shadow-xl shadow-black/20">
        <div className="relative">
          <Search
            size={18}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جست‌وجوی عنوان سفارش یا نام هنرمند..."
            className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 py-3 pr-11 pl-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-medium transition ${
                activeFilter === filter.value
                  ? "border-indigo-500 bg-indigo-500/20 text-indigo-200 shadow-md shadow-indigo-500/15"
                  : "border-white/10 bg-[#0b0d14]/60 text-gray-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="shrink-0 rounded-lg p-1 hover:bg-red-500/10"
            aria-label="بستن پیام خطا"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Orders */}
      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] py-20 text-center text-sm text-gray-400">
          در حال دریافت سفارش‌ها...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] px-5 py-20 text-center">
          <ClipboardList size={42} className="mx-auto text-gray-600" />

          <h3 className="mt-4 text-base font-bold text-white">
            سفارشی پیدا نشد
          </h3>

          <p className="mt-1.5 text-sm text-gray-500">
            {orders.length === 0
              ? "هنوز هیچ سفارش اختصاصی برای شما ثبت نشده است."
              : "سفارشی با این جست‌وجو یا فیلتر پیدا نشد."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 transition hover:border-indigo-500/30"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                    <Music2 size={22} />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white">
                      {order.title}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <UserRound size={14} className="text-indigo-400" />
                        {order.other_user_name || "هنرمند"}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} className="text-gray-500" />
                        {formatDate(order.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-full border px-3 py-1 text-xs font-medium ${
                    statusStyles[order.status]
                  }`}
                >
                  {statusLabels[order.status]}
                </span>
              </div>

              <p className="mt-4 line-clamp-2 text-sm leading-7 text-gray-400">
                {order.description}
              </p>

              {order.reference_audio_url && (
                <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-3.5">
                  <p className="mb-2 text-xs font-medium text-gray-400">
                    فایل صوتی مرجع (Reference)
                  </p>
                  <audio
                    controls
                    preload="none"
                    src={order.reference_audio_url}
                    className="h-10 w-full max-w-md"
                  />
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-3">
                <div className="rounded-xl bg-[#0b0d14]/60 p-3">
                  <p className="text-xs text-gray-500">قیمت پیشنهادی</p>
                  <p className="mt-1.5 text-sm font-bold text-indigo-300">
                    {formatPrice(order.proposed_price)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#0b0d14]/60 p-3">
                  <p className="text-xs text-gray-500">زمان تحویل</p>
                  <p className="mt-1.5 text-sm font-medium text-gray-200">
                    {order.delivery_days
                      ? `${order.delivery_days.toLocaleString("fa-IR")} روز`
                      : "تعیین نشده"}
                  </p>
                </div>

                <div className="rounded-xl bg-[#0b0d14]/60 p-3">
                  <p className="text-xs text-gray-500">وضعیت پرداخت</p>
                  <p className="mt-1.5 text-sm font-medium text-gray-200">
                    {paymentLabels[order.payment_status]}
                  </p>
                </div>
              </div>

              {/* Actions */}
              {order.status === "pending" && (
                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  <button
                    onClick={() => handleOpenProposal(order)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
                  >
                    <Send size={16} />
                    ثبت پیشنهاد قیمت
                  </button>
                </div>
              )}

              {order.status === "in_progress" && (
                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  {order.payment_status === "successful" ? (
                    <button
                      onClick={() => handleOpenDelivery(order)}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
                    >
                      <Upload size={16} />
                      تحویل فایل نهایی
                    </button>
                  ) : (
                    <p className="text-sm text-amber-400">
                      سفارش در انتظار تأیید پرداخت است.
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Proposal Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseProposal();
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h2 className="text-base font-bold text-white">
                ثبت پیشنهاد سفارش
              </h2>

              <button
                onClick={handleCloseProposal}
                disabled={submitting}
                className="rounded-xl p-2 text-gray-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                aria-label="بستن فرم"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              سفارش:{" "}
              <span className="font-semibold text-white">
                {selectedOrder.title}
              </span>
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="proposed-price"
                  className="mb-2 block text-xs font-semibold text-gray-300"
                >
                  قیمت پیشنهادی (تومان)
                </label>

                <input
                  id="proposed-price"
                  type="number"
                  min="1"
                  step="1"
                  value={proposedPrice}
                  onChange={(e) => setProposedPrice(e.target.value)}
                  placeholder="مثلاً 2500000"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="delivery-days"
                  className="mb-2 block text-xs font-semibold text-gray-300"
                >
                  زمان تحویل (روز)
                </label>

                <input
                  id="delivery-days"
                  type="number"
                  min="1"
                  step="1"
                  value={deliveryDays}
                  onChange={(e) => setDeliveryDays(e.target.value)}
                  placeholder="مثلاً 7"
                  className={inputClass}
                />
              </div>

              <button
                onClick={() => void handleProposeOrder()}
                disabled={
                  submitting || !proposedPrice.trim() || !deliveryDays.trim()
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                {submitting ? "در حال ثبت..." : "ارسال پیشنهاد"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delivery Modal */}
      {selectedDeliveryOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseDelivery();
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h2 className="text-base font-bold text-white">تحویل سفارش</h2>

              <button
                onClick={handleCloseDelivery}
                disabled={delivering}
                className="rounded-xl p-2 text-gray-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                aria-label="بستن فرم"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              سفارش:{" "}
              <span className="font-semibold text-white">
                {selectedDeliveryOrder.title}
              </span>
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="delivery-file"
                  className="mb-2 block text-xs font-semibold text-gray-300"
                >
                  فایل صوتی نهایی
                </label>

                <input
                  id="delivery-file"
                  type="file"
                  accept=".mp3,.wav,.m4a,.flac,.ogg,audio/mpeg,audio/wav,audio/mp4,audio/x-wav,audio/flac,audio/ogg"
                  onChange={(e) => setDeliveryFile(e.target.files?.[0] || null)}
                  className="block w-full cursor-pointer rounded-xl border border-white/10 bg-[#0b0d14]/80 p-3 text-xs text-gray-400 file:ml-3 file:rounded-lg file:border-0 file:bg-indigo-500/20 file:px-3 file:py-2 file:font-medium file:text-indigo-300"
                />

                <p className="mt-2 text-xs text-gray-500">
                  حداکثر حجم: ۱۰۰ مگابایت
                </p>

                {deliveryFile && (
                  <p className="mt-2 break-all text-xs text-emerald-300">
                    فایل انتخاب‌شده: {deliveryFile.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="delivery-message"
                  className="mb-2 block text-xs font-semibold text-gray-300"
                >
                  توضیحات تحویل (اختیاری)
                </label>

                <textarea
                  id="delivery-message"
                  value={deliveryMessage}
                  onChange={(e) => setDeliveryMessage(e.target.value)}
                  rows={3}
                  placeholder="توضیحات مربوط به فایل نهایی..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <button
                onClick={() => void handleDeliverOrder()}
                disabled={delivering || !deliveryFile}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload size={16} />
                {delivering ? "در حال ارسال فایل..." : "ارسال فایل نهایی"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}