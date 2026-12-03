import { getHomePageData, getPublicSettings } from "@/lib/public-data";
import { buildSeoMetadata } from "@/lib/seo";
import HeroSlider from "@/components/features/home/HeroSlider";
import CategoryHighlights from "@/components/features/home/CategoryHighlights";
import CollectionsShowcase from "@/components/features/home/CollectionsShowcase";
import CompanyOverview from "@/components/features/home/CompanyOverview";
import ProcessAndAchievements from "@/components/features/home/ProcessAndAchievements";
import MilestoneSection from "@/components/features/home/MilestoneSection";
import ArchitecturalCtaSection from "@/components/features/home/ArchitecturalCtaSection";
import TestimonialsAndBlogs from "@/components/features/home/TestimonialsAndBlogs";

export const revalidate = 120;

export async function generateMetadata() {
  const { seo } = await getHomePageData();
  return buildSeoMetadata({
    title:
      seo?.title ||
      seo?.metatag ||
      "Pylon Bath Fittings | Luxury Bathroom Faucets, Showers & Accessories Manufacturer",
    description:
      seo?.metaDescription ||
      "Pylon Industries manufactures solid-brass bathroom faucets, single-lever mixers, showers, SS-304 accessories, and architectural floor drainers in Delhi, India.",
    keywords: seo?.metaKeywords || seo?.metakeywords || [
      "Pylon Bath Fittings",
      "bathroom faucets manufacturer India",
      "CP bath fittings Delhi",
      "SS 304 floor drainers",
    ],
    canonicalPath: "/",
    canonicalOverride: seo?.canonicalUrl || "",
    ogTitle: seo?.ogTitle || "",
    ogDescription: seo?.ogDescription || "",
    ogImage: seo?.ogImage || "/uploads/catalogue-2026/hero-faucet.jpeg",
    robots: seo?.robots || "index, follow",
  });
}

export default async function HomePage() {
  const [settings, home] = await Promise.all([
    getPublicSettings(),
    getHomePageData(),
  ]);

  return (
    <>
      <HeroSlider banners={home.banners} />

      <CompanyOverview about={home.about} />

      <CategoryHighlights
        categories={home.categories}
        extra={home.extra}
      />

      <ProcessAndAchievements
        processSteps={home.processSteps}
        achievements={home.achievements}
        extra={home.extra}
        showMilestones={false}
      />

      <CollectionsShowcase
        categories={home.categories}
        subcategories={home.featuredSubcategories}
        featuredProducts={home.featuredProducts}
        extra={home.extra}
        showMrpGlobally={settings?.showMrpGlobally}
      />

      <MilestoneSection achievements={home.achievements} />

      <ArchitecturalCtaSection extra={home.extra} />

      <TestimonialsAndBlogs testimonials={home.testimonials} extra={home.extra} />
    </>
  );
}
