import { useEffect, useState, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  Music2,
  FileText,
  Globe,
  ExternalLink,
  CircleUserRound,
  Pencil,
  Save,
  X,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  Music,
  Camera,
  Send,
  Play,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  type UserProfile,
  type UpdateProfileData,
  changeMyPassword,
  type ChangePasswordData,
} from "../../services/profile.service";

const socialFields = [
  { key: "instagram", label: "اینستاگرام", icon: Camera },
  { key: "youtube", label: "یوتیوب", icon: Play },
  { key: "soundcloud", label: "ساندکلاد", icon: Music },
  { key: "spotify", label: "اسپاتیفای", icon: Music2 },
  { key: "telegram", label: "تلگرام", icon: Send },
  { key: "website", label: "وب‌سایت", icon: Globe },
];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0b0d14]/80 px-4 py-3 text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 hover:border-white/20 focus:border-indigo-500 focus:bg-[#0d1019] focus:ring-4 focus:ring-indigo-500/10";

const ProfilePage = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordData, setPasswordData] = useState<ChangePasswordData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [formData, setFormData] = useState<UpdateProfileData>({
    full_name: "",
    email: "",
    artist_name: "",
    producer_name: "",
    bio: "",
    social_links: {},
  });

  const fillForm = (data: UserProfile) => {
    setFormData({
      full_name: data.full_name || "",
      email: data.email || "",
      artist_name: data.artist_name || "",
      producer_name: data.producer_name || "",
      bio: data.bio || "",
      social_links: data.social_links || {},
    });
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getMyProfile();
        setProfile(data);
        fillForm(data);
      } catch (error) {
        console.error(error);
        setError("دریافت اطلاعات پروفایل با خطا مواجه شد.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (field: keyof UpdateProfileData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSocialChange = (key: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      social_links: {
        ...prev.social_links,
        [key]: value,
      },
    }));
  };

  const handleEdit = () => {
    if (!profile) return;

    fillForm(profile);
    setSaveError("");
    setSuccess("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (profile) {
      fillForm(profile);
    }

    setSaveError("");
    setIsEditing(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!profile) return;

    setSaveError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const payload: UpdateProfileData = {
        full_name: formData.full_name?.trim(),
        email: formData.email?.trim(),
      };

      if (profile.role === "artist") {
        payload.artist_name = formData.artist_name?.trim() || null;
        payload.bio = formData.bio?.trim() || null;
        payload.social_links = Object.fromEntries(
          Object.entries(formData.social_links || {}).filter(
            ([, value]) => value.trim() !== "",
          ),
        );
      }

      if (profile.role === "producer") {
        payload.producer_name = formData.producer_name?.trim() || null;
        payload.bio = formData.bio?.trim() || null;
        payload.social_links = Object.fromEntries(
          Object.entries(formData.social_links || {}).filter(
            ([, value]) => value.trim() !== "",
          ),
        );
      }

      const updatedProfile = await updateMyProfile(payload);

      setProfile(updatedProfile);
      fillForm(updatedProfile);
      setIsEditing(false);
      setSuccess("اطلاعات پروفایل با موفقیت ذخیره شد.");
    } catch (error) {
      console.error(error);

      const responseMessage = (
        error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        }
      ).response?.data?.message;

      setSaveError(responseMessage || "ذخیره اطلاعات با خطا مواجه شد.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (passwordData.newPassword.length < 8) {
      setPasswordError("رمز عبور جدید باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("تکرار رمز عبور با رمز جدید مطابقت ندارد.");
      return;
    }

    setIsChangingPassword(true);

    try {
      const message = await changeMyPassword(passwordData);

      setPasswordSuccess(message);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      const responseMessage = (
        error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        }
      ).response?.data?.message;

      setPasswordError(responseMessage || "تغییر رمز عبور با خطا مواجه شد.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-9 w-9 animate-spin text-indigo-400" />
          <p className="mt-3 text-sm text-gray-400">
            در حال دریافت اطلاعات پروفایل...
          </p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center">
        <p className="text-sm text-red-300">
          {error || "اطلاعات پروفایلی پیدا نشد."}
        </p>
      </div>
    );
  }

  const displayName =
    profile.role === "artist"
      ? profile.artist_name || profile.full_name
      : profile.role === "producer"
        ? profile.producer_name || profile.full_name
        : profile.full_name;

  const roleLabels = {
    artist: "هنرمند",
    producer: "پرودیوسر",
    admin: "مدیر سیستم",
  };

  const roleLabel = roleLabels[profile.role];

  const initials = profile.full_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  const socialLinks = Object.entries(profile.social_links || {}).filter(
    ([, value]) => Boolean(value?.trim()),
  );

  const isCreativeUser =
    profile.role === "artist" || profile.role === "producer";

  return (
    <div dir="rtl" className="mx-auto max-w-5xl space-y-7 pb-10 text-white">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
            پروفایل من
          </h1>

          <p className="mt-1.5 text-sm text-gray-400">
            اطلاعات حساب کاربری، امنیت و هویت حرفه‌ای خودت رو مدیریت کن.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
          >
            <Pencil size={16} />
            ویرایش پروفایل
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#121520] px-4 py-3 text-sm font-medium text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              <X size={16} />
              انصراف
            </button>

            <button
              type="submit"
              form="profile-form"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} />
              {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
          </div>
        )}
      </div>

      {success && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
          {success}
        </div>
      )}

      {saveError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="shrink-0 text-red-400" />
          {saveError}
        </div>
      )}

      <form id="profile-form" onSubmit={handleSubmit} className="space-y-7">
        {/* Profile Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-2xl shadow-black/25 sm:p-8">
          <div className="pointer-events-none absolute -left-20 -top-20 h-60 w-60 rounded-full bg-indigo-600/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 right-10 h-52 w-52 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-indigo-500/25 bg-indigo-500/10 text-3xl font-extrabold text-indigo-300 shadow-lg shadow-indigo-500/10">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials || <CircleUserRound size={40} />
              )}
            </div>

            <div className="text-center sm:text-right">
              <span className="inline-flex rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
                {roleLabel}
              </span>

              <h2 className="mt-3 text-2xl font-extrabold text-white">
                {displayName}
              </h2>

              <p className="mt-1.5 text-sm text-gray-400" dir="ltr">
                {profile.email}
              </p>
            </div>
          </div>
        </section>

        {/* Personal Information */}
        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
          <div className="mb-6 flex items-center gap-3 border-b border-white/[0.06] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <UserRound size={20} />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">اطلاعات شخصی</h3>
              <p className="text-xs text-gray-500">
                اطلاعات پایه حساب کاربری
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-400">
                نام و نام خانوادگی
              </label>

              {isEditing ? (
                <input
                  className={inputClass}
                  value={formData.full_name || ""}
                  onChange={(e) => handleChange("full_name", e.target.value)}
                  required
                  minLength={2}
                />
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b0d14]/60 px-4 py-3 text-sm text-gray-200">
                  <UserRound size={16} className="text-indigo-400" />
                  {profile.full_name}
                </div>
              )}
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-400">
                آدرس ایمیل
              </label>

              {isEditing ? (
                <input
                  type="email"
                  dir="ltr"
                  className={inputClass}
                  value={formData.email || ""}
                  onChange={(e) => handleChange("email", e.target.value)}
                  required
                />
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b0d14]/60 px-4 py-3 text-sm text-gray-200">
                  <Mail size={16} className="text-cyan-400" />
                  <span dir="ltr">{profile.email}</span>
                </div>
              )}
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-400">
                نوع حساب
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0b0d14]/60 px-4 py-3 text-sm text-gray-200">
                <Music2 size={16} className="text-purple-400" />
                {roleLabel}
              </div>
            </div>
          </div>
        </section>

        {/* Creative Profile */}
        {isCreativeUser && (
          <>
            <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
              <div className="mb-6 flex items-center gap-3 border-b border-white/[0.06] pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-400">
                  <Music2 size={20} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">
                    اطلاعات حرفه‌ای
                  </h3>
                  <p className="text-xs text-gray-500">
                    هویت و معرفی حرفه‌ای شما در مارکت‌پلیس
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-gray-400">
                    {profile.role === "artist" ? "نام هنری" : "نام پرودیوسری"}
                  </label>

                  {isEditing ? (
                    <input
                      className={inputClass}
                      value={
                        profile.role === "artist"
                          ? formData.artist_name || ""
                          : formData.producer_name || ""
                      }
                      onChange={(e) =>
                        handleChange(
                          profile.role === "artist"
                            ? "artist_name"
                            : "producer_name",
                          e.target.value,
                        )
                      }
                      placeholder="نام حرفه‌ای خود را وارد کنید"
                    />
                  ) : (
                    <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/60 px-4 py-3 text-sm text-gray-200">
                      {profile.artist_name ||
                        profile.producer_name ||
                        "هنوز ثبت نشده است"}
                    </div>
                  )}
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <FileText size={15} className="text-indigo-400" />
                    <label className="text-xs font-semibold text-gray-400">
                      درباره من
                    </label>
                  </div>

                  {isEditing ? (
                    <textarea
                      rows={5}
                      maxLength={500}
                      className={`${inputClass} resize-y leading-7`}
                      value={formData.bio || ""}
                      onChange={(e) => handleChange("bio", e.target.value)}
                      placeholder="درباره فعالیت و تجربه حرفه‌ای خود بنویسید..."
                    />
                  ) : (
                    <div className="rounded-xl border border-white/[0.06] bg-[#0b0d14]/60 p-4">
                      <p className="whitespace-pre-wrap text-sm leading-8 text-gray-300">
                        {profile.bio || "هنوز توضیحاتی ثبت نشده است."}
                      </p>
                    </div>
                  )}

                  {isEditing && (
                    <p className="mt-2 text-left text-xs text-gray-500">
                      {(formData.bio || "").length.toLocaleString("fa-IR")} از ۵۰۰
                      کاراکتر
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Social Links */}
            <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
              <div className="mb-6 flex items-center gap-3 border-b border-white/[0.06] pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
                  <Globe size={20} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">
                    شبکه‌های اجتماعی
                  </h3>
                  <p className="text-xs text-gray-500">
                    راه‌های ارتباطی و صفحات حرفه‌ای شما
                  </p>
                </div>
              </div>

              {isEditing ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {socialFields.map((field) => {
                    const Icon = field.icon;

                    return (
                      <div key={field.key}>
                        <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-400">
                          <Icon size={15} className="text-indigo-400" />
                          {field.label}
                        </label>

                        <input
                          dir="ltr"
                          className={inputClass}
                          value={formData.social_links?.[field.key] || ""}
                          onChange={(e) =>
                            handleSocialChange(field.key, e.target.value)
                          }
                          placeholder="https://..."
                        />
                      </div>
                    );
                  })}
                </div>
              ) : socialLinks.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {socialLinks.map(([key, value]) => {
                    const field = socialFields.find(
                      (item) => item.key === key.toLowerCase(),
                    );
                    const Icon = field?.icon || Globe;

                    return (
                      <a
                        key={key}
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b0d14]/75 p-4 transition hover:border-indigo-500/40 hover:bg-indigo-500/10"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                            <Icon size={17} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-bold text-gray-200">
                              {field?.label || key}
                            </p>

                            <p
                              dir="ltr"
                              className="mt-0.5 truncate text-xs text-gray-500"
                            >
                              {value}
                            </p>
                          </div>
                        </div>

                        <ExternalLink
                          size={15}
                          className="shrink-0 text-gray-500"
                        />
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="flex min-h-32 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0b0d14]/60 px-4 text-center">
                  <Globe size={24} className="text-gray-600" />
                  <p className="mt-2.5 text-sm text-gray-400">
                    هنوز شبکه اجتماعی ثبت نکرده‌ای.
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </form>

      {/* Security Section */}
      <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20">
        <div className="mb-6 flex items-center gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
            <ShieldCheck size={20} />
          </div>

          <div>
            <h3 className="text-base font-bold text-white">امنیت حساب</h3>
            <p className="text-xs text-gray-500">
              برای حفظ امنیت حساب، رمز عبور خود را مدیریت کنید.
            </p>
          </div>
        </div>

        {passwordSuccess && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
            {passwordSuccess}
          </div>
        )}

        {passwordError && (
          <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={18} className="shrink-0 text-red-400" />
            {passwordError}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {(
              [
                {
                  key: "currentPassword",
                  label: "رمز عبور فعلی",
                  visibility: "current",
                },
                {
                  key: "newPassword",
                  label: "رمز عبور جدید",
                  visibility: "new",
                },
                {
                  key: "confirmPassword",
                  label: "تکرار رمز عبور جدید",
                  visibility: "confirm",
                },
              ] as const
            ).map((field) => (
              <div key={field.key}>
                <label className="mb-2 block text-xs font-semibold text-gray-400">
                  {field.label}
                </label>

                <div className="relative">
                  <input
                    type={showPasswords[field.visibility] ? "text" : "password"}
                    dir="ltr"
                    autoComplete="new-password"
                    className={`${inputClass} pl-11`}
                    value={passwordData[field.key]}
                    onChange={(e) => {
                      setPasswordData((prev) => ({
                        ...prev,
                        [field.key]: e.target.value,
                      }));
                      setPasswordError("");
                      setPasswordSuccess("");
                    }}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        [field.visibility]: !prev[field.visibility],
                      }))
                    }
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-indigo-400"
                    aria-label={
                      showPasswords[field.visibility]
                        ? "مخفی کردن رمز عبور"
                        : "نمایش رمز عبور"
                    }
                  >
                    {showPasswords[field.visibility] ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              رمز جدید باید حداقل ۸ کاراکتر باشد.
            </p>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LockKeyhole size={16} />
              {isChangingPassword ? "در حال تغییر رمز..." : "تغییر رمز عبور"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default ProfilePage;