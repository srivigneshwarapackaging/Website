import { getSiteContent } from "@/backend/services/content/get-site-content";
import { ProductCataloguePage } from "@/components/products/ProductCataloguePage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Corrugated Boxes and Trays Made in Bangalore",
  "3-ply and 5-ply corrugated boxes, custom printed cartons, die-cut trays and ice cream cartons, made to size in Bengaluru. Compare and request a quote.",
  "/products"
);

export default async function ProductsPage() {
  const content = await getSiteContent();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
        ])}
      />
      <ProductCataloguePage content={content} />
    </>
  );
}
