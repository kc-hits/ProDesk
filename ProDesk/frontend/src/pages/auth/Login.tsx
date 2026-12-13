import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import {
  Headphones,
  ArrowRight,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Sparkles,
  MoveLeft,
} from "lucide-react";

import { loginUser } from "../../services/auth.service";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/error";

const loginSchema = yup.object({
  email: yup
    .string()
    .email("ایمیل واردشده معتبر نیست")
    .required("وارد کردن ایمیل الزامی است"),

  password: yup.string().required("وارد کردن رمز عبور الزامی است"),
});

type LoginFormData = {
  email: string;
  password: string;
};

const Login = () => {
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setServerError("");
      setSuccessMessage("");

      const response = await loginUser(data);

      login(response.user, response.token);

      setSuccessMessage("ورود با موفقیت انجام شد.");

      if (response.user.role === "artist") {
        navigate("/artist/dashboard");
      } else if (response.user.role === "producer") {
        navigate("/producer/dashboard");
      } else {
        navigate("/admin/dashboard");
      }
    } catch (error: unknown) {
      setServerError(getErrorMessage(error, "خطایی در ورود رخ داد."));
    }
  };

  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080a0f] px-5 py-12 text-white"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-indigo-600/[0.08] blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-cyan-500/[0.07] blur-[120px]" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Login Form */}
        <div className="mx-auto w-full max-w-md">
          {/* Brand */}
          <Link to="/" className="mb-8 inline-flex items-center gap-3">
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

          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-2xl shadow-black/40 sm:p-9">
            {/* Form Heading */}
            <div className="mb-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <Sparkles size={14} />
                خوش برگشتی!
              </div>

              <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
                ورود به حساب
              </h1>

              <p className="mt-2.5 text-sm leading-7 text-gray-400">
                برای ادامه فعالیت در ProDesk، اطلاعات حساب خودت رو وارد کن.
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

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                    className={`w-full rounded-xl border bg-[#0b0d14]/80 py-3.5 pl-4 pr-11 text-left text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 focus:bg-[#0d1019] focus:ring-4 ${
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
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold tracking-wide text-gray-300">
                    رمز عبور
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-xs text-indigo-400 transition hover:text-indigo-300"
                  >
                    فراموشی رمز عبور؟
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="رمز عبور خود را وارد کنید"
                    autoComplete="current-password"
                    {...register("password")}
                    className={`w-full rounded-xl border bg-[#0b0d14]/80 py-3.5 pl-12 pr-11 text-sm text-white outline-none transition-all duration-200 placeholder:text-gray-600 focus:bg-[#0d1019] focus:ring-4 ${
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

              {/* Remember */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="remember"
                  className="h-4 w-4 cursor-pointer rounded accent-indigo-500"
                />

                <label
                  htmlFor="remember"
                  className="cursor-pointer text-xs text-gray-400"
                >
                  مرا به خاطر بسپار
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all duration-300 hover:from-indigo-500 hover:to-blue-500 hover:shadow-indigo-500/35 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "در حال ورود..." : "ورود به حساب"}

                {!isSubmitting && (
                  <MoveLeft
                    size={18}
                    className="transition group-hover:-translate-x-1"
                  />
                )}
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-7 border-t border-white/[0.08] pt-6 text-center text-sm text-gray-400">
              هنوز حساب کاربری نداری؟
              <Link
                to="/register"
                className="mr-1.5 font-bold text-indigo-400 transition hover:text-indigo-300"
              >
                ثبت‌نام کن
              </Link>
            </div>
          </div>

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

        {/* Visual Section */}
        <div className="relative hidden h-[600px] overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/40 lg:block">
          <img
            src="/images/login-studio.png"
            alt="Music Studio"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080a0f] via-[#080a0f]/35 to-transparent" />

          {/* Content */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-10">
            <span className="mb-4 inline-flex rounded-full border border-indigo-500/30 bg-indigo-500/15 px-4 py-1.5 text-xs font-semibold tracking-wider text-indigo-300 backdrop-blur-md">
              YOUR CREATIVE SPACE
            </span>

            <h2 className="text-4xl font-black leading-relaxed text-white">
              موسیقی تو،
              <span className="block bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                مسیر حرفه‌ای تو
              </span>
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-8 text-gray-300">
              وارد دنیای ProDesk شو؛ جایی برای ارتباط هنرمندان و تهیه‌کنندگان و
              ساختن ایده‌های جدید موسیقی.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Login;