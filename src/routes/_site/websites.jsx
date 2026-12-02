import { createFileRoute } from "@tanstack/react-router";
import SectionCatalog from "@/components/site/SectionCatalog";
import WebsiteRequestCta from "@/components/site/WebsiteRequestCta";
import WebsiteRatings from "@/components/site/WebsiteRatings";

const IMAGE =
  "https://media.base44.com/images/public/6b10387ae9dc60537743179f/3764be0b4dc43d6b5893971aa7d3103b_generated_5b1fc4af.png";

export const Route = createFileRoute("/_site/websites")({
  head: () => ({
    meta: [
      { title: "تصميم وإنشاء المواقع — NOVA STORE" },
      { name: "description", content: "تصميم مواقع الشركات، المتاجر الإلكترونية، وLanding Pages بتصميم مخصص." },
    ],
  }),
  component: WebsitesPage,
});

function WebsitesPage() {
  return (
    <>
      <SectionCatalog
        section="websites"
        titleAr="إنشاء المواقع الإلكترونية"
        titleEn="Website design"
        subAr="مواقع شركات، متاجر إلكترونية، وPortfolio وLanding Pages — تصميم وبرمجة حسب طلبك."
        subEn="Corporate sites, online stores, portfolios and landing pages, designed and built to order."
        image={IMAGE}
        cta={<WebsiteRequestCta />}
      />
      <WebsiteRatings />
    </>
  );
}