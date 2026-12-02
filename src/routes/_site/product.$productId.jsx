import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Clock, Minus, Plus, ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useLang, pickLang } from "@/lib/i18n";
import { formatPrice, formatDate } from "@/lib/format";
import { addToCart } from "@/lib/cart";
import { Image } from "@/components/ui/image";
import ProductCard from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_site/product/$productId")({
  component: ProductPage,
});

function Stars({ rating }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`h-3.5 w-3.5 ${value <= Math.round(rating) ? "fill-primary text-primary" : "text-white/20"}`}
        />
      ))}
    </span>
  );
}

function ProductPage() {
  const { productId } = Route.useParams();
  const { lang, t } = useLang();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);

  const productQuery = useQuery({
    queryKey: ["product", productId],
    queryFn: () => base44.entities.Product.get(productId),
  });
  const product = productQuery.data;

  const reviewsQuery = useQuery({
    queryKey: ["reviews", productId],
    queryFn: async () => {
      const page = await base44.entities.Review.filter(
        { product_id: productId, is_approved: true },
        { sort: "-created_date", limit: 20 },
      );
      return page.items || [];
    },
  });

  const relatedQuery = useQuery({
    queryKey: ["related", product?.section],
    enabled: !!product?.section,
    queryFn: async () => {
      const page = await base44.entities.Product.filter(
        { section: product.section, is_active: true },
        { limit: 8 },
      );
      return (page.items || []).filter((entry) => entry.id !== productId).slice(0, 3);
    },
  });

  const reviews = reviewsQuery.data || [];
  const average = useMemo(
    () => (reviews.length ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length : 0),
    [reviews],
  );

  if (productQuery.isLoading) {
    return <div className="mx-auto h-[60vh] max-w-7xl animate-pulse px-4 py-16" />;
  }

  if (productQuery.isError || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-white">{t("الخدمة غير موجودة", "Service not found")}</h1>
        <p className="mt-3 text-sm text-white/50">{t("ربما تم حذفها أو إيقافها.", "It may have been removed or disabled.")}</p>
        <Link to="/gaming" className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm text-white">
          {t("تصفح الخدمات", "Browse services")}
        </Link>
      </div>
    );
  }

  const name = pickLang(lang, product.name, product.name_en);
  const description = pickLang(lang, product.description, product.description_en);
  const price = Number(product.price || 0);
  const compare = Number(product.compare_price || 0);

  const add = () => {
    addToCart(
      {
        product_id: product.id,
        name: product.name,
        name_en: product.name_en || product.name,
        price,
        currency: product.currency || "EGP",
        image_url: product.image_url || "",
        section: product.section,
      },
      qty,
    );
    toast.success(t("تمت الإضافة إلى السلة", "Added to cart"));
  };

  const buyNow = () => {
    add();
    navigate({ to: "/cart" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#080b0f]">
          {product.image_url ? (
            <Image src={product.image_url} alt={name} className="aspect-[4/3] w-full" fittingType="fill" />
          ) : (
            <div className="grid aspect-[4/3] w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(0,140,255,0.2),transparent_65%)]">
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-primary/70">NOVA STORE</span>
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              {product.section}
            </span>
            {product.is_featured && (
              <span className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] text-white/70">
                {t("مميز", "Featured")}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">{name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <Stars rating={average} />
            <span className="font-mono text-xs text-white/40">
              {reviews.length ? `${average.toFixed(1)} · ${reviews.length} ${t("تقييم", "reviews")}` : t("لا تقييمات بعد", "No reviews yet")}
            </span>
          </div>

          <div className="mt-6 flex items-end gap-3">
            <span className="font-mono text-3xl font-semibold text-white">{formatPrice(price, product.currency)}</span>
            {compare > price && (
              <span className="font-mono text-sm text-white/30 line-through">{formatPrice(compare, product.currency)}</span>
            )}
          </div>

          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-white/60">
            {description || t("خدمة رقمية تُنفّذ بدقة حسب الطلب.", "A digital service delivered precisely to order.")}
          </p>

          {Array.isArray(product.features) && product.features.length > 0 && (
            <ul className="mt-6 space-y-2.5">
              {product.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-white/70">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-white/50">
            {product.delivery_time && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" /> {product.delivery_time}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" /> {t("دفع موثّق ومراجعة يدوية", "Verified, manually reviewed payment")}
            </span>
          </div>

          {product.section === "websites" ? (
            <div className="mt-8">
              <Button asChild className="h-12 rounded-full bg-primary px-7 text-white">
                <Link to="/request-website" search={{ template: product.id }}>
                  {t("اطلب هذا الموقع", "Request this website")}
                </Link>
              </Button>
              <p className="mt-3 text-xs text-white/40">
                {t(
                  "طلب الموقع يمر عبر لوحة طلب الموقع، منفصلة عن طلبات المنتجات.",
                  "Website requests go through the website request panel, separate from product orders.",
                )}
              </p>
            </div>
          ) : (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex h-12 items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2">
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.max(1, value - 1))}
                  className="grid h-8 w-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                  aria-label={t("تقليل", "Decrease")}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-mono text-sm text-white">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.min(50, value + 1))}
                  className="grid h-8 w-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                  aria-label={t("زيادة", "Increase")}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button onClick={add} className="h-12 rounded-full bg-primary px-7 text-white">
                {t("أضف إلى السلة", "Add to cart")}
              </Button>
              <Button onClick={buyNow} variant="outline" className="h-12 rounded-full border-white/20 px-7 text-white hover:bg-white/5">
                {t("اطلب الآن", "Order now")}
              </Button>
            </div>
          )}
        </div>
      </div>

      <section className="mt-16">
        <h2 className="text-xl font-semibold text-white">{t("تقييمات العملاء", "Customer reviews")}</h2>
        {reviews.length === 0 ? (
          <p className="mt-3 text-sm text-white/45">
            {t("أول تقييم سيظهر هنا بعد إتمام أول طلب.", "The first review will appear here after the first completed order.")}
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-white">{review.user_name || t("عميل", "Customer")}</span>
                  <Stars rating={review.rating} />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{review.comment}</p>
                <p className="mt-3 font-mono text-[10px] text-white/30">{formatDate(review.created_date)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {relatedQuery.data && relatedQuery.data.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-semibold text-white">{t("خدمات ذات صلة", "Related services")}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedQuery.data.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}