import { createFileRoute } from "@tanstack/react-router";
import SectionCatalog from "@/components/site/SectionCatalog";

const IMAGE =
  "https://media.base44.com/images/public/6b10387ae9dc60537743179f/d42a05ce5b40d2063a27e717ff714f5e_generated_d39f4c65.png";

export const Route = createFileRoute("/_site/discord")({
  head: () => ({
    meta: [
      { title: "خدمات Discord — NOVA STORE" },
      { name: "description", content: "Nitro، Server Boosts، Decorations، وخدمات سيرفرات Discord كاملة." },
    ],
  }),
  component: DiscordPage,
});

function DiscordPage() {
  return (
    <SectionCatalog
      section="discord"
      titleAr="خدمات Discord"
      titleEn="Discord services"
      subAr="Nitro وBoosts وDecorations وخدمات السيرفرات، بكل ما تضيفه الإدارة من خدمات وأسعار."
      subEn="Nitro, Boosts, Decorations and server services, exactly as the admin adds them."
      image={IMAGE}
    />
  );
}