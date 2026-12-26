/** Guides and product pages, listed once: sitemap, footer, index pages and links all read from here. */

export const GUIDES = [
  {
    path: "/guides/3-ply-vs-5-ply-vs-7-ply",
    label: "3-ply vs 5-ply vs 7-ply",
    summary: "How each board is built, where it is used, and what really decides strength.",
  },
  {
    path: "/guides/corrugated-flute-types",
    label: "Corrugated flute types",
    summary: "A, B, C, E and F flutes compared: height, strengths and the boxes they suit.",
  },
  {
    path: "/guides/gsm-bf-bursting-strength",
    label: "GSM, BF and bursting strength",
    summary: "What the numbers on a box specification mean, with a worked calculation.",
  },
  {
    path: "/guides/corrugated-box-price",
    label: "What decides a box's price",
    summary: "The things that move a corrugated box quote up or down, and how to compare quotes.",
  },
] as const;

export interface ProductPage {
  slug: string;
  /** Short name for links. */
  name: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  facts: [string, string][];
  goodFor: string[];
  sections: { heading: string; paragraphs: string[] }[];
  tell: string[];
  questions: { q: string; a: string }[];
  photos: { src: string; alt: string }[];
  related: string[];
  guides: string[];
  /** Adds the yearly output figure from the CMS to the specification. */
  showOutput?: boolean;
}

/**
 * Only what the company already publishes or what holds for the construction
 * in general. Ratings, minimum quantities and prices are quoted per job.
 */
