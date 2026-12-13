import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Trash2,
  Music2,
  ArrowLeft,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import {
  getCartItems,
  removeCartItem,
  type Cart,
} from "../../services/cart.service";

import { createOrder } from "../../services/order.service";
import { getErrorMessage } from "../../utils/error";

const formatPrice = (price: number) => price.toLocaleString("fa-IR");

const CartPage = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [error, setError] = useState("");

  const fetchCart = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getCartItems();
      setCart(data);
    } catch (error: unknown) {
      setError(getErrorMessage(error, "دریافت سبد خرید با خطا مواجه شد."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleRemoveItem = async (itemId: string) => {
    try {
      setRemovingId(itemId);
      setError("");

      await removeCartItem(itemId);
      await fetchCart();
    } catch (error: unknown) {
      setError(getErrorMessage(error, "حذف بیت از سبد خرید انجام نشد."));
    } finally {
      setRemovingId(null);
    }
  };

  const handleCheckout = async () => {
    try {
      setIsCreatingOrder(true);
      setError("");

      const result = await createOrder();

      navigate(`/artist/payment?paymentId=${result.payment.id}`);
    } catch (error: unknown) {
      setError(getErrorMessage(error, "ایجاد سفارش با خطا مواجه شد."));
    } finally {
      setIsCreatingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center gap-4 text-white">
        <RefreshCw size={30} className="animate-spin text-indigo-400" />
        <p className="text-sm text-gray-400">در حال دریافت سبد خرید...</p>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div
        dir="rtl"
        className="flex min-h-96 flex-col items-center justify-center gap-5 text-center text-white"
      >
        <ShoppingCart size={45} className="text-gray-600" />

        <p className="text-sm text-red-400">{error}</p>

        <button
          onClick={fetchCart}
          className="rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  const items = cart?.items ?? [];

  return (
    <div dir="rtl" className="space-y-8 text-white">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <ShoppingCart size={22} />
            </div>

            <h1 className="bg-gradient-to-l from-white via-gray-100 to-gray-400 bg-clip-text text-2xl font-extrabold text-transparent">
              سبد خرید
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            بیت‌های انتخاب‌شده و لایسنس‌های آن‌ها
          </p>
        </div>

        <Link
          to="/artist/beats"
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
        >
          ادامه جست‌وجوی بیت‌ها
          <ArrowLeft size={17} />
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Empty Cart */}
      {items.length === 0 ? (
        <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] px-6 text-center shadow-xl shadow-black/20">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10">
            <ShoppingBag size={36} className="text-indigo-400" />
          </div>

          <h2 className="mt-6 text-lg font-bold text-white">
            سبد خرید شما خالی است
          </h2>

          <p className="mt-2 max-w-md text-sm leading-7 text-gray-400">
            هنوز بیتی به سبد خرید خود اضافه نکرده‌اید. از میان بیت‌های موجود،
            گزینه موردنظر خود را انتخاب کنید.
          </p>

          <Link
            to="/artist/beats"
            className="mt-6 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500"
          >
            مشاهده بیت‌ها
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px]">
          {/* Cart Items */}
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.cart_item_id}
                className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-5 shadow-xl shadow-black/20 sm:flex-row"
              >
                {/* Cover */}
                <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0b0d14] sm:w-28">
                  {item.cover_image_url ? (
                    <img
                      src={item.cover_image_url}
                      alt={item.beat_title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Music2 size={35} className="text-gray-700" />
                    </div>
                  )}
                </div>

                {/* Information */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                  <div>
                    <h3 className="truncate text-lg font-bold text-white">
                      {item.beat_title}
                    </h3>

                    <p className="mt-1.5 text-xs text-gray-400">
                      تهیه‌کننده: {item.producer_name}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-1 text-xs text-gray-300">
                        {item.genre_name}
                      </span>

                      <span className="rounded-lg border border-white/10 bg-[#0b0d14] px-3 py-1 text-xs text-gray-300">
                        {item.bpm} BPM
                      </span>

                      <span className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                        {item.license_name}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                    <p className="text-base font-extrabold text-indigo-300">
                      {formatPrice(Number(item.price))}
                      <span className="mr-1.5 text-xs font-normal text-gray-500">
                        تومان
                      </span>
                    </p>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.cart_item_id)}
                      disabled={
                        removingId === item.cart_item_id || isCreatingOrder
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 transition hover:text-red-300 disabled:opacity-50"
                    >
                      {removingId === item.cart_item_id ? (
                        <RefreshCw size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                      حذف از سبد
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#131622] to-[#0f111a] p-6 shadow-xl shadow-black/20 xl:sticky xl:top-6">
            <h2 className="border-b border-white/[0.08] pb-4 text-base font-bold text-white">
              خلاصه سفارش
            </h2>

            <div className="mt-5 space-y-3.5 border-b border-white/[0.08] pb-5 text-sm">
              <div className="flex items-center justify-between text-gray-400">
                <span>تعداد بیت‌ها</span>
                <span className="font-medium text-white">
                  {items.length.toLocaleString("fa-IR")} عدد
                </span>
              </div>

              <div className="flex items-center justify-between text-gray-400">
                <span>جمع کل</span>
                <span className="font-bold text-white">
                  {formatPrice(Number(cart?.totalAmount ?? 0))} تومان
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-sm font-bold text-white">
                مبلغ قابل پرداخت
              </span>

              <span className="text-xl font-extrabold text-indigo-300">
                {formatPrice(Number(cart?.totalAmount ?? 0))}
                <span className="mr-1 text-xs font-normal text-gray-400">
                  تومان
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={isCreatingOrder || items.length === 0}
              className="mt-6 w-full rounded-xl bg-gradient-to-l from-indigo-600 to-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCreatingOrder ? "در حال ایجاد سفارش..." : "ادامه و پرداخت"}
            </button>

            <p className="mt-3 text-center text-xs leading-6 text-gray-500">
              با ادامه، سفارش شما ثبت اولیه می‌شود و وارد مرحله پرداخت آزمایشی
              خواهید شد.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CartPage;