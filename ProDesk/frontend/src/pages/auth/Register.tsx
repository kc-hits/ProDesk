import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import {
  Music2,
  Headphones,
  ArrowRight,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  UserRound,
  Mic2,
  AudioLines,
  Sparkles,
  MoveLeft,
} from "lucide-react";

import { registerUser } from "../../services/auth.service";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/error";

const registerSchema = yup.object({
  fullName: yup
    .string()
    .trim()
    .min(3, "نام باید حداقل ۳ کاراکتر باشد")
    .required("وارد کردن نام الزامی است"),

  email: yup
    .string()
    .email("ایمیل واردشده معتبر نیست")
    .required("وارد کردن ایمیل الزامی است"),

  password: yup
    .string()
    .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
    .required("وارد کردن رمز عبور الزامی است"),

  role: yup
    .mixed<"artist" | "producer">()
    .oneOf(["artist", "producer"], "نقش انتخاب‌شده معتبر نیست")
    .required("انتخاب نوع حساب الزامی است"),
});

type RegisterFormData = {
  fullName: string;
  email: string;
  password: string;
  role: "artist" | "producer";
};

const Register = () => {
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      role: "artist",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setServerError("");
      setSuccessMessage("");

      const response = await registerUser(data);

      login(response.user, response.token);

      setSuccessMessage("ثبت‌نام با موفقیت انجام شد.");

      if (response.user.role === "artist") {
        navigate("/artist/dashboard");
      } else {
        navigate("/producer/dashboard");
      }
    } catch (error: unknown) {
      setServerError(getErrorMessage(error, "خطایی در ثبت‌نام رخ داد."));
    }
  };

  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080a0f] px-5 py-10 text-white"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-indigo-600/[0.08] blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-cyan-500/[0.07] blur-[120px]" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Register Form */}
        <div className="mx-auto w-full max-w-md">
          {/* Brand */}
          <Link to="/" className="mb-7 inline-flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-600/25">
              <Headphones size={24} />
            </div>

            <span className="text-2xl font-black tracking-tight">
              Pro
              <span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                Desk
              </span>
            </span>
          </Link>

          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-2xl shadow-black/40 sm:p-8">
            {/* Heading */}
            <div className="mb-7">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <Sparkles size={14} />
                به خانواده ProDesk بپیوند
              </div>

              <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
                ایجاد حساب کاربری
              </h1>

              <p className="mt-2.5 text-sm leading-7 text-gray-400">
                برای شروع فعالیت موسیقی خودت، اطلاعات زیر رو وارد کن.
              </p>
            </div>

            {/* Messages */}
            {serverError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                {serverError}
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
              >
                {successMessage}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-xs font-semibold tracking-wide text-gray-300">
                  نام و نام خانوادگی
                </label>

                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type="text"
                    placeholder="نام خود را وارد کنید"
                    autoComplete="name"
                    {...register("fullName")}
                    className={`w-full rounded-xl border bg-[#0b0d14]/80 py-3 pr-11 pl-4 text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 focus:bg-[#0d1019] focus:ring-4 ${
                      errors.fullName
                        ? "border-red-500/50 focus:border-red-400 focus:ring-red-500/10"
                        : "border-white/10 hover:border-white/20 focus:border-indigo-500 focus:ring-indigo-500/10"
                    }`}
                  />
                </div>

                {errors.fullName && (
                  <p className="mt-2 text-xs text-red-400">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-xs font-semibold tracking-wide text-gray-300">
                  آدرس ایمیل
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type="email"
                    placeholder="example@email.com"
                    dir="ltr"
                    autoComplete="email"
                    {...register("email")}
                    className={`w-full rounded-xl border bg-[#0b0d14]/80 py-3 pr-11 pl-4 text-left text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 focus:bg-[#0d1019] focus:ring-4 ${
                      errors.email
                        ? "border-red-500/50 focus:border-red-400 focus:ring-red-500/10"
                        : "border-white/10 hover:border-white/20 focus:border-indigo-500 focus:ring-indigo-500/10"
                    }`}
                  />
                </div>

                {errors.email && (
                  <p className="mt-2 text-xs text-red-400">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-xs font-semibold tracking-wide text-gray-300">
                  رمز عبور
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="حداقل ۸ کاراکتر"
                    autoComplete="new-password"
                    {...register("password")}
                    className={`w-full rounded-xl border bg-[#0b0d14]/80 py-3 pr-11 pl-12 text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 focus:bg-[#0d1019] focus:ring-4 ${
                      errors.password
                        ? "border-red-500/50 focus:border-red-400 focus:ring-red-500/10"
                        : "border-white/10 hover:border-white/20 focus:border-indigo-500 focus:ring-indigo-500/10"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-indigo-400"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-2 text-xs text-red-400">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Account Role */}
              <div>
                <label className="mb-2.5 block text-xs font-semibold tracking-wide text-gray-300">
                  نوع حساب کاربری
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {/* Artist */}
                  <label className="group cursor-pointer">
                    <input
                      type="radio"
                      value="artist"
                      {...register("role")}
                      className="peer sr-only"
                    />

                    <div className="rounded-2xl border border-white/10 bg-[#0b0d14]/80 p-4 transition-all duration-200 hover:border-cyan-500/40 peer-checked:border-cyan-500/60 peer-checked:bg-cyan-500/10 peer-checked:shadow-lg peer-checked:shadow-cyan-500/10">
                      <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-gray-400 transition group-hover:text-cyan-400">
                        <Mic2 size={21} />
                      </div>

                      <p className="text-sm font-bold text-white">هنرمند</p>

                      <p className="mt-1 text-xs leading-5 text-gray-500">
                        جست‌وجو و خرید بیت
                      </p>
                    </div>
                  </label>

                  {/* Producer */}
                  <label className="group cursor-pointer">
                    <input
                      type="radio"
                      value="producer"
                      {...register("role")}
                      className="peer sr-only"
                    />

                    <div className="rounded-2xl border border-white/10 bg-[#0b0d14]/80 p-4 transition-all duration-200 hover:border-indigo-500/40 peer-checked:border-indigo-500/60 peer-checked:bg-indigo-500/10 peer-checked:shadow-lg peer-checked:shadow-indigo-500/10">
                      <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-gray-400 transition group-hover:text-indigo-400">
                        <AudioLines size={21} />
                      </div>

                      <p className="text-sm font-bold text-white">پرودوسر</p>

                      <p className="mt-1 text-xs leading-5 text-gray-500">
                        انتشار و فروش بیت
                      </p>
                    </div>
                  </label>
                </div>

                {errors.role && (
                  <p className="mt-2 text-xs text-red-400">
                    {errors.role.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all duration-300 hover:from-indigo-500 hover:to-blue-500 hover:shadow-indigo-500/35 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "در حال ثبت‌نام..." : "ایجاد حساب کاربری"}

                {!isSubmitting && (
                  <MoveLeft
                    size={18}
                    className="transition group-hover:-translate-x-1"
                  />
                )}
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-sm text-gray-400">
              قبلاً حساب کاربری ساختی؟
              <Link
                to="/login"
                className="mr-1.5 font-bold text-indigo-400 transition hover:text-indigo-300"
              >
                وارد شو
              </Link>
            </div>
          </div>

          {/* Back Home */}
          <Link
            to="/"
            className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500 transition hover:text-indigo-400"
          >
            <ArrowRight size={16} />
            بازگشت به صفحه اصلی
          </Link>

          <p className="mt-6 text-center text-xs text-gray-600">
            © ۲۰۲۶ ProDesk | تمامی حقوق محفوظ است
          </p>
        </div>

        {/* Studio Image - Left Side */}
        <div className="relative hidden min-h-[650px] overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/40 lg:block">
          <img
            src="/images/login-studio.png"
            alt="ProDesk Music Studio"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#080a0f] via-[#080a0f]/35 to-transparent" />

          <div className="absolute bottom-0 right-0 z-10 p-10">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-4 py-1.5 text-xs font-semibold tracking-wider text-indigo-300 backdrop-blur-md">
              <AudioLines size={15} />
              YOUR CREATIVE SPACE
            </span>

            <h2 className="text-4xl font-black leading-relaxed text-white">
              خلاقیتت رو
              <span className="mt-2 block bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                به اشتراک بذار
              </span>
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-8 text-gray-300">
              به جمع هنرمندان و پرودوسرها بپیوند و فعالیت موسیقی خودت رو در
              ProDesk آغاز کن.
            </p>

            <div className="mt-7 flex items-center gap-6 text-gray-300">
              <div className="flex items-center gap-2">
                <Music2 size={19} className="text-cyan-400" />
                <span className="text-sm">Music</span>
              </div>

              <div className="flex items-center gap-2">
                <Headphones size={19} className="text-indigo-400" />
                <span className="text-sm">Creative</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Register;