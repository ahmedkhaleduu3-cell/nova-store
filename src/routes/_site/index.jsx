import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/site/Hero";
import SectionShowcase from "@/components/site/SectionShowcase";
import LatestProducts from "@/components/site/LatestProducts";
import Testimonials from "@/components/site/Testimonials";
import Features from "@/components/site/Features";
import FaqSection from "@/components/site/FaqSection";
import CtaBand from "@/components/site/CtaBand";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "NOVA STORE — شحن الألعاب وخدمات Discord وتصميم المواقع" },
      {
        name: "description",
        content:
          "NOVA STORE متجر رقمي عالمي لشحن الألعاب، خدمات Discord، وإنشاء المواقع الإلكترونية. طلبات موثّقة، دفع مرن، ومتابعة كاملة.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <SectionShowcase />
      <LatestProducts />
      <Features />
      <Testimonials />
      <FaqSection />
      <CtaBand />
    </>
  );
}