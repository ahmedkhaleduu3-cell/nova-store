import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";

export default function SiteShell({ children }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(0,140,255,0.10),transparent_55%)]"
        aria-hidden="true"
      />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}