import { getSiteContent } from "@/backend/services/content/get-site-content";
import { LabPage } from "@/components/lab/LabPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Build Your Corrugated Box in the Lab", "Tell us what the box is for and the Lab suggests the kraft paper, flute and size, tests how high it stacks and sends your order request.", "/lab");

export default async function LabRoute() {
  const content = await getSiteContent();
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Box configuration lab", path: "/lab" },
        ])}
      />
      <LabPage content={content} />
    </>
  );
}
