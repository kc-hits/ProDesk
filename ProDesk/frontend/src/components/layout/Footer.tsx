import { Link } from "react-router-dom";
import { Headphones, Mail, ArrowUp, Music2, MoveUpLeft } from "lucide-react";

const Footer = () => {
  return (
    <footer
      dir="rtl"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#080a0f] px-4 pt-12 sm:px-6 sm:pt-16"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute -top-32 right-[-100px] h-64 w-64 rounded-full bg-indigo-600/[0.07] blur-[90px] sm:h-72 sm:w-72 sm:blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 left-[-100px] h-64 w-64 rounded-full bg-cyan-500/[0.06] blur-[90px] sm:h-72 sm:w-72 sm:blur-[100px]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-10 border-b border-white/[0.08] pb-10 sm:pb-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:gap-10">
          {/* Brand */}
          <div>
            <Link to="/" className="group inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-600/20 transition duration-300 group-hover:scale-105 sm:h-12 sm:w-12">
                <Headphones size={22} className="sm:h-6 sm:w-6" />
              </div>

              <span className="text-xl font-black tracking-tight text-white sm:text-2xl">
                Pro
                <span className="bg-gradient-to-l from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                  Desk
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-xs leading-7 text-gray-400 sm:mt-6 sm:text-sm sm:leading-8">
              فضایی برای ارتباط هنرمندان و تهیه‌کنندگان موسیقی؛ بستری برای توسعه
              ایده‌ها و ساختن تجربه‌های جدید در دنیای موسیقی.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1.5 text-[11px] text-indigo-300 sm:mt-6 sm:px-4 sm:py-2 sm:text-xs">
              <Music2 size={14} className="text-indigo-400 sm:h-[15px] sm:w-[15px]" />
              <span>Made for Music Creators</span>
            </div>
          </div>

          {/* Quick Links & Account (2-column on mobile, separate grid items on desktop) */}
          <div className="grid grid-cols-2 gap-6 md:contents">
            {/* Quick Links */}
            <div>
              <h3 className="text-xs font-bold text-white sm:text-sm">
                دسترسی سریع
              </h3>

              <ul className="mt-4 space-y-3 text-xs text-gray-400 sm:mt-6 sm:space-y-4 sm:text-sm">
                <li>
                  <Link
                    to="/"
                    className="transition-colors duration-200 hover:text-indigo-400"
                  >
                    صفحه اصلی
                  </Link>
                </li>

                <li>
                  <Link
                    to="/beats"
                    className="transition-colors duration-200 hover:text-indigo-400"
                  >
                    مارکت‌پلیس بیت‌ها
                  </Link>
                </li>

                <li>
                  <Link
                    to="/producers"
                    className="transition-colors duration-200 hover:text-indigo-400"
                  >
                    پرودوسرها
                  </Link>
                </li>

                <li>
                  <a
                    href="/#how-it-works"
                    className="transition-colors duration-200 hover:text-indigo-400"
                  >
                    نحوه شروع
                  </a>
                </li>
              </ul>
            </div>

            {/* Account */}
            <div>
              <h3 className="text-xs font-bold text-white sm:text-sm">
                حساب کاربری
              </h3>

              <ul className="mt-4 space-y-3 text-xs text-gray-400 sm:mt-6 sm:space-y-4 sm:text-sm">
                <li>
                  <Link
                    to="/login"
                    className="transition-colors duration-200 hover:text-indigo-400"
                  >
                    ورود به حساب
                  </Link>
                </li>

                <li>
                  <Link
                    to="/register"
                    className="transition-colors duration-200 hover:text-indigo-400"
                  >
                    ساخت حساب جدید
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-bold text-white sm:text-sm">
              ارتباط با ما
            </h3>

            <p className="mt-4 text-xs leading-7 text-gray-400 sm:mt-6 sm:text-sm">
              برای ارتباط و ارسال پیشنهادها می‌تونی از طریق ایمیل با ما در تماس
              باشی.
            </p>

            <a
              href="mailto:karanasadi007lil@gmail.com"
              className="group mt-4 flex w-full items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-[#121520] px-3.5 py-3 text-xs text-gray-300 transition duration-300 hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white sm:inline-flex sm:w-auto sm:max-w-full sm:justify-start sm:gap-3 sm:px-4 sm:text-sm"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-indigo-400 sm:h-[17px] sm:w-[17px]" />
                <span className="truncate sm:break-all">
                  karanasadi007lil@gmail.com
                </span>
              </div>

              <MoveUpLeft
                size={15}
                className="shrink-0 text-gray-500 transition group-hover:text-indigo-300 sm:opacity-0 sm:group-hover:opacity-100"
              />
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col-reverse items-center justify-between gap-4 py-6 text-center sm:flex-row sm:gap-5 sm:py-7">
          <p dir="ltr" className="text-[11px] text-gray-500 sm:text-xs">
            © 2026 ProDesk. All rights reserved.
          </p>

          <button
            type="button"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
            className="group inline-flex items-center gap-2 text-xs text-gray-400 transition-colors hover:text-indigo-400 sm:text-sm"
          >
            بازگشت به بالا
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#121520] transition duration-300 group-hover:-translate-y-1 group-hover:border-indigo-500/40 group-hover:bg-indigo-500/10">
              <ArrowUp size={15} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;