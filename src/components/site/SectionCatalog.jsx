import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/i18n";
import { Image } from "@/components/ui/image";
import ProductCard from "@/components/site/ProductCard";
import EmptyState from "@/components/site/EmptyState";

export default function SectionCatalog({ section, titleAr, titleEn, subAr, subEn, image, cta }) {
  const { t, lang } = useLang();
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const categoriesQuery = useQuery({
    queryKey: ["categories", section],
    queryFn: async () => {
      const page = await base44.entities.Category.filter(
        { section, is_active: true },
        { sort: "sort_order", limit: 50 },
      );
      return page.items || [];
    },
  });

  const productsQuery = useQuery({
    queryKey: ["products", section],
    queryFn: async () => {
      const page = await base44.entities.Product.filter(
        { section, is_active: true },
        { sort: "sort_order", limit: 100 },
      );
      return page.items || [];
    },
  });

  const categories = categoriesQuery.data || [];
  const products = productsQuery.data || [];

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchCategory = activeCategory === "all" || product.category_id === activeCategory;
      const matchTerm =
        !term ||
        String(product.name || "").toLowerCase().includes(term) ||
        String(product.name_en || "").toLowerCase().includes(term);
      return matchCategory && matchTerm;
    });
  }, [products, activeCategory, search]);

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-white/[0.06]">
        <Image src={image} alt="" className="absolute inset-0 -z-20 h-full w-full" fittingType="fill" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#050505_4%,rgba(5,5,5,0.78)_55%,rgba(5,5,5,0.45))]" aria-hidden="true" />
        <div className="mx-auto flex min-h-[320px] max-w-7xl flex-col justify-end px-4 pb-12 pt-24 sm:px-6 lg:px-8">
          <p className="fade-up font-mono text-[11px] uppercase tracking-[0.32em] text-primary">NOVA STORE</p>
          <h1 className="fade-up fade-up-1 mt-3 max-w-2xl text-4xl font-semibold text-white sm:text-5xl">
            {t(titleAr, titleEn)}
          </h1>
          <p className="fade-up fade-up-2 mt-4 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
            {t(subAr, subEn)}
          </p>
        </div>
      </section>

      {cta}

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`rounded-full border px-4 py-2 text-xs transition-colors ${
                activeCategory === "all"
                  ? "border-primary bg-primary/15 text-white"
                  : "border-white/10 text-white/55 hover:border-white/25 hover:text-white"
              }`}
            >
              {t("الكل", "All")}
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category.id)}
                className={`rounded-full border px-4 py-2 text-xs transition-colors ${
                  activeCategory === category.id
                    ? "border-primary bg-primary/15 text-white"
                    : "border-white/10 text-white/55 hover:border-white/25 hover:text-white"
                }`}
              >
                {lang === "en" ? category.name_en || category.name : category.name}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("ابحث عن خدمة...", "Search services...")}
              className="h-11 w-full rounded-full border border-white/10 bg-white/[0.03] ps-10 pe-4 text-sm text-white placeholder:text-white/35 focus:border-primary/50 focus:outline-none"
            />
          </div>
        </div>

        {productsQuery.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <div key={index} className="h-80 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            titleAr="لا توجد خدمات في هذا القسم بعد"
            titleEn="No services in this section yet"
            bodyAr="نضيف خدمات جديدة باستمرار. عد قريباً أو تواصل معنا لتطلب خدمة مخصصة."
            bodyEn="New services are added regularly. Check back soon or contact us for a custom request."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}