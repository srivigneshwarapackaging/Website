import { DEFAULT_HOMEPAGE, type HomepageContent } from "./homepage";
export type PlyType = "3" | "5" | "7" | "diecut";

export type ProcessIcon = "package" | "factory" | "print" | "check";

export interface StatItem {
  value: string;
  label: string;
}

export interface HeroContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaPrimary: string;
  ctaSecondary: string;
  imageUrl?: string;
  videoUrl?: string;
  stats: StatItem[];
}

export interface TrustBarContent {
  industries: string[];
}

export interface AboutContent {
  eyebrow: string;
  title: string;
  description: string;
  pullQuote: string;
  stats: StatItem[];
  imageUrl?: string;
}

export interface ProcessStep {
  title: string;
  description: string;
  icon?: ProcessIcon | string;
}

export interface ProcessContent {
  eyebrow: string;
  title: string;
  intro: string;
  steps: ProcessStep[];
}

export interface ProductItem {
  slug: string;
  name: string;
  strength: string;
  flute: string;
  use: string;
  imageUrl?: string;
  gallery?: string[];
  ply: PlyType;
}

export interface ProductsContent {
  eyebrow: string;
  title: string;
  description: string;
  applications: string[];
  items: ProductItem[];
}

export interface SustainabilityStat {
  stat: string;
  label: string;
}

export interface SustainabilityContent {
  eyebrow: string;
  title: string;
  description: string;
  stats: SustainabilityStat[];
}

export interface OfficeHour {
  label: string;
  value: string;
}

export interface ContactContent {
  eyebrow: string;
  title: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  mapUrl?: string;
  mapLabel: string;
  coordinates: string;
  infoHeadline: string;
  infoSubtext: string;
  trustPoints: string[];
  officeHours: OfficeHour[];
  formSubmitLabel: string;
  whatsappMessage: string;
}

export interface MarqueeCtaContent {
  label: string;
}

export interface NavLink {
  label: string;
  id: string;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  headerCta: string;
  footerHeadline: string;
  nav: NavLink[];
  socialLinks: SocialLink[];
}

export interface SeoContent {
  title: string;
  description: string;
  ogImage?: string;
}

export interface Certification {
  name: string;
  imageUrl?: string;
}

export interface CompanyContent {
  name: string;
  tagline: string;
  logoUrl?: string;
  gstin?: string;
  certifications: Certification[];
}

