import { getSiteContent } from "@/backend/services/content/get-site-content";
import { AboutPage as AboutPageView } from "@/components/about/AboutPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, businessJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "About Our Corrugated Box Factory in Bangalore",
  "Sri Vigneshwara Packaging (SVP) has made corrugated boxes in Bengaluru for over 30 years. See where our factory is, what we make and who we supply.",
  "/about"
);

export default async function AboutRoute() {
  const content = await getSiteContent();
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <JsonLd data={businessJsonLd(content)} />
      <AboutPageView content={content} />
    </>
  );
}
