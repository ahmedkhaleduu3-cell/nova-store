import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useLang } from "@/lib/i18n";
import { formatDate, formatPrice } from "@/lib/format";
import { siteTypeLabel } from "@/lib/websiteRequest";
import { cancelWebsiteRequest } from "@/lib/server-fns";
import RequestWizard from "@/components/site/website-request/RequestWizard";
import WebsiteRatingForm from "@/components/site/WebsiteRating";
import StatusBadge from "@/components/site/StatusBadge";
import ConfirmDelete from "@/components/site/ConfirmDelete";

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
  const cancelRequestFn = useServerFn(cancelWebsiteRequest);
  const [created, setCreated] = useState(null);

  const removeRequest = async (requestId) => {
    try {
      await cancelRequestFn({ data: { request_id: requestId } });
      await queryClient.invalidateQueries({ queryKey: ["my-website-requests"] });
      toast.success(t("تم حذف الطلب", "Request deleted"));
    } catch (error) {
      toast.error(error?.message || t("تعذر حذف الطلب", "Could not delete the request"));
    }
  };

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
        <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-primary">
            {t("لوحة طلب الموقع", "Website request panel")}
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            {t("اطلب موقعك الآن", "Request your website now")}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60 sm:text-base">
            {t(
              "أكمل الخطوات الأربع وسنراجع طلبك ونعود إليك بعرض واضح.",
              "Complete the four steps and we will review it and come back with a clear offer.",
            )}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-primary/15 bg-white/[0.02] p-6 shadow-[0_40px_120px_-70px_rgba(0,140,255,0.9)] sm:p-8">
          {created && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-200">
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
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/60">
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

          <RequestWizard
            user={user}
            template={templateQuery.data || null}
            signedIn={isAuthenticated}
            onCreated={handleCreated}
          />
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
                      <div className="flex flex-wrap items-center gap-3">
                        {Number(request.quote_price) > 0 && (
                          <span className="font-mono text-xs text-primary">{formatPrice(request.quote_price, request.currency)}</span>
                        )}
                        <span className="text-[11px] text-white/35">{formatDate(request.created_date)}</span>
                        <StatusBadge status={request.status} />
                        <ConfirmDelete
                          label={t("إلغاء وحذف الطلب", "Cancel & delete")}
                          title={t("حذف طلب الموقع نهائياً؟", "Delete this website request?")}
                          description={t(
                            "هيتشال الطلب من حسابك ومن الموقع نهائياً ولا يمكن استرجاعه.",
                            "This request will be permanently removed from your account and the site.",
                          )}
                          onConfirm={() => removeRequest(request.id)}
                        />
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