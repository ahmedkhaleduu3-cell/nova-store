import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/i18n";
import ProductCard from "@/components/site/ProductCard";
import EmptyState from "@/components/site/EmptyState";
import Reveal from "@/components/site/Reveal";

export default function LatestProducts() {
  const { t } = useLang();
  const productsQuery = useQuery({
    queryKey: ["home-products"],
    queryFn: async () => {
      const page = await base44.entities.Product.filter(
        { is_active: true },
        { sort: "-created_date", limit: 6 },
      );
      return page.items || [];
    },
  });

  const products = productsQuery.data || [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
            {t("أحدث الإضافات", "Latest additions")}
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
            {t("أحدث الخدمات في المتجر", "The newest services in store")}
          </h2>
        </div>
        <Link to="/gaming" className="inline-flex items-center gap-1.5 text-xs text-white/50 transition-colors hover:text-primary">
          {t("تصفح كل الخدمات", "Browse all services")}
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
        </Link>
      </Reveal>

      {productsQuery.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-80 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          titleAr="المتجر جاهز لخدماتك"
          titleEn="The store is ready for your services"
          bodyAr="تُضاف الخدمات من لوحة التحكم وتظهر هنا تلقائياً. تابعنا على Discord لتكون أول من يعرف."
          bodyEn="Services are added from the dashboard and appear here automatically. Follow us on Discord to hear first."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <Reveal key={product.id} delay={index * 0.06} className="h-full">
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}