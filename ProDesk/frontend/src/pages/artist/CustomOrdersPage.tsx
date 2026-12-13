import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Music2,
  Clock3,
  Wallet,
  UserRound,
  CalendarDays,
  ClipboardList,
  Download,
  CheckCircle2,
  AlertCircle,
  FileAudio,
  MessageSquare,
  Plus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getMyCustomOrders,
  downloadCustomOrderDelivery,
  acceptCustomOrderProposal,
  type CustomOrder,
  type CustomOrderStatus,
} from "../../services/custom-order.service";

import api from "../../services/api";
import API_ENDPOINTS from "../../services/endpoints";
import { getErrorMessage } from "../../utils/error";

const statusLabels: Record<CustomOrderStatus, string> = {
  pending: "در انتظار پیشنهاد",
  proposed: "پیشنهاد ارسال شده",
  rejected: "رد شده",
  awaiting_payment: "در انتظار پرداخت",
  in_progress: "در حال ساخت",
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

type FilterType = "all" | CustomOrderStatus;

const formatPrice = (price: number | string | null) => {
  if (price === null) return "تعیین نشده";
  return `${Number(price).toLocaleString("fa-IR")} تومان`;
};

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const ArtistCustomOrdersPage = () => {
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [payingId, setPayingId] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const data = await getMyCustomOrders();
      setOrders(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.title.toLowerCase().includes(search.toLowerCase()) ||
        order.other_user_name.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "all" || order.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, activeFilter]);

  const stats = useMemo(
    () => ({
      total: orders.length,
      active: orders.filter((order) =>
        ["pending", "proposed", "awaiting_payment", "in_progress"].includes(
          order.status,
        ),
      ).length,
      delivered: orders.filter((order) => order.status === "delivered").length,
      completed: orders.filter((order) => order.status === "completed").length,
    }),
    [orders],
  );

  const handleDownload = async (order: CustomOrder) => {
    try {
      setDownloadingId(order.id);
      setError("");

      const blob = await downloadCustomOrderDelivery(order.id);

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `${order.title.replace(/[\\/:*?"<>|]/g, "-")}-final`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  const handleComplete = async (orderId: string) => {
    try {
      setCompletingId(orderId);
      setError("");

      await api.patch(`${API_ENDPOINTS.customOrders.base}/${orderId}/complete`);

      await fetchOrders(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCompletingId(null);
    }
  };

  const handleMockPayment = async (paymentId: string) => {
    try {
      setPayingId(paymentId);
      setError("");

      await api.post(API_ENDPOINTS.payments.complete(paymentId));

      await fetchOrders(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPayingId(null);
    }
  };

  const handleAcceptProposal = async (orderId: string) => {
    try {
      setAcceptingId(orderId);
      setError("");

      await acceptCustomOrderProposal(orderId);

      await fetchOrders(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAcceptingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="animate-spin text-indigo-400" size={28} />
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            سفارش‌های اختصاصی من
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            مشاهده وضعیت درخواست‌ها، پذیرش پیشنهادها و دریافت فایل‌های نهایی
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => void fetchOrders(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            بروزرسانی
          </button>

          <button
            onClick={() => navigate("/artist/custom-orders/create")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
          >
            <Plus size={18} />
            ثبت سفارش جدید
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            label: "کل سفارش‌ها",
            value: stats.total,
            icon: ClipboardList,
            accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
          },
          {
            label: "سفارش‌های فعال",
            value: stats.active,
            icon: Clock3,
            accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
          },
          {
            label: "تحویل داده شده",
            value: stats.delivered,
            icon: Music2,
            accent: "text-purple-400 bg-purple-500/10 border-purple-500/20",
          },
          {
            label: "تکمیل شده",
            value: stats.completed,
            icon: CheckCircle2,
            accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-400">
                  {item.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.accent}`}
                >
                  <Icon size={19} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-white">
                {item.value.toLocaleString("fa-IR")}
              </p>
            </div>
          );
        })}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-4 shadow-xl shadow-black/20">
        <div className="relative">
          <Search
            size={18}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جست‌وجوی عنوان سفارش یا تولیدکننده..."
            className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 py-3 pr-11 pl-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "همه"],
              ["pending", "در انتظار پیشنهاد"],
              ["proposed", "پیشنهاد شده"],
              ["awaiting_payment", "در انتظار پرداخت"],
              ["in_progress", "در حال ساخت"],
              ["delivered", "تحویل شده"],
              ["completed", "تکمیل شده"],
              ["rejected", "رد شده"],
            ] as [FilterType, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setActiveFilter(value)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                activeFilter === value
                  ? "border-indigo-500 bg-indigo-500/20 text-indigo-200 shadow-md shadow-indigo-500/15"
                  : "border-white/10 bg-[#0b0d14]/60 text-gray-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] py-16 text-center shadow-xl shadow-black/20">
          <Music2 size={42} className="mx-auto text-gray-600" />
          <h3 className="mt-4 text-base font-bold text-white">
            سفارشی پیدا نشد
          </h3>
          <p className="mt-1.5 text-sm text-gray-500">
            هنوز سفارشی با این مشخصات ثبت نشده است.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20 transition hover:border-indigo-500/30 sm:p-6"
            >
              {/* Order Header */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-bold text-white">
                      {order.title}
                    </h3>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        statusStyles[order.status]
                      }`}
                    >
                      {statusLabels[order.status]}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    {order.description}
                  </p>
                </div>

                <div className="shrink-0 space-y-3 rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-3.5 text-left">
                  <div>
                    <p className="text-[11px] text-gray-500">مبلغ پیشنهادی</p>
                    <p className="mt-1 text-sm font-extrabold text-indigo-300">
                      {formatPrice(order.proposed_price)}
                    </p>
                  </div>

                  {order.delivery_days && (
                    <div>
                      <p className="text-[11px] text-gray-500">زمان تحویل</p>
                      <p className="mt-1 flex items-center justify-end gap-1.5 text-xs font-semibold text-gray-200">
                        <Clock3 size={14} className="text-indigo-400" />
                        {order.delivery_days.toLocaleString("fa-IR")} روز
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Details */}
              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-3">
                <div className="flex items-center gap-3 rounded-xl bg-[#0b0d14]/50 p-3">
                  <UserRound size={17} className="text-indigo-400" />
                  <div>
                    <p className="text-[11px] text-gray-500">تولیدکننده</p>
                    <p className="mt-0.5 text-xs font-semibold text-gray-200">
                      {order.other_user_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-[#0b0d14]/50 p-3">
                  <Wallet size={17} className="text-cyan-400" />
                  <div>
                    <p className="text-[11px] text-gray-500">وضعیت پرداخت</p>
                    <p className="mt-0.5 text-xs font-semibold text-gray-200">
                      {order.payment_status === "successful"
                        ? "پرداخت موفق"
                        : order.payment_status === "pending"
                          ? "در انتظار پرداخت"
                          : order.payment_status === "failed"
                            ? "پرداخت ناموفق"
                            : "پرداخت نشده"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-[#0b0d14]/50 p-3">
                  <CalendarDays size={17} className="text-gray-400" />
                  <div>
                    <p className="text-[11px] text-gray-500">تاریخ ثبت</p>
                    <p className="mt-0.5 text-xs font-semibold text-gray-200">
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                </div>
              </div>

              {order.status === "proposed" && (
                <div className="mt-5 rounded-2xl border border-indigo-500/25 bg-indigo-500/10 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-bold text-indigo-200">
                        پیشنهاد تولیدکننده آماده است.
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        با پذیرش پیشنهاد، سفارش وارد مرحله پرداخت می‌شود.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAcceptProposal(order.id)}
                      disabled={acceptingId === order.id}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {acceptingId === order.id ? (
                        <>
                          <RefreshCw size={15} className="animate-spin" />
                          در حال پذیرش...
                        </>
                      ) : (
                        "پذیرش پیشنهاد"
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Delivery Information */}
              {(order.status === "delivered" ||
                order.status === "completed") && (
                <div className="mt-5 rounded-2xl border border-purple-500/25 bg-purple-500/10 p-4">
                  <div className="flex items-center gap-2 text-purple-300">
                    <FileAudio size={18} />
                    <span className="text-sm font-bold">
                      فایل نهایی آماده دریافت است
                    </span>
                  </div>

                  {order.delivery_message && (
                    <div className="mt-3 flex items-start gap-2 text-xs leading-6 text-gray-300">
                      <MessageSquare
                        size={16}
                        className="mt-0.5 shrink-0 text-gray-400"
                      />
                      <p>{order.delivery_message}</p>
                    </div>
                  )}

                  {order.delivery_created_at && (
                    <p className="mt-2.5 text-xs text-gray-400">
                      تاریخ تحویل: {formatDate(order.delivery_created_at)}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => void handleDownload(order)}
                      disabled={downloadingId === order.id}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50"
                    >
                      {downloadingId === order.id ? (
                        <RefreshCw size={15} className="animate-spin" />
                      ) : (
                        <Download size={15} />
                      )}
                      دانلود فایل نهایی
                    </button>

                    {order.status === "delivered" && (
                      <button
                        onClick={() => void handleComplete(order.id)}
                        disabled={completingId === order.id}
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-50"
                      >
                        {completingId === order.id ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={15} />
                        )}
                        تکمیل سفارش
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Delivery Progress */}
              {order.status === "in_progress" && (
                <div className="mt-5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-xs font-medium text-cyan-200">
                  سفارش شما در حال ساخت است.
                  {order.delivery_days && (
                    <span className="mr-2 text-gray-400">
                      زمان توافق‌شده:{" "}
                      {order.delivery_days.toLocaleString("fa-IR")} روز
                    </span>
                  )}
                </div>
              )}

              {order.status === "awaiting_payment" && (
                <div className="mt-5 rounded-2xl border border-orange-500/25 bg-orange-500/10 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-bold text-orange-300">
                        سفارش در انتظار پرداخت است.
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        برای شروع فرایند ساخت بیت، پرداخت آزمایشی را تأیید کن.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (order.payment_id) {
                          handleMockPayment(order.payment_id);
                        }
                      }}
                      disabled={
                        !order.payment_id || payingId === order.payment_id
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-orange-600 to-amber-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-orange-600/20 transition hover:from-orange-500 hover:to-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {payingId === order.payment_id ? (
                        <>
                          <RefreshCw size={15} className="animate-spin" />
                          در حال تأیید...
                        </>
                      ) : (
                        <>
                          <Wallet size={15} />
                          پرداخت شد
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ArtistCustomOrdersPage;