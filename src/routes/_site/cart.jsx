import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/AuthContext";
import { formatPrice } from "@/lib/format";
import { Image } from "@/components/ui/image";
import EmptyState from "@/components/site/EmptyState";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_site/cart")({
  head: () => ({ meta: [{ title: "سلة المشتريات — NOVA STORE" }] }),
  component: CartPage,
});

function CartPage() {
  const { t, lang } = useLang();
  const { items, subtotal, currency, updateQty, removeItem } = useCart();
  const { isAuthenticated, navigateToLogin } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-white sm:text-4xl">{t("سلة المشتريات", "Your cart")}</h1>
      <p className="mt-2 text-sm text-white/50">
        {t("راجع خدماتك قبل إتمام الطلب.", "Review your services before checkout.")}
      </p>

      {items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            titleAr="سلتك فارغة"
            titleEn="Your cart is empty"
            bodyAr="أضف خدمة من أحد الأقسام لتبدأ طلبك."
            bodyEn="Add a service from one of the sections to start your order."
            action={
              <Link to="/gaming" className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm text-white">
                <ShoppingBag className="h-4 w-4" />
                {t("تصفح الخدمات", "Browse services")}
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.product_id}
                className="flex gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#080b0f]">
                  {item.image_url ? (
                    <Image src={item.image_url} alt={item.name} className="h-full w-full" fittingType="fill" />
                  ) : (
                    <div className="grid h-full w-full place-items-center font-mono text-[9px] text-primary/60">NOVA</div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link
                        to="/product/$productId"
                        params={{ productId: item.product_id }}
                        className="text-sm font-medium text-white hover:text-primary"
                      >
                        {lang === "en" ? item.name_en || item.name : item.name}
                      </Link>
                      <p className="mt-1 font-mono text-xs text-white/40">{formatPrice(item.price, item.currency)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.product_id)}
                      className="grid h-8 w-8 place-items-center rounded-full text-white/40 hover:bg-red-500/10 hover:text-red-400"
                      aria-label={t("حذف", "Remove")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 rounded-full border border-white/10 px-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.product_id, item.qty - 1)}
                        className="grid h-7 w-7 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                        aria-label={t("تقليل", "Decrease")}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs text-white">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.product_id, item.qty + 1)}
                        className="grid h-7 w-7 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                        aria-label={t("زيادة", "Increase")}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="font-mono text-sm text-white">{formatPrice(item.price * item.qty, item.currency)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/50">
              {t("ملخص الطلب", "Order summary")}
            </h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between text-white/60">
                <span>{t("المجموع الفرعي", "Subtotal")}</span>
                <span className="font-mono text-white">{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="flex items-center justify-between text-white/60">
                <span>{t("الخصم", "Discount")}</span>
                <span className="font-mono text-white/40">{t("يُطبق عند الدفع", "Applied at checkout")}</span>
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex items-center justify-between text-base">
                <span className="text-white">{t("الإجمالي", "Total")}</span>
                <span className="font-mono font-semibold text-white">{formatPrice(subtotal, currency)}</span>
              </div>
            </div>

            {isAuthenticated ? (
              <Button asChild className="mt-6 h-12 w-full rounded-xl bg-primary text-white">
                <Link to="/checkout">{t("إتمام الطلب", "Checkout")}</Link>
              </Button>
            ) : (
              <Button onClick={() => navigateToLogin()} className="mt-6 h-12 w-full rounded-xl bg-primary text-white">
                {t("سجّل الدخول لإتمام الطلب", "Sign in to checkout")}
              </Button>
            )}
            <Link to="/gaming" className="mt-3 block text-center text-xs text-white/45 hover:text-white">
              {t("متابعة التسوق", "Continue shopping")}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}