import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/i18n";
import { createWebsiteRequest } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import WizardSteps from "@/components/site/website-request/WizardSteps";
import StepDetails from "@/components/site/website-request/StepDetails";
import StepProject from "@/components/site/website-request/StepProject";
import StepFiles from "@/components/site/website-request/StepFiles";
import StepPayment from "@/components/site/website-request/StepPayment";

const emptyForm = (user) => ({
  customer_name: user?.full_name || "",
  customer_phone: "",
  customer_discord: "",
  site_type: "fashion",
  budget: 10000,
  colors_text: "",
  deadline: "",
  description: "",
  reference_urls: "",
  features: [],
});

export default function RequestWizard({ user, template, signedIn, onCreated }) {
  const { t } = useLang();
  const createFn = useServerFn(createWebsiteRequest);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => emptyForm(user));
  const [logo, setLogo] = useState(null);
  const [images, setImages] = useState([]);
  const [payment, setPayment] = useState("contact");
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const methodsQuery = useQuery({
    queryKey: ["website-payment-methods"],
    queryFn: async () => {
      const page = await base44.entities.PaymentMethod.filter(
        { is_active: true },
        { sort: "sort_order", limit: 20 },
      );
      return page.items || [];
    },
  });

  const paymentOptions = [
    { value: "contact", label: t("سأدفع عند التواصل", "I'll pay after contact") },
    ...(methodsQuery.data || []).map((method) => ({
      value: method.id,
      label: method.name,
      account_details: method.account_details || "",
      instructions: method.instructions || "",
    })),
  ];

  const selectedMethod = paymentOptions.find((entry) => entry.value === payment) || null;

  const steps = [t("بياناتك", "Your details"), t("المشروع", "The project"), t("الملفات", "Files"), t("الدفع", "Payment")];

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const toggleFeature = (value) =>
    setForm((prev) => ({
      ...prev,
      features: prev.features.includes(value)
        ? prev.features.filter((entry) => entry !== value)
        : [...prev.features, value],
    }));

  const next = () => {
    setError("");
    if (step === 1 && form.customer_name.trim().length < 2) {
      setError(t("اكتب اسمك الكامل أولاً", "Enter your full name first"));
      return;
    }
    if (step === 2 && form.description.trim().length < 10) {
      setError(t("اكتب وصفاً أوضح لفكرة الموقع", "Describe your website idea in a bit more detail"));
      return;
    }
    setStep((current) => Math.min(current + 1, 4));
  };

  const upload = async (file) => {
    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
    return file_uri;
  };

  const submit = async () => {
    setError("");
    if (!signedIn) {
      setError(t("سجّل الدخول لإرسال الطلب", "Sign in to send the request"));
      return;
    }
    setSubmitting(true);
    try {
      const logo_uri = logo ? await upload(logo) : "";
      const reference_images = [];
      for (const image of images.slice(0, 5)) {
        reference_images.push(await upload(image));
      }
      const paymentOption = selectedMethod;
      const payment_proof = proof ? await upload(proof) : "";

      const result = await createFn({
        data: {
          site_type: form.site_type,
          budget: Number(form.budget) || 0,
          colors_text: form.colors_text,
          deadline: form.deadline,
          description: form.description,
          reference_urls: form.reference_urls,
          features: form.features,
          pages_count: 1,
          style: "modern",
          palette: [],
          palette_name: "",
          template_id: template?.id || "",
          template_name: template?.name || "",
          customer_name: form.customer_name,
          customer_phone: form.customer_phone,
          customer_discord: form.customer_discord,
          logo_uri,
          reference_images,
          payment_method: payment,
          payment_method_name: paymentOption?.label || "",
          transfer_reference: reference,
          payment_proof,
        },
      });

      setForm(emptyForm(user));
      setLogo(null);
      setImages([]);
      setPayment("contact");
      setReference("");
      setProof(null);
      setStep(1);
      toast.success(t("تم إرسال طلب الموقع", "Website request sent"));
      onCreated?.(result);
    } catch (err) {
      setError(err?.message || t("تعذر إرسال الطلب، حاول مرة أخرى", "Could not send the request"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <WizardSteps steps={steps} step={step} />

      <div className="mt-8 min-h-[280px]">
        {step === 1 && <StepDetails form={form} update={update} user={user} />}
        {step === 2 && <StepProject form={form} update={update} toggleFeature={toggleFeature} />}
        {step === 3 && (
          <StepFiles
            logo={logo}
            onLogo={setLogo}
            images={images}
            onImages={(picked) => setImages((prev) => [...prev, ...picked].slice(0, 5))}
            onRemoveImage={(index) => setImages((prev) => prev.filter((_, i) => i !== index))}
          />
        )}
        {step === 4 && (
          <StepPayment
            options={paymentOptions}
            value={payment}
            onChange={setPayment}
            method={selectedMethod}
            reference={reference}
            onReference={(event) => setReference(event.target.value)}
            proof={proof}
            onProof={(event) => setProof(event.target.files?.[0] || null)}
          />
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => setStep((current) => Math.max(current - 1, 1))}
          disabled={step === 1 || submitting}
          className="h-11 rounded-xl border-white/15 px-5 text-xs text-white/70"
        >
          {t("السابق", "Previous")}
        </Button>

        {step < 4 ? (
          <Button type="button" onClick={next} className="h-11 rounded-xl bg-primary px-6 text-sm text-white">
            {t("التالي", "Next")}
          </Button>
        ) : (
          <Button
            type="button"
            onClick={submit}
            disabled={submitting || !signedIn}
            className="h-11 rounded-xl bg-primary px-6 text-sm text-white"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Send className="h-4 w-4" /> {t("إرسال الطلب", "Send request")}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}