export interface SiteContentData {
  homepage: HomepageContent;
  seo: SeoContent;
  siteSettings: SiteSettings;
  hero: HeroContent;
  trustBar: TrustBarContent;
  about: AboutContent;
  process: ProcessContent;
  products: ProductsContent;
  sustainability: SustainabilityContent;
  marqueeCta: MarqueeCtaContent;
  contact: ContactContent;
  company: CompanyContent;
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  homepage: DEFAULT_HOMEPAGE,
  seo: {
    title: "Corrugated Box Manufacturer in Bangalore | Sri Vigneshwara Packaging",
    description:
      "Sri Vigneshwara Packaging manufactures 3, 5 and 7-ply corrugated boxes, printed cartons and die-cut trays in Bengaluru (Bangalore). Request a quote.",
    ogImage: "",
  },
  siteSettings: {
    headerCta: "Get a quote",
    footerHeadline: "Let's build something durable.",
    nav: [
      { label: "About", id: "about" },
      { label: "Products", id: "products" },
      { label: "Lab", id: "/lab" },
      { label: "Sustainability", id: "sustainability" },
      { label: "Contact", id: "/contact" },
    ],
    socialLinks: [
      { label: "LinkedIn", url: "" },
      { label: "Instagram", url: "" },
    ],
  },
  hero: {
    eyebrow: "Corrugated packaging · Bengaluru",
    title: "Packaging made to perform.",
    subtitle:
      "Corrugated packaging engineered for strength, protection and reliable supply — backed by more than 30 years of manufacturing experience.",
    ctaPrimary: "Get a quote",
    ctaSecondary: "Explore products",
    imageUrl: "",
    videoUrl: "",
    stats: [
      { value: "30+", label: "Years of experience" },
      { value: "200T", label: "Monthly capacity" },
      { value: "3–7", label: "Ply options" },
    ],
  },
  trustBar: {
    industries: [
      "Automotive",
      "Electronics",
      "FMCG",
      "Engineering",
      "E-commerce",
      "Furniture",
      "Industrial components",
      "Pharmaceutical",
    ],
  },
  about: {
    eyebrow: "About us",
    title: "Three decades of making packaging better.",
    description:
      "Sri Vigneshwara Packaging manufactures corrugated packaging in Bengaluru for businesses with recurring, specification-driven requirements. Construction is selected around your product, load and application — not pulled from a catalogue.",
    pullQuote: "Precision-engineered packaging, built to protect what matters.",
    stats: [
      { value: "30+", label: "Years of experience" },
      { value: "200T", label: "Monthly capacity" },
      { value: "3–7", label: "Ply options" },
      { value: "Custom", label: "Manufacturing" },
      { value: "Bengaluru", label: "Based" },
    ],
    imageUrl: "",
  },
  process: {
    eyebrow: "How we work",
    title: "From requirement to ready-to-ship.",
    intro:
      "Every order moves through the same five controlled stages, so repeat requirements arrive to the same specification each time.",
    steps: [
      {
        title: "Understand",
        description: "Your product and packaging requirement.",
        icon: "package",
      },
      {
        title: "Engineer",
        description: "Dimensions, ply and flute selection.",
        icon: "print",
      },
      {
        title: "Manufacture",
        description: "Corrugation and conversion.",
        icon: "factory",
      },
      {
        title: "Inspect",
        description: "Quality and consistency.",
        icon: "check",
      },
      {
        title: "Deliver",
        description: "Ready for your operation.",
        icon: "package",
      },
    ],
  },
  products: {
    eyebrow: "Product range",
    title: "Packaging for every product line.",
    description:
      "A focused range of corrugated boxes, trays and application-specific cartons manufactured for recurring business supply.",
    applications: [
      "FMCG",
      "Ice cream packaging",
      "Automotive components",
      "Retail trays",
      "Industrial supply",
    ],
    items: [
      {
        slug: "custom-corrugated-boxes",
        name: "Custom Corrugated Boxes",
        strength: "Made to order",
        flute: "3-ply, 5-ply and custom flute options",
        use: "Regular cartons, shipping boxes and brand-ready packaging.",
        ply: "3",
        imageUrl: "/products/custom-boxes-08.webp",
        gallery: [
          "/products/custom-boxes-01.webp",
          "/products/custom-boxes-02.webp",
          "/products/custom-boxes-03.webp",
          "/products/custom-boxes-04.webp",
          "/products/custom-boxes-05.webp",
          "/products/custom-boxes-06.webp",
          "/products/custom-boxes-07.webp",
          "/products/custom-boxes-08.webp",
        ],
      },
      {
        slug: "corrugated-trays",
        name: "Corrugated Trays",
        strength: "Open tray formats",
        flute: "Die-cut corrugated board",
        use: "Display trays, product trays and low-profile handling packs.",
        ply: "diecut",
        imageUrl: "/products/corrugated-trays-09.webp",
        gallery: [
          "/products/corrugated-trays-01.webp",
          "/products/corrugated-trays-02.webp",
          "/products/corrugated-trays-03.webp",
          "/products/corrugated-trays-04.webp",
          "/products/corrugated-trays-05.webp",
          "/products/corrugated-trays-06.webp",
          "/products/corrugated-trays-07.webp",
          "/products/corrugated-trays-08.webp",
          "/products/corrugated-trays-09.webp",
        ],
      },
      {
        slug: "3-ply-ice-cream-box",
        name: "3-Ply Ice Cream Box",
        strength: "Light cold-chain cartons",
        flute: "3-ply corrugated construction",
        use: "Ice cream wholesale packs and printed FMCG cartons.",
        ply: "3",
        imageUrl: "/products/ice-cream-box-3ply-01.webp",
        gallery: [
          "/products/ice-cream-box-3ply-01.webp",
          "/products/ice-cream-box-3ply-02.webp",
          "/products/ice-cream-box-3ply-03.webp",
          "/products/ice-cream-box-3ply-04.webp",
          "/products/ice-cream-box-3ply-05.webp",
        ],
      },
      {
        slug: "5-ply-heavy-duty-box",
        name: "5-Ply Heavy-Duty Box",
        strength: "Stronger stacking support",
        flute: "5-ply corrugated construction",
        use: "Taller cartons, bulk packs and heavier product movement.",
        ply: "5",
        imageUrl: "/products/heavy-duty-box-5ply-02.webp",
        gallery: [
          "/products/heavy-duty-box-5ply-01.webp",
          "/products/heavy-duty-box-5ply-02.webp",
          "/products/heavy-duty-box-5ply-03.webp",
          "/products/heavy-duty-box-5ply-04.webp",
        ],
      },
    ],
  },
  sustainability: {
    eyebrow: "Sustainability",
    title: "Better packaging. Less waste.",
    description:
      "Corrugated board is paper-based and recyclable by default. The bigger gain is specifying it correctly — right-sized boxes with the right construction use less material and fail less often in transit.",
    stats: [
      { stat: "95%", label: "Recycled content" },
      { stat: "Zero", label: "Waste to landfill" },
      { stat: "Carbon", label: "Neutral operations" },
    ],
  },
  marqueeCta: {
    label: "Let's build your packaging",
  },
  contact: {
    eyebrow: "Request a quote",
    title: "Get a packaging solution.",
    description:
      "Tell us what you're shipping. We'll help you determine the right packaging.",
    phone: "+91 9945019279",
    email: "svcartons2015@gmail.com",
    address: "Old Sy. No. 45/1, New Sy. No. 45/9, Kadaranahalli Village, Dasanapura Hobli, Bengaluru North Taluk, Karnataka 562162, India",
    mapUrl: "https://www.google.com/maps?cid=10461393546453275711",
    mapLabel: "Kadaranahalli, Bengaluru North",
    coordinates: "13.0399° N, 77.4461° E",
    infoHeadline: "Tell us about your packaging job",
    infoSubtext:
      "Share ply requirements, dimensions, print needs, or monthly volume — we'll respond with specs and pricing.",
    trustPoints: ["24h response", "Get a quote", "Bulk quotes"],
    officeHours: [
      { label: "Mon – Fri", value: "9:00 AM – 5:00 PM IST" },
      { label: "Quote turnaround", value: "Within 24 hours" },
      { label: "Production lead", value: "5–7 business days" },
    ],
    formSubmitLabel: "Get a packaging solution",
    whatsappMessage: "Hi, I'd like a quote for corrugated packaging.",
  },
  company: {
    name: "Sri Vigneshwara Packaging",
    tagline: "Industrial corrugated packaging",
    logoUrl: "",
    gstin: "",
    certifications: [
      { name: "ISO certified", imageUrl: "" },
      { name: "GST registered", imageUrl: "" },
      { name: "FSC available", imageUrl: "" },
    ],
  },
};
