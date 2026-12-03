import { Link } from "@tanstack/react-router";
import { Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { useLang, pickLang } from "@/lib/i18n";
import { formatPrice } from "@/lib/format";
import { addToCart } from "@/lib/cart";

export default function ProductCard({ product }) {
  const { lang, t } = useLang();
  const name = pickLang(lang, product.name, product.name_en);
  const description = pickLang(lang, product.description, product.description_en);
  const price = Number(product.price || 0);
  const compare = Number(product.compare_price || 0);
  const discount = compare > price ? Math.round(((compare - price) / compare) * 100) : 0;
  // Website products are ordered through the website request panel, never the cart.
  const isWebsiteRequest = product.section === "websites";

  const handleAdd = () => {
    addToCart({
      product_id: product.id,
      name: product.name,
      name_en: product.name_en || product.name,
      price,
      currency: product.currency || "EGP",
      image_url: product.image_url || "",
      section: product.section,
    });
    toast.success(t("تمت الإضافة إلى السلة", "Added to cart"));
  };

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] hover-lift hover:border-primary/30">
      <Link to="/product/$productId" params={{ productId: product.id }} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#080b0f]">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={name}
              className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]"
              fittingType="fill"
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(0,140,255,0.18),transparent_65%)]">
              <Sparkles className="h-8 w-8 text-primary/60" />
            </div>
          )}
          {discount > 0 && (
            <span className="absolute top-3 start-3 rounded-full bg-primary px-2.5 py-1 font-mono text-[10px] font-bold text-white">
              -{discount}%
            </span>
          )}
          {product.is_featured && (
            <span className="absolute top-3 end-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] text-white/80 backdrop-blur">
              {t("مميز", "Featured")}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to="/product/$productId" params={{ productId: product.id }}>
          <h3 className="line-clamp-1 text-base font-semibold text-white transition-colors group-hover:text-primary">
            {name}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-white/50">
          {description || t("خدمة رقمية تُنفّذ بدقة.", "A digital service delivered with precision.")}
        </p>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <div className="font-mono text-lg font-medium text-white">{formatPrice(price, product.currency)}</div>
            {compare > price && (
              <div className="font-mono text-[11px] text-white/30 line-through">
                {formatPrice(compare, product.currency)}
              </div>
            )}
          </div>
          {isWebsiteRequest ? (
            <Link
              to="/request-website"
              search={{ template: product.id }}
              className="rounded-full border border-primary/40 bg-primary/10 px-3.5 py-2 text-[11px] font-medium text-white transition-colors hover:bg-primary"
            >
              {t("اطلب الموقع", "Request site")}
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              aria-label={t("أضف إلى السلة", "Add to cart")}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition-all hover:border-primary hover:bg-primary hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}