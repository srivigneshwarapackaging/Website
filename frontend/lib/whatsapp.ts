import { geoJsonLd } from "@/lib/seo";
import type { ContactContent } from "@/shared/types/content-types";

export function whatsappUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("91") ? digits : `91${digits.replace(/^0/, "")}`;
  const text = encodeURIComponent(message);
  return `https://wa.me/${intl}?text=${text}`;
}

/**
 * The saved coordinates win over the Google listing link: the listing's own pin
 * was about 4.5 km from the factory (December 2026).
 */
export function mapsUrl({ address, mapUrl, coordinates }: Pick<ContactContent, "address" | "mapUrl" | "coordinates">) {
  const geo = geoJsonLd(coordinates);
  if (geo) return `https://www.google.com/maps/search/?api=1&query=${geo.latitude},${geo.longitude}`;
  if (mapUrl?.trim()) return mapUrl.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
