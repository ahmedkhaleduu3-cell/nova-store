import { createFileRoute } from "@tanstack/react-router";
import SectionCatalog from "@/components/site/SectionCatalog";

const IMAGE =
  "https://media.base44.com/images/public/6b10387ae9dc60537743179f/60060586aa589fb1f8cee50913134aea_generated_f56ad73d.png";

export const Route = createFileRoute("/_site/gaming")({
  head: () => ({
    meta: [
      { title: "شحن الألعاب — NOVA STORE" },
      { name: "description", content: "شحن الألعاب والتعبئات داخل اللعبة بأسعار تنافسية وتسليم سريع من NOVA STORE." },
    ],
  }),
  component: GamingPage,
});

function GamingPage() {
  return (
    <SectionCatalog
      section="gaming"
      titleAr="شحن الألعاب"
      titleEn="Game top-ups"
      subAr="تعبئات وشحنات فورية لكل ما تحتاجه داخل ألعابك، تُضاف وتُدار بالكامل من لوحة التحكم."
      subEn="Instant top-ups for everything you need in your games, all managed from the dashboard."
      image={IMAGE}
    />
  );
}