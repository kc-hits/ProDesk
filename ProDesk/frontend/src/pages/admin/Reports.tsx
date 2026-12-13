import { useEffect, useMemo, useState } from "react";
import {
  Flag,
  Search,
  Eye,
  X,
  Star,
  UserRound,
  Music2,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock3,
  MessageSquare,
  FileText,
} from "lucide-react";

import DashboardPageHeader from "../../components/dashboard/DashboardPageHeader";
import DashboardState from "../../components/dashboard/DashboardState";
import { getErrorMessage } from "../../utils/error";

import {
  getAdminReviewReports,
  updateAdminReviewReportStatus,
  type AdminReviewReport,
  type ReviewReportStatus,
  updateAdminUserStatus,
} from "../../services/admin-report.service";

const Reports = () => {
  const [reports, setReports] = useState<AdminReviewReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedReport, setSelectedReport] =
    useState<AdminReviewReport | null>(null);

  const [adminNote, setAdminNote] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdatingUserStatus, setIsUpdatingUserStatus] = useState(false);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const data = await getAdminReviewReports();
        setReports(data);
      } catch (error: unknown) {
        setError(getErrorMessage(error, "خطا در دریافت گزارش‌ها."));
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, []);

  const statusLabels: Record<ReviewReportStatus, string> = {
    pending: "در انتظار بررسی",
    approved: "تأییدشده",
    rejected: "ردشده",
  };

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        report.beat_title.toLowerCase().includes(searchValue) ||
        report.artist_name.toLowerCase().includes(searchValue) ||
        report.producer_name.toLowerCase().includes(searchValue) ||
        report.reason.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" || report.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  const pendingCount = reports.filter(
    (report) => report.status === "pending",
  ).length;

  const approvedCount = reports.filter(
    (report) => report.status === "approved",
  ).length;

  const rejectedCount = reports.filter(
    (report) => report.status === "rejected",
  ).length;

  const openReport = (report: AdminReviewReport) => {
    setSelectedReport(report);
    setAdminNote(report.admin_note || "");
    setActionError("");
  };

  const handleUpdateStatus = async (status: "approved" | "rejected") => {
    if (!selectedReport) return;

    setIsSubmitting(true);
    setActionError("");

    try {
      await updateAdminReviewReportStatus(selectedReport.id, {
        status,
        adminNote: adminNote.trim() || null,
      });

      setReports((previousReports) =>
        previousReports.map((report) =>
          report.id === selectedReport.id
            ? {
                ...report,
                status,
                admin_note: adminNote.trim() || null,
                reviewed_at: new Date().toISOString(),
              }
            : report,
        ),
      );

      setSelectedReport(null);
      setAdminNote("");
    } catch (error: unknown) {
      setActionError(getErrorMessage(error, "خطا در ثبت نتیجه بررسی گزارش."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusStyle = (status: ReviewReportStatus) => {
    switch (status) {
      case "approved":
        return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";

      case "rejected":
        return "border-red-500/25 bg-red-500/10 text-red-300";

      default:
        return "border-amber-500/25 bg-amber-500/10 text-amber-300";
    }
  };

  if (isLoading || error) {
    return <DashboardState isLoading={isLoading} error={error} />;
  }

  const handleToggleArtistStatus = async () => {
    if (!selectedReport || isUpdatingUserStatus) return;

    const nextStatus =
      selectedReport.artist_status === "active" ? "suspended" : "active";

    const confirmed = window.confirm(
      nextStatus === "suspended"
        ? `آیا مطمئن هستید که می‌خواهید حساب ${selectedReport.artist_name} را غیرفعال کنید؟`
        : `آیا مطمئن هستید که می‌خواهید حساب ${selectedReport.artist_name} را دوباره فعال کنید؟`,
    );

    if (!confirmed) return;

    setIsUpdatingUserStatus(true);
    setActionError("");

    try {
      await updateAdminUserStatus(selectedReport.artist_id, nextStatus);

      setReports((previousReports) =>
        previousReports.map((report) =>
          report.artist_id === selectedReport.artist_id
            ? { ...report, artist_status: nextStatus }
            : report,
        ),
      );

      setSelectedReport((previousReport) =>
        previousReport
          ? { ...previousReport, artist_status: nextStatus }
          : null,
      );
    } catch (error: unknown) {
      setActionError(
        getErrorMessage(error, "خطا در تغییر وضعیت حساب هنرمند."),
      );
    } finally {
      setIsUpdatingUserStatus(false);
    }
  };

  return (
    <div dir="rtl" className="space-y-8 text-white">
      <DashboardPageHeader
        title="مدیریت گزارش نظرات"
        description="بررسی گزارش‌های ثبت‌شده توسط تولیدکنندگان درباره نظرات هنرمندان."
      />

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">همه گزارش‌ها</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <Flag size={18} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-white">
            {reports.length.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">در انتظار بررسی</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
              <Clock3 size={18} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-amber-400">
            {pendingCount.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">تأییدشده</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-emerald-400">
            {approvedCount.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-400">ردشده</p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
              <XCircle size={18} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-red-400">
            {rejectedCount.toLocaleString("fa-IR")}
          </p>
        </div>
      </section>

      {/* Reports List */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-xl shadow-black/20">
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">لیست گزارش‌ها</h2>
              <p className="mt-1 text-sm text-gray-400">
                نمایش {filteredReports.length.toLocaleString("fa-IR")} گزارش از{" "}
                {reports.length.toLocaleString("fa-IR")} گزارش
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <Flag size={21} />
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
              placeholder="جست‌وجوی بیت، هنرمند یا تولیدکننده..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 py-3 pr-10 pl-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-gray-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="pending">در انتظار بررسی</option>
            <option value="approved">تأییدشده</option>
            <option value="rejected">ردشده</option>
          </select>
        </div>

        {/* Reports */}
        {filteredReports.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 p-6">
            <Flag size={30} className="text-gray-600" />
            <p className="text-sm text-gray-500">
              گزارشی با این مشخصات پیدا نشد.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="flex flex-col gap-5 p-6 transition hover:bg-white/[0.02] lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-bold text-white">
                      {report.beat_title}
                    </h3>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(report.status)}`}
                    >
                      {statusLabels[report.status]}
                    </span>
                  </div>

                  <div className="grid gap-3 text-sm text-gray-400 sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <UserRound size={16} className="text-indigo-400" />
                      <span>هنرمند: {report.artist_name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Music2 size={16} className="text-cyan-400" />
                      <span>تولیدکننده: {report.producer_name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Flag size={16} className="text-amber-400" />
                      <span>دلیل گزارش: {report.reason}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <CalendarDays size={16} className="text-gray-500" />
                      <span>
                        {new Date(report.created_at).toLocaleDateString("fa-IR")}
                      </span>
                    </div>
                  </div>

                  {report.comment && (
                    <p className="line-clamp-2 text-sm leading-7 text-gray-500">
                      نظر هنرمند: {report.comment}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openReport(report)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3 text-sm font-medium text-indigo-300 transition hover:bg-indigo-500/20 hover:text-white"
                >
                  <Eye size={17} />
                  بررسی گزارش
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Report Details Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => !isSubmitting && setSelectedReport(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2
                  id="report-modal-title"
                  className="text-lg font-bold text-white"
                >
                  بررسی گزارش نظر
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  بررسی جزئیات و ثبت نتیجه توسط مدیر
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                disabled={isSubmitting}
                aria-label="بستن پنجره"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Beat and Review Information */}
              <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                <div className="flex items-center gap-2 text-gray-500">
                  <Music2 size={17} className="text-indigo-400" />
                  <span className="text-xs">بیت موردنظر</span>
                </div>

                <p className="mt-2 font-bold text-white">
                  {selectedReport.beat_title}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <p className="text-xs text-gray-500">هنرمند</p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {selectedReport.artist_name}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <p className="text-xs text-gray-500">تولیدکننده گزارش‌دهنده</p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {selectedReport.producer_name}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <p className="text-xs text-gray-500">امتیاز ثبت‌شده</p>
                  <div className="mt-2 flex items-center gap-2 text-amber-400">
                    <Star size={16} className="fill-amber-400" />
                    <span className="text-sm font-semibold">
                      {selectedReport.rating.toLocaleString("fa-IR")} از ۵
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <p className="text-xs text-gray-500">تاریخ گزارش</p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {new Date(selectedReport.created_at).toLocaleString("fa-IR")}
                  </p>
                </div>
              </div>

              {/* Report Reason */}
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4">
                <div className="flex items-center gap-2 text-amber-300">
                  <Flag size={17} />
                  <span className="text-sm font-bold">دلیل گزارش</span>
                </div>

                <p className="mt-3 text-sm leading-7 text-gray-200">
                  {selectedReport.reason}
                </p>

                {selectedReport.description && (
                  <p className="mt-2 border-t border-white/10 pt-3 text-sm leading-7 text-gray-300">
                    {selectedReport.description}
                  </p>
                )}
              </div>

              {/* Artist Account Status */}
              <div className="rounded-xl border border-white/10 bg-[#0b0d14]/70 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">
                      وضعیت حساب هنرمند
                    </p>

                    <p
                      className={`mt-1.5 text-sm font-medium ${
                        selectedReport.artist_status === "active"
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {selectedReport.artist_status === "active"
                        ? "حساب فعال است"
                        : "حساب غیرفعال است"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleArtistStatus}
                    disabled={isUpdatingUserStatus || isSubmitting}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      selectedReport.artist_status === "active"
                        ? "border-red-500/25 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                        : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                    }`}
                  >
                    {selectedReport.artist_status === "active"
                      ? "غیرفعال‌کردن حساب"
                      : "فعال‌سازی مجدد حساب"}

                    {isUpdatingUserStatus && (
                      <span className="animate-spin">◌</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Original Comment */}
              <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                <div className="flex items-center gap-2 text-gray-400">
                  <MessageSquare size={17} className="text-indigo-400" />
                  <span className="text-sm font-bold">متن نظر گزارش‌شده</span>
                </div>

                <p className="mt-3 text-sm leading-8 text-gray-300">
                  {selectedReport.comment || "این نظر متنی ندارد."}
                </p>
              </div>

              {/* Admin Note */}
              <div>
                <label
                  htmlFor="admin-note"
                  className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-300"
                >
                  <FileText size={16} className="text-indigo-400" />
                  یادداشت مدیر
                </label>

                <textarea
                  id="admin-note"
                  rows={3}
                  maxLength={1000}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  disabled={selectedReport.status !== "pending" || isSubmitting}
                  placeholder="توضیحات یا نتیجه بررسی را وارد کنید..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#0b0d14]/80 p-4 text-sm leading-7 text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
                <p className="mt-1.5 text-left text-xs text-gray-500">
                  {adminNote.length.toLocaleString("fa-IR")} / ۱۰۰۰
                </p>
              </div>

              {actionError && (
                <p className="rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-sm text-red-300">
                  {actionError}
                </p>
              )}

              {selectedReport.status !== "pending" && (
                <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-sm text-gray-400">
                  این گزارش قبلاً بررسی شده است. امکان تغییر مجدد وضعیت وجود ندارد.
                </p>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row">
              {selectedReport.status === "pending" ? (
                <>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleUpdateStatus("approved")}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/15 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-50"
                  >
                    <CheckCircle2 size={17} />
                    {isSubmitting ? "در حال ثبت..." : "تأیید گزارش"}
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleUpdateStatus("rejected")}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/15 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/25 disabled:opacity-50"
                  >
                    <XCircle size={17} />
                    {isSubmitting ? "در حال ثبت..." : "رد گزارش"}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="w-full rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
                >
                  بستن
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;