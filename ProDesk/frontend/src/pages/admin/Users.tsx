import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users as UsersIcon,
  Eye,
  X,
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  Copy,
  Check,
  Ban,
  CheckCircle2,
} from "lucide-react";

import { getErrorMessage } from "../../utils/error";
import {
  getAdminUsers,
  updateAdminUserStatus,
  type AdminUser,
  type UserStatus,
} from "../../services/admin-dashboard.service";

import DashboardPageHeader from "../../components/dashboard/DashboardPageHeader";
import DashboardState from "../../components/dashboard/DashboardState";

const Users = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [copied, setCopied] = useState(false);

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getAdminUsers();
        setUsers(data);
      } catch (error: unknown) {
        setError(getErrorMessage(error, "خطا در دریافت لیست کاربران."));
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const roleLabels: Record<AdminUser["role"], string> = {
    artist: "هنرمند",
    producer: "تهیه‌کننده",
    admin: "مدیر",
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        user.full_name.toLowerCase().includes(searchValue) ||
        user.email.toLowerCase().includes(searchValue);

      const matchesRole = roleFilter === "all" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleToggleUserStatus = async () => {
    if (!selectedUser || isUpdatingStatus) return;

    const nextStatus: UserStatus =
      selectedUser.status === "active" ? "suspended" : "active";

    const actionText = nextStatus === "suspended" ? "تعلیق" : "فعال‌سازی";

    const confirmed = window.confirm(
      `آیا از ${actionText} حساب ${selectedUser.full_name} مطمئن هستید؟`,
    );

    if (!confirmed) return;

    try {
      setIsUpdatingStatus(true);
      setActionError("");

      const updatedUser = await updateAdminUserStatus(
        selectedUser.id,
        nextStatus,
      );

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === updatedUser.id ? updatedUser : user,
        ),
      );

      setSelectedUser(updatedUser);
    } catch (error: unknown) {
      setActionError(getErrorMessage(error, "تغییر وضعیت کاربر انجام نشد."));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (isLoading || error) {
    return <DashboardState isLoading={isLoading} error={error} />;
  }

  return (
    <div dir="rtl" className="space-y-8 text-white">
      <DashboardPageHeader
        title="مدیریت کاربران"
        description="لیست کاربران ثبت‌نام‌شده در پلتفرم ProDesk."
      />

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-xl shadow-black/20">
        {/* Header */}
        <div className="border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">همه کاربران</h2>
              <p className="mt-1 text-sm text-gray-400">
                نمایش {filteredUsers.length.toLocaleString("fa-IR")} کاربر از{" "}
                {users.length.toLocaleString("fa-IR")} کاربر
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <UsersIcon size={21} />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid gap-4 border-b border-white/10 p-6 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جست‌وجوی نام یا ایمیل..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 py-3 pr-10 pl-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-gray-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="all">همه نقش‌ها</option>
            <option value="artist">هنرمند</option>
            <option value="producer">تهیه‌کننده</option>
            <option value="admin">مدیر</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-gray-300 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="suspended">تعلیق‌شده</option>
          </select>
        </div>

        {/* Table */}
        {filteredUsers.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-gray-500">
              کاربری با این مشخصات پیدا نشد.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-right text-sm">
              <thead className="bg-white/[0.03] text-gray-400">
                <tr>
                  <th className="px-6 py-4 font-medium">نام کاربر</th>
                  <th className="px-6 py-4 font-medium">ایمیل</th>
                  <th className="px-6 py-4 font-medium">نقش</th>
                  <th className="px-6 py-4 font-medium">وضعیت</th>
                  <th className="px-6 py-4 font-medium">تاریخ عضویت</th>
                  <th className="px-6 py-4 font-medium">عملیات</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="px-6 py-4 font-semibold text-white">
                      {user.full_name}
                    </td>

                    <td className="px-6 py-4 text-gray-400">{user.email}</td>

                    <td className="px-6 py-4 text-gray-300">
                      {roleLabels[user.role]}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          user.status === "active"
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                            : "border-red-500/25 bg-red-500/10 text-red-300"
                        }`}
                      >
                        {user.status === "active" ? "فعال" : "تعلیق‌شده"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-400">
                      {new Date(user.created_at).toLocaleDateString("fa-IR")}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser(user);
                          setActionError("");
                        }}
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

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!isUpdatingStatus) setSelectedUser(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-modal-title"
            className="w-full max-w-lg rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2
                  id="user-modal-title"
                  className="text-lg font-bold text-white"
                >
                  جزئیات کاربر
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  اطلاعات حساب کاربری در ProDesk
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                disabled={isUpdatingStatus}
                aria-label="بستن پنجره"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* User Information */}
            <div className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                  <UserRound size={27} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">
                    {selectedUser.full_name}
                  </h3>
                  <p className="mt-1 text-sm text-gray-400">
                    {selectedUser.email}
                  </p>
                </div>
              </div>

              <div className="h-px bg-white/10" />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <div className="flex items-center gap-2 text-gray-500">
                    <ShieldCheck size={16} className="text-indigo-400" />
                    <span className="text-xs">نقش کاربر</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {roleLabels[selectedUser.role]}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4">
                  <div className="flex items-center gap-2 text-gray-500">
                    <UserRound size={16} className="text-cyan-400" />
                    <span className="text-xs">وضعیت حساب</span>
                  </div>
                  <p
                    className={`mt-2 text-sm font-semibold ${
                      selectedUser.status === "active"
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {selectedUser.status === "active" ? "فعال" : "تعلیق‌شده"}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4 sm:col-span-2">
                  <div className="flex items-center gap-2 text-gray-500">
                    <CalendarDays size={16} />
                    <span className="text-xs">تاریخ عضویت</span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-white">
                    {new Date(selectedUser.created_at).toLocaleString("fa-IR")}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/70 p-4 sm:col-span-2">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <Mail size={16} />
                    <span className="text-xs">شناسه کاربر</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="break-all text-xs text-gray-300">
                      {selectedUser.id}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyId(selectedUser.id)}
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
              {actionError && (
                <p className="mb-3 rounded-xl border border-red-500/25 bg-red-500/10 p-2.5 text-center text-sm text-red-300">
                  {actionError}
                </p>
              )}

              {selectedUser.role !== "admin" && (
                <button
                  type="button"
                  onClick={handleToggleUserStatus}
                  disabled={isUpdatingStatus}
                  className={`mb-3 flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    selectedUser.status === "active"
                      ? "border-red-500/25 bg-red-500/15 text-red-300 hover:bg-red-500/25"
                      : "border-emerald-500/25 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                  }`}
                >
                  {selectedUser.status === "active" ? (
                    <Ban size={17} />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}

                  {isUpdatingStatus
                    ? "در حال انجام..."
                    : selectedUser.status === "active"
                      ? "تعلیق حساب کاربر"
                      : "فعال‌سازی حساب کاربر"}
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                disabled={isUpdatingStatus}
                className="w-full rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50"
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

export default Users;