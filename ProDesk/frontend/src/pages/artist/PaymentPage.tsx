import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  CreditCard,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";

import { completePayment, failPayment } from "../../services/payment.service";
import { getErrorMessage } from "../../utils/error";

const PaymentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const paymentId = searchParams.get("paymentId");

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<"success" | "failed" | null>(null);

  const handlePayment = async (isSuccessful: boolean) => {
    if (!paymentId || isProcessing) return;

    try {
      setIsProcessing(true);
      setError("");

      if (isSuccessful) {
        await completePayment(paymentId);
        setResult("success");
      } else {
        await failPayment(paymentId);
        setResult("failed");
      }
    } catch (error: unknown) {
      setError(getErrorMessage(error, "پردازش پرداخت با خطا مواجه شد."));
    } finally {
      setIsProcessing(false);
    }
  };

  if (!paymentId) {
    return (
      <div
        dir="rtl"
        className="flex min-h-96 flex-col items-center justify-center gap-5 text-white"
      >
        <XCircle size={45} className="text-red-400" />

        <h2 className="text-xl font-bold">اطلاعات پرداخت معتبر نیست</h2>

        <button
          onClick={() => navigate("/artist/cart")}
          className="rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white"
        >
          بازگشت به سبد خرید
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="mx-auto max-w-xl space-y-6 text-white">
      <button
        onClick={() => navigate("/artist/cart")}
        className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-indigo-400"
      >
        <ArrowRight size={17} />
        بازگشت به سبد خرید
      </button>

      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-8 shadow-2xl shadow-black/25">
        <div className="flex flex-col items-center text-center">
          {result === "success" ? (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={44} />
            </div>
          ) : result === "failed" ? (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/10 text-red-400">
              <XCircle size={44} />
            </div>
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400">
              <CreditCard size={44} />
            </div>
          )}

          <h1 className="mt-5 text-2xl font-extrabold text-white">
            {result === "success"
              ? "پرداخت با موفقیت انجام شد"
              : result === "failed"
                ? "پرداخت ناموفق بود"
                : "پرداخت آزمایشی"}
          </h1>

          <p className="mt-3 text-sm leading-7 text-gray-400">
            {result === "success"
              ? "سفارش شما نهایی شد و بیت‌های خریداری‌شده به بخش خریدهای شما اضافه شدند."
              : result === "failed"
                ? "پرداخت انجام نشد. سفارش لغو شد و آیتم‌های سبد خرید شما حفظ شدند."
                : "این صفحه صرفاً برای آزمایش فرایند پرداخت ProDesk طراحی شده است و هیچ تراکنش بانکی واقعی انجام نمی‌شود."}
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {!result ? (
          <div className="mt-8 space-y-3">
            <button
              onClick={() => handlePayment(true)}
              disabled={isProcessing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50"
            >
              {isProcessing ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <CheckCircle2 size={18} />
              )}
              پرداخت موفق (آزمایشی)
            </button>

            <button
              onClick={() => handlePayment(false)}
              disabled={isProcessing}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
            >
              <XCircle size={18} />
              پرداخت ناموفق (آزمایشی)
            </button>
          </div>
        ) : (
          <button
            onClick={() =>
              navigate(
                result === "success" ? "/artist/purchases" : "/artist/cart",
              )
            }
            className="mt-8 w-full rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
          >
            {result === "success" ? "مشاهده خریدهای من" : "بازگشت به سبد خرید"}
          </button>
        )}

        <p className="mt-5 text-center text-xs text-gray-500">
          شناسه پرداخت: {paymentId}
        </p>
      </div>
    </div>
  );
};

export default PaymentPage;