export const PRODUCT_PAGES: ProductPage[] = [
  {
    slug: "bulk-corrugated-boxes",
    name: "Bulk corrugated boxes",
    title: "Bulk Corrugated Box Manufacturer in Bangalore",
    description:
      "Bulk corrugated boxes from Sri Vigneshwara Packaging (SVP), Bengaluru. Plain or printed, 3 to 7-ply, for orders of 5,000 and more. Get a quote.",
    heading: "Corrugated boxes in bulk, from the manufacturer",
    intro:
      "Sri Vigneshwara Packaging (SVP) makes plain and printed corrugated boxes in Bengaluru for businesses that order by the thousand and reorder through the year.",
    facts: [
      ["Board", "3-ply, 5-ply and 7-ply"],
      ["Sizes", "Made to your dimensions"],
      ["Printing", "Plain kraft, or printed with your logo and product details"],
      ["Styles", "Regular flap cartons, lid-and-base boxes and die-cut trays"],
      ["Minimum order", "Depends on size, board and printing. Confirmed in your quote"],
    ],
    goodFor: [
      "E-commerce and courier cartons",
      "FMCG and food master cartons",
      "Automotive and electronics parts",
      "Pharma and export shipments",
      "Several box sizes ordered together",
    ],
    sections: [
      {
        heading: "How a bulk order works",
        paragraphs: [
          "Send the box size, packed weight, quantity and any printing. We recommend a board and send a quote. If you already have a specification or a sample box, we can quote against that instead.",
          "For repeat orders, tell us how many boxes you use in a month and how much storage you have. That lets us plan paper and machine time, and helps you decide between one large delivery and several smaller ones.",
        ],
      },
      {
        heading: "Check these before you choose a supplier",
        paragraphs: [
          "Ask every supplier for the GSM and BF of each paper layer, not only the ply. Ask whether the size is inside or outside, whether plates, GST and delivery are included, and what the price is at the next quantity up. Without those details, two quotes cannot be compared.",
          "For a first large order, approve a sample packed with your own product before the full run starts.",
        ],
      },
    ],
    tell: ["Inside length, width and height", "Weight packed in each box", "Quantity now, and monthly use", "Plain or printed, and the number of colours", "Delivery location and the date you need them"],
    questions: [
      { q: "Can you make 5,000 or 10,000 boxes in one order?", a: "Yes. Send the size, board and date, and we will confirm the schedule with your quote." },
      { q: "How long does a bulk order take?", a: "Our usual production time is 5 to 7 business days. Very large runs, new printing plates or new cutting dies can change that, so the quote gives the date for your order." },
      { q: "Do you hold ISO 9001:2015 and FSC certificates?", a: "Yes. If your purchase team needs copies, ask for them with your quote." },
      { q: "Where are the boxes made?", a: "At our factory in Kadaranahalli, Dasanapura Hobli, Bengaluru North 562162. Our earlier address was in Peenya, and some old listings may still show it." },
    ],
    photos: [
      { src: "/products/custom-boxes-08.webp", alt: "Stack of printed corrugated cartons in several sizes" },
      { src: "/products/heavy-duty-box-5ply-02.webp", alt: "Tall 5-ply corrugated box with a stitched corner joint" },
      { src: "/products/corrugated-trays-09.webp", alt: "Open die-cut corrugated tray with printed walls and hand holes" },
    ],
    related: ["3-ply-corrugated-boxes", "5-ply-heavy-duty-box", "custom-corrugated-boxes"],
    guides: ["/guides/corrugated-box-price", "/guides/gsm-bf-bursting-strength"],
    showOutput: true,
  },
  {
    slug: "3-ply-corrugated-boxes",
    name: "3-ply corrugated boxes",
    title: "3-Ply Corrugated Box Manufacturer in Bangalore",
    description:
      "3-ply corrugated boxes made to your size in Bengaluru, plain or printed. For parcels, apparel, FMCG and retail cartons. Send your size for a quote.",
    heading: "3-ply corrugated boxes, made to your size",
    intro:
      "A 3-ply box is the everyday corrugated carton: light, economical and easy to print. We manufacture them in Bengaluru to your dimensions, for businesses that reorder regularly.",
    facts: [
      ["Construction", "Two flat liners with one fluted layer between them (single wall)"],
      ["Board thickness", "About 3 to 5 mm, depending on the flute"],
      ["Flutes", "B, C or E"],
      ["Printing", "Plain kraft, or printed with your logo and handling marks"],
    ],
    goodFor: [
      "Courier and e-commerce parcels",
      "Apparel, footwear and soft goods",
      "Light FMCG and grocery cartons",
      "Retail cartons and inner boxes that go inside a stronger outer",
    ],
    sections: [
      {
        heading: "Choosing the flute for a 3-ply box",
        paragraphs: [
          "The flute makes more difference in a 3-ply box than in any other, because there is only one. C-flute is the usual choice for shipping cartons, as it cushions and stacks well. B-flute is flatter and resists punctures, so it suits tins, jars and hard-edged products. E-flute is thin and smooth, which gives the sharpest print on mailers and retail boxes.",
          "If you do not know which you need, tell us what goes inside and how it travels. That is usually enough for us to recommend one.",
        ],
      },
      {
        heading: "When 3-ply is not enough",
        paragraphs: [
          "Look at a 5-ply box instead if your cartons are heavy, stacked several high for weeks, or stored in a humid warehouse. Before you pay for more layers, though, ask about the paper: a 3-ply box in heavier, higher-BF kraft can outperform a 5-ply box made from light paper.",
        ],
      },
    ],
    tell: ["Inside length, width and height", "Weight packed in each box", "How it ships and how high it is stacked", "Printing, if any", "Quantity, and how often you reorder"],
    questions: [
      { q: "How much weight can a 3-ply box carry?", a: "There is no single figure. It depends on the paper, the flute, the size of the box and how it is stacked. Send us the packed weight and we will specify a board for it." },
      { q: "Can 3-ply boxes be printed?", a: "Yes. The surface takes logos, product details and handling marks well. B-flute and E-flute give the cleanest result." },
      { q: "Is a 3-ply box recyclable?", a: "Corrugated board is made from paper and is widely recycled. Plastic lamination or heavy plastic tape makes recycling harder, so avoid them where you can." },
    ],
    photos: [
      { src: "/products/custom-boxes-08.webp", alt: "Stack of printed kraft corrugated cartons in several sizes" },
      { src: "/products/custom-boxes-06.webp", alt: "Two small printed corrugated boxes on top of larger cartons" },
      { src: "/products/ice-cream-box-3ply-01.webp", alt: "Open 3-ply corrugated carton with printed product details" },
    ],
    related: ["5-ply-heavy-duty-box", "custom-corrugated-boxes"],
    guides: ["/guides/corrugated-flute-types", "/guides/3-ply-vs-5-ply-vs-7-ply"],
  },
  {
    slug: "5-ply-heavy-duty-box",
    name: "5-ply heavy-duty boxes",
    title: "5-Ply Corrugated Box Manufacturer in Bangalore",
    description:
      "Heavy-duty 5-ply corrugated boxes made in Bengaluru for stacking, bulk packs and heavier goods. Double-wall board in your size. Request a quote.",
    heading: "5-ply heavy-duty corrugated boxes",
    intro:
      "Five layers of paper, two of them fluted, make a board that resists crushing and puncture far better than single wall. We make 5-ply boxes in Bengaluru for tall cartons, bulk packs and loads that sit in a stack.",
    facts: [
      ["Construction", "Three flat liners with two fluted layers between them (double wall)"],
      ["Board thickness", "About 6 to 9 mm"],
      ["Flutes", "Usually B and C together, or E and B for a smoother face"],
      ["Joint", "Stitched, as shown in the photos"],
    ],
    goodFor: [
      "Appliances and kitchenware",
      "Automotive and machine parts",
      "Bulk FMCG master cartons",
      "Tall cartons and goods stored on pallets",
      "Many export shipments",
    ],
    sections: [
      {
        heading: "Why two flutes work better than one",
        paragraphs: [
          "The two fluted layers usually have different heights. In a BC board, the flatter B-flute sits near the outside and takes knocks and punctures, while the taller C-flute cushions the contents. Together they make a much stiffer wall, which is what keeps the bottom box in a stack from bulging.",
        ],
      },
      {
        heading: "Getting the paper right",
        paragraphs: [
          "Two 5-ply boxes can perform very differently. What separates them is the weight of the paper (GSM) and its strength for that weight (BF). When you compare quotes, ask for the GSM and BF of each layer, not only the ply.",
        ],
      },
    ],
    tell: ["Packed weight and inside dimensions", "How many boxes high they are stacked, and for how long", "Whether they go by road, sea or air", "Any test your customer asks for, such as bursting strength or compression", "Quantity per order"],
    questions: [
      { q: "When should I move from 3-ply to 5-ply?", a: "When boxes are heavy, stacked for storage, or handled many times on the way. If only one of these applies, stronger paper in a 3-ply box may be enough and cost less." },
      { q: "What GSM is a 5-ply box?", a: "Each layer has its own GSM, so there is no single number. A specification lists the paper for the outer, the flutes and the inner layers. We choose them from your weight and stacking." },
      { q: "What is the difference between 5-ply and 7-ply?", a: "7-ply adds another flute and liner. It suits very heavy or long-distance export loads, and boxes that replace wooden crates. Most domestic goods do not need it." },
    ],
    photos: [
      { src: "/products/heavy-duty-box-5ply-02.webp", alt: "Tall 5-ply corrugated box with a stitched corner joint and open top flaps" },
      { src: "/products/heavy-duty-box-5ply-01.webp", alt: "Closed tall 5-ply corrugated box with a stitched joint" },
      { src: "/products/heavy-duty-box-5ply-03.webp", alt: "5-ply corrugated box seen from the side, showing the stitched joint" },
    ],
    related: ["3-ply-corrugated-boxes", "custom-corrugated-boxes"],
    guides: ["/guides/3-ply-vs-5-ply-vs-7-ply", "/guides/gsm-bf-bursting-strength"],
  },
  {
    slug: "custom-corrugated-boxes",
    name: "Custom printed boxes",
    title: "Custom Printed Corrugated Boxes in Bangalore",
    description:
      "Custom corrugated boxes printed with your logo, in your size and board strength, manufactured in Bengaluru for repeat business orders. Get a quote.",
    heading: "Custom printed corrugated boxes",
    intro:
      "Your size, your board and your branding. We manufacture custom corrugated boxes in Bengaluru, from plain shipping cartons to boxes printed with your logo and product details.",
    facts: [
      ["Sizes", "Made to your dimensions"],
      ["Board", "3-ply, 5-ply or 7-ply, with a flute chosen for the product"],
      ["Printing", "Logo, product details, batch and MRP panels, and handling marks"],
      ["Styles", "Regular flap cartons, lid-and-base boxes and die-cut shapes"],
    ],
    goodFor: [
      "Brands that want their name on the shipping box",
      "Manufacturers who need cartons that fit one product",
      "FMCG cartons with statutory details printed on",
      "Sets of matching sizes across a product range",
    ],
    sections: [
      {
        heading: "Why a made-to-size box usually pays for itself",
        paragraphs: [
          "A box that is too large needs filler, takes more room in the vehicle and can cost more to courier, because many carriers charge by volume as well as weight. It is also weaker in a stack, since the contents do not support the walls. Fitting the box to the product fixes all of these at once.",
        ],
      },
      {
        heading: "Preparing your artwork",
        paragraphs: [
          "Send your logo as a PDF, or as the largest image you have. Simple shapes and solid colours print best directly on brown kraft board, where colours look darker than they do on screen. Fine lines and small type need a smoother board such as E-flute. If you have no artwork yet, send what you have and we will tell you what is missing.",
        ],
      },
    ],
    tell: ["Product size and weight, or a sample", "Logo or artwork, and the number of colours", "Any text that has to be printed by law", "Quantity for the first order and for repeats", "When you need them"],
    questions: [
      { q: "Can you match an existing box?", a: "Send a sample or its dimensions with a few photos, and we will quote for the same specification or suggest changes." },
      { q: "Can I order several sizes with the same print?", a: "Yes. Tell us all the sizes at once so the artwork and board can be planned together." },
      { q: "Do I need to know the ply and flute?", a: "No. Give us the weight, the size and how it travels, and we will recommend the board." },
    ],
    photos: [
      { src: "/products/custom-boxes-08.webp", alt: "Custom printed corrugated boxes in several sizes, stacked" },
      { src: "/products/custom-boxes-01.webp", alt: "Close view of small printed boxes on a lid-and-base carton" },
      { src: "/products/custom-boxes-03.webp", alt: "Large printed carton with a wide lid and two smaller boxes on top" },
    ],
    related: ["3-ply-corrugated-boxes", "corrugated-trays"],
    guides: ["/guides/corrugated-box-price", "/guides/corrugated-flute-types"],
  },
  {
    slug: "corrugated-trays",
    name: "Corrugated trays",
    title: "Die-Cut Corrugated Trays Manufacturer in Bangalore",
    description:
      "Die-cut corrugated trays and lid-and-base boxes made in Bengaluru for display, handling and packing lines. Cut to your product. Request a quote.",
    heading: "Die-cut corrugated trays",
    intro:
      "Open trays and lid-and-base boxes, cut from a die made for your product. Useful where goods need to be seen, picked up quickly or kept together on a line.",
    facts: [
      ["Style", "Open trays, fold-up trays and trays with a separate lid"],
      ["Making", "Die-cut, so every tray has the same shape, slots and hand holes"],
      ["Board", "Corrugated board chosen for the load"],
      ["Printing", "Plain, or printed on the outside walls"],
    ],
    goodFor: [
      "Shelf and counter display",
      "Bottles, jars and tins grouped for handling",
      "Bakery, sweets and fresh produce",
      "Moving parts between stations in a factory",
    ],
    sections: [
      {
        heading: "What die-cutting gives you",
        paragraphs: [
          "An ordinary carton is slotted on a machine in straight lines. A die-cut tray is stamped out in one stroke with a shaped cutting tool, so it can have curved edges, hand holes, locking tabs and an exact fit. Many designs fold together without tape or glue, which saves time on a packing line.",
          "The die is made once for your design and can be used again for repeat orders of the same tray.",
        ],
      },
      {
        heading: "Tray, or tray with a lid?",
        paragraphs: [
          "An open tray is lighter and quicker to pack, and suits goods that are wrapped or displayed. Add a lid when the contents need protection from dust, or when trays are stacked on top of each other and the load should rest on the walls instead of the product.",
        ],
      },
    ],
    tell: ["Size of the product and how many go in one tray", "Total weight of a filled tray", "Whether trays are stacked", "If it will be displayed to customers", "Quantity per order"],
    questions: [
      { q: "Do trays need glue or tape?", a: "Not always. Many are designed with tabs that lock when folded. For heavier loads a glued or stitched corner can be the better choice." },
      { q: "Can trays go in cold storage?", a: "Yes, with the right paper. Board loses strength as it takes up moisture, so tell us about cold rooms or condensation before we choose it." },
    ],
    photos: [
      { src: "/products/corrugated-trays-09.webp", alt: "Open die-cut corrugated tray with printed walls and hand holes" },
      { src: "/products/corrugated-trays-05.webp", alt: "Corrugated tray with one wall folded down, showing the locking tabs" },
      { src: "/products/corrugated-trays-03.webp", alt: "Shallow corrugated tray with a matching printed lid" },
    ],
    related: ["custom-corrugated-boxes", "3-ply-ice-cream-box"],
    guides: ["/guides/corrugated-flute-types", "/guides/corrugated-box-price"],
  },
  {
    slug: "3-ply-ice-cream-box",
    name: "Ice cream cartons",
    title: "Ice Cream Carton Box Manufacturer in Bangalore",
    description:
      "3-ply corrugated cartons for ice cream wholesale packs, printed with contents, batch and MRP panels. Made in Bengaluru. Send your pack size for a quote.",
    heading: "Corrugated cartons for ice cream",
    intro:
      "Outer cartons for cups, cones and tubs, sized to the pack and printed with the details a wholesale box needs. We make them from 3-ply corrugated board in Bengaluru.",
    facts: [
      ["Construction", "3-ply corrugated board"],
      ["Use", "Wholesale and distribution packs, such as 120 ml × 20 cups"],
      ["Printing", "Brand, contents, packing date, batch number and MRP panels"],
      ["Base", "Folding base that holds its shape while packing"],
    ],
    goodFor: ["Ice cream cups, cones and tubs", "Kulfi and frozen desserts", "Frozen FMCG packs moving through distributors", "Seasonal packs with changing print"],
    sections: [
      {
        heading: "Designing for the cold chain",
        paragraphs: [
          "Paper takes up moisture, and damp board is weaker. An ice cream carton meets both freezing storage and warm, humid air each time it is moved, so condensation matters more than weight. The answer is usually better paper and a snug fit, not more layers.",
          "Tell us how long cartons spend in the freezer, how high they are stacked there, and how often they are out of it. Those three facts decide the board.",
        ],
      },
      {
        heading: "What to print on the outer carton",
        paragraphs: [
          "A wholesale carton normally carries the contents and count, packing date, batch number and MRP, with space for the parts that change. Leaving a clear panel for a stamp or label means one printed carton can serve many batches. Check the current labelling rules for your product before approving the artwork.",
        ],
      },
    ],
    tell: ["Cup or tub size, and how many go in a carton", "Packed weight", "Freezer storage time and stack height", "Print details and number of colours", "Monthly quantity, including the summer peak"],
    questions: [
      { q: "Is the carton safe for direct contact with ice cream?", a: "These are outer cartons for products already packed in cups, tubs or wrappers. If food would touch the board directly, tell us, as that needs a different material." },
      { q: "Can the same carton hold different flavours?", a: "Yes. Use one printed carton with a blank panel, and mark the flavour and batch when you pack." },
    ],
    photos: [
      { src: "/products/ice-cream-box-3ply-01.webp", alt: "Open 3-ply ice cream carton printed with wholesale pack details" },
      { src: "/products/ice-cream-box-3ply-03.webp", alt: "Printed panel on an ice cream carton with contents, batch number and MRP" },
      { src: "/products/ice-cream-box-3ply-04.webp", alt: "Folded base of a 3-ply corrugated ice cream carton" },
    ],
    related: ["3-ply-corrugated-boxes", "corrugated-trays"],
    guides: ["/guides/gsm-bf-bursting-strength", "/guides/corrugated-box-price"],
  },
];

export const productPath = (slug: string) =>
  PRODUCT_PAGES.some((page) => page.slug === slug) ? `/products/${slug}` : "/products";
