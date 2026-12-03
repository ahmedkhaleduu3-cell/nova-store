import { useLang } from "@/lib/i18n";
import { useSiteContent } from "@/lib/useSiteContent";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Reveal from "@/components/site/Reveal";

const FAQS = [
  {
    ar: { q: "كيف أطلب خدمة من NOVA STORE؟", a: "اختر الخدمة من أحد الأقسام الثلاثة، أضفها للسلة، ثم أكمل بيانات الطلب واختر طريقة الدفع. بعد رفع إثبات الدفع نراجع الطلب ونبدأ التنفيذ." },
    en: { q: "How do I order from NOVA STORE?", a: "Pick a service from one of the three sections, add it to your cart, complete the order details and choose a payment method. Once you upload the payment proof we review and start." },
  },
  {
    ar: { q: "ما طرق الدفع المتاحة؟", a: "Vodafone Cash وInstaPay وUSDT. تُدار طرق الدفع من لوحة التحكم ويمكن إضافة غيرها في أي وقت." },
    en: { q: "Which payment methods do you accept?", a: "Vodafone Cash, InstaPay and USDT. Payment methods are managed from the dashboard and more can be added at any time." },
  },
  {
    ar: { q: "كم يستغرق تنفيذ الطلب؟", a: "المدة تظهر في صفحة كل خدمة. الطلبات الرقمية الفورية تُنجز عادة خلال دقائق من تأكيد الدفع، ومشاريع المواقع تُحدد مدتها حسب النطاق." },
    en: { q: "How long does an order take?", a: "The delivery time is shown on each service page. Instant digital orders are usually completed within minutes of confirmation, while website projects depend on scope." },
  },
  {
    ar: { q: "هل يمكنني متابعة طلبي؟", a: "نعم، من صفحة «طلباتي» في حسابك ترى حالة كل طلب: جديد، قيد المراجعة، مقبول، قيد التنفيذ، مكتمل أو مرفوض، مع إشعار عند كل تغيير." },
    en: { q: "Can I track my order?", a: "Yes. In your account's orders page you see each order's status: new, reviewing, accepted, in progress, completed or rejected, with a notification on every change." },
  },
];

export default function FaqSection() {
  const { lang, t } = useLang();
  const { data } = useSiteContent();
  const custom = (data?.faqs || []).filter((row) => row && (row.q_ar || row.q_en));
  const items = custom.length
    ? custom.map((row) => ({
        ar: { q: row.q_ar, a: row.a_ar },
        en: { q: row.q_en || row.q_ar, a: row.a_en || row.a_ar },
      }))
    : FAQS;

  return (
    <section className="mx-auto max-w-4xl px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <Reveal className="mb-10 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
          {t("الأسئلة الشائعة", "FAQ")}
        </p>
        <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
          {t("كل ما تحتاج معرفته قبل الطلب", "Everything you need before ordering")}
        </h2>
      </Reveal>

      <Reveal delay={0.1}>
        <Accordion type="single" collapsible className="w-full">
          {items.map((item, index) => {
            const copy = item[lang] || item.ar;
            return (
              <AccordionItem key={copy.q} value={`faq-${index}`} className="border-white/10">
                <AccordionTrigger className="text-start text-base text-white/85 hover:text-white hover:no-underline">
                  {copy.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-white/55">{copy.a}</AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </Reveal>
    </section>
  );
}