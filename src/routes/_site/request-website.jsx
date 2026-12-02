import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, LogIn, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useLang } from "@/lib/i18n";
import { formatDate, formatPrice } from "@/lib/format";
import { siteTypeLabel } from "@/lib/websiteRequest";
import WebsiteRequestForm from "@/components/site/WebsiteRequestForm";
import WebsiteRatingForm from "@/components/site/WebsiteRating";
import StatusBadge from "@/components/site/StatusBadge";

export const Route = createFileRoute("/_site/request-website")({
  ssr: false,
  validateSearch: (search) => ({
    template: typeof search.template === "string" ? search.template : undefined,
  }),
  head: () => ({
    meta: [
      { title: "اطلب موقعك — NOVA STORE" },
      {
        name: "description",
        content: "لوحة طلب موقع إلكتروني مستقلة: اختر النوع والمميزات والميزانية واستلم عرض سعر.",
      },
    ],
  }),
  component: RequestWebsitePage,
});

function RequestWebsitePage() {
  const { template: templateId } = Route.useSearch();
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const { t, lang } = useLang();
  const queryClient = useQueryClient();
  const [created, setCreated] = useState(null);

  const templateQuery = useQuery({
    queryKey: ["request-template", templateId],
    enabled: !!templateId,
    queryFn: () => base44.entities.Product.get(templateId),
  });

  const myRequestsQuery = useQuery({
    queryKey: ["my-website-requests", user?.id],
    enabled: !!isAuthenticated,
    queryFn: async () => {
      const page = await base44.entities.WebsiteRequest.filter({}, { sort: "-created_date", limit: 20 });
      return page.items || [];
    },
  });

  const handleCreated = (result) => {
    setCreated(result);
    queryClient.invalidateQueries({ queryKey: ["my-website-requests"] });
  };

  const requests = myRequestsQuery.data || [];

  return (
    <div>
      <section className="border-b border-white/[0.06] bg-[radial-gradient(circle_at_80%_-20%,rgba(0,140,255,0.22),transparent_60%)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-primary">
            {t("لوحة طلب الموقع", "Website request panel")}
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold text-white sm:text-4xl">
            {t("اطلب موقعك — منفصل عن طلبات المنتجات", "Request your website — separate from product orders")}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
            {t(
              "حدد نوع الموقع والمميزات والميزانية، ونراجع الطلب ونرسل لك عرض سعر. كل طلب موقع له لوحته ورقمه الخاص.",
              "Pick the type, features and budget. We review the request and send you a quote. Every website request has its own panel and number.",
            )}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-white">{t("بيانات الموقع المطلوب", "Website details")}</h2>

            {created && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-medium">
                    {t("تم استلام طلب الموقع", "Website request received")}{" "}
                    <span className="font-mono">{created.request_number}</span>
                  </p>
                  <p className="mt-1 text-xs text-emerald-200/70">
                    {t("سنراجعه ونرسل لك عرض السعر على حسابك.", "We will review it and send the quote to your account.")}
                  </p>
                </div>
              </div>
            )}

            {!isLoadingAuth && !isAuthenticated && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/60">
                <span>{t("تحتاج تسجيل الدخول لإرسال طلب الموقع ومتابعته.", "Sign in to send and follow your website request.")}</span>
                <button
                  type="button"
                  onClick={() => navigateToLogin()}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-xs text-white"
                >
                  <LogIn className="h-3.5 w-3.5" /> {t("تسجيل الدخول", "Sign in")}
                </button>
              </div>
            )}

            <div className="mt-6">
              <WebsiteRequestForm
                user={user}
                template={templateQuery.data || null}
                signedIn={isAuthenticated}
                onCreated={handleCreated}
              />
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6">
              <h2 className="text-sm font-semibold text-white">{t("كيف يسير الطلب؟", "How it works")}</h2>
              <ol className="mt-4 space-y-3 text-xs leading-relaxed text-white/55">
                {[
                  t("ترسل تفاصيل الموقع المطلوب", "You send the website details"),
                  t("نراجع الطلب ونحدد السعر والمدة", "We review it and set the price and timeline"),
                  t("تبدأ التنفيذ بعد الموافقة", "Work starts after your approval"),
                  t("تتابع الحالة من حسابك حتى التسليم", "You follow the status until delivery"),
                ].map((step, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/10 font-mono text-[10px] text-primary">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-3xl border border-primary/20 bg-primary/[0.06] p-6">
              <Sparkles className="h-5 w-5 text-primary" />
              <p className="mt-3 text-sm text-white/70">
                {t("تحب تشوف نماذج جاهزة بأسعارها أول؟", "Want to browse ready templates with prices first?")}
              </p>
              <Link
                to="/websites"
                className="mt-4 inline-flex h-10 items-center rounded-full border border-white/15 px-4 text-xs text-white hover:bg-white/5"
              >
                {t("تصفح المواقع الجاهزة", "Browse ready websites")}
              </Link>
            </div>
          </aside>
        </div>

        {isAuthenticated && (
          <section className="mt-12">
            <h2 className="text-lg font-semibold text-white">{t("طلبات المواقع الخاصة بي", "My website requests")}</h2>
            {myRequestsQuery.isLoading ? (
              <div className="mt-4 h-24 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
            ) : requests.length === 0 ? (
              <p className="mt-3 text-sm text-white/40">{t("لا توجد طلبات مواقع بعد.", "No website requests yet.")}</p>
            ) : (
              <div className="mt-4 space-y-3">
                {requests.map((request) => (
                  <div key={request.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs text-white">{request.request_number}</p>
                        <p className="mt-1 text-xs text-white/50">
                          {siteTypeLabel(request.site_type, lang)}
                          {request.template_name ? ` · ${request.template_name}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        {Number(request.quote_price) > 0 && (
                          <span className="font-mono text-xs text-primary">{formatPrice(request.quote_price, request.currency)}</span>
                        )}
                        <span className="text-[11px] text-white/35">{formatDate(request.created_date)}</span>
                        <StatusBadge status={request.status} />
                      </div>
                    </div>
                    {request.status === "completed" && (
                      <div className="mt-4 border-t border-white/[0.06] pt-4">
                        <WebsiteRatingForm
                          request={request}
                          onRated={() => queryClient.invalidateQueries({ queryKey: ["my-website-requests"] })}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}