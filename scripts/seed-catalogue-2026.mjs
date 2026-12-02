import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { applyOptionalDnsOverride } from "../src/lib/db.js";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
applyOptionalDnsOverride();

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function run() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri || mongoUri === "YOUR_NEW_MONGODB_CONNECTION_STRING") {
    throw new Error("MONGO_URI is not configured in .env.local.");
  }

  await mongoose.connect(mongoUri, { bufferCommands: false });
  const { default: Category } = await import("../src/app/models/Category.js");
  const { default: Subcategory } = await import("../src/app/models/Subcategory.js");
  const { default: Product } = await import("../src/app/models/Product.js");

  const ensureCategory = async (name, slug, sort, description) =>
    Category.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name,
          slug,
          sort,
          description,
          breadcrumb: name,
          isActive: true,
          metatag: `${name} | Pylon Bath Fittings`,
          metaDescription: description,
        },
      },
      { upsert: true, new: true }
    );

  const catFaucets = await ensureCategory(
    "Bathroom Faucets",
    "bathroom-faucets",
    1,
    "Quarter-turn ceramic disc solid brass bathroom faucets crafted by Pylon Industries."
  );
  const catAccessories = await ensureCategory(
    "Bathroom Accessories",
    "bath-accessories",
    2,
    "Brass and SS-304 stainless steel bathroom accessories including towel racks, soap dishes, and robe hooks."
  );
  const catEssentials = await ensureCategory(
    "Essentials",
    "essentials",
    3,
    "Essential architectural bath fittings including SS floor drainers, showers, health faucets, and flush valves."
  );
  const catAllied = await ensureCategory(
    "Allied",
    "allied",
    4,
    "Single-lever faucets, concealed diverters, laboratory fittings, and genuine brass spare parts."
  );

  // Update showcase hero images on existing core collections from 2026-27 PDF
  const heroUpdates = [
    ["kia", "/uploads/catalogue-2026/hero-kia.jpeg", true],
    ["cuba", "/uploads/catalogue-2026/hero-cuba.jpeg", true],
    ["kubix-prime", "/uploads/catalogue-2026/hero-kubix.jpeg", true],
    ["aria-prime", "/uploads/catalogue-2026/hero-aria.jpeg", true],
    ["evergreen", "/uploads/catalogue-2026/hero-evergreen.jpeg", false],
  ];
  for (const [slug, img, featured] of heroUpdates) {
    await Subcategory.updateOne(
      { slug },
      { $set: { bannerImage: img, isFeatured: featured } }
    );
  }

  // New 2026-27 Collections
  const newCollections = [
    {
      category: catFaucets._id,
      name: "Tik Tik",
      slug: "tik-tik",
      tagline: "Quarter Turn Ceramic Disc Series",
      image: "/uploads/catalogue-2026/tiktik-center-hole-mixer.png",
      bannerImage: "/uploads/catalogue-2026/collection-tiktik.jpg",
      isFeatured: true,
      isNew2026: true,
      sort: 1,
      description: "<p>The <strong>Tik Tik Collection</strong> blends crisp lever ergonomics with quarter-turn ceramic disc durability across 14 bathroom and kitchen faucet models.</p>",
      items: [
        { name: "Tik Tik Long Body", img: "/uploads/catalogue-2026/tiktik-long-body.png" },
        { name: "Tik Tik Bib Cock", img: "/uploads/catalogue-2026/tiktik-bib-cock.png" },
        { name: "Tik Tik Angle Cock", img: "/uploads/catalogue-2026/tiktik-angle-cock.png" },
        { name: "Tik Tik Concealed Stop Cock", img: "/uploads/catalogue-2026/tiktik-concealed-stop-cock.png" },
        { name: "Tik Tik 2-in-1 Angle Cock", img: "/uploads/catalogue-2026/tiktik-2in1-angle-cock.png" },
        { name: "Tik Tik 2-in-1 Bib Cock", img: "/uploads/catalogue-2026/tiktik-2in1-bib-cock.png" },
        { name: "Tik Tik Pillar Cock", img: "/uploads/catalogue-2026/tiktik-pillar-cock.png" },
        { name: "Tik Tik Swan Neck", img: "/uploads/catalogue-2026/tiktik-swan-neck.png" },
        { name: "Tik Tik Sink Cock", img: "/uploads/catalogue-2026/tiktik-sink-cock.png" },
        { name: "Tik Tik Center Hole Mixer", img: "/uploads/catalogue-2026/tiktik-center-hole-mixer.png" },
        { name: "Tik Tik Sink Mixer", img: "/uploads/catalogue-2026/tiktik-sink-mixer.png" },
        { name: "Tik Tik Wall Mixer Non-Telephonic", img: "/uploads/catalogue-2026/tiktik-wall-mixer-non-telephonic.png" },
        { name: "Tik Tik Wall Mixer Telephonic with L-Bend", img: "/uploads/catalogue-2026/tiktik-wall-mixer-l-bend.png" },
        { name: "Tik Tik Wall Mixer Telephonic", img: "/uploads/catalogue-2026/tiktik-wall-mixer-telephonic.png" },
      ],
    },
    {
      category: catFaucets._id,
      name: "Aqua",
      slug: "aqua",
      tagline: "Quarter Turn Ceramic Disc Series",
      image: "/uploads/catalogue-2026/hero-aqua.jpeg",
      bannerImage: "/uploads/catalogue-2026/hero-aqua.jpeg",
      isFeatured: true,
      isNew2026: true,
      sort: 2,
      description: "<p>The <strong>Aqua Collection</strong> pairs sculptural curved handles with mirror-chrome solid brass bodies engineered for effortless daily flow.</p>",
      items: [
        { name: "Aqua Long Body", img: "/uploads/catalogue-2026/aqua-long-body.png" },
        { name: "Aqua Angle Cock", img: "/uploads/catalogue-2026/aqua-angle-cock.png" },
        { name: "Aqua Concealed Stop Cock", img: "/uploads/catalogue-2026/aqua-concealed-stop-cock.png" },
        { name: "Aqua 2-in-1 Angle Cock", img: "/uploads/catalogue-2026/aqua-2in1-angle-cock.png" },
        { name: "Aqua 2-in-1 Bib Cock", img: "/uploads/catalogue-2026/aqua-2in1-bib-cock.png" },
        { name: "Aqua Sink Cock", img: "/uploads/catalogue-2026/aqua-sink-cock.png" },
        { name: "Aqua Sink Mixer", img: "/uploads/catalogue-2026/aqua-sink-mixer.png" },
        { name: "Aqua Wall Mixer Non-Telephonic", img: "/uploads/catalogue-2026/aqua-wall-mixer-non-telephonic.png" },
        { name: "Aqua Wall Mixer Telephonic with L-Bend", img: "/uploads/catalogue-2026/aqua-wall-mixer-l-bend.png" },
      ],
    },
    {
      category: catAccessories._id,
      name: "Tiyago",
      slug: "tiyago",
      tagline: "Premium Grade Stainless Steel — Chrome Plated",
      image: "/uploads/catalogue-2026/hero-tiyago-clean.jpg",
      bannerImage: "/uploads/catalogue-2026/hero-tiyago-clean.jpg",
      isFeatured: true,
      isNew2026: true,
      sort: 1,
      description: "<p><strong>Tiyago Collection</strong> features premium-grade stainless steel bathroom accessories with a sleek square architectural profile and durable chrome plating.</p>",
      items: [
        { name: "Tiyago Towel Rod", img: "/uploads/catalogue-2026/tiyago-towel-rod.png", material: "Stainless Steel" },
        { name: "Tiyago Towel Ring", img: "/uploads/catalogue-2026/tiyago-towel-ring.png", material: "Stainless Steel" },
        { name: "Tiyago Soap Dish", img: "/uploads/catalogue-2026/tiyago-soap-dish.png", material: "Stainless Steel" },
        { name: "Tiyago Tumbler Holder", img: "/uploads/catalogue-2026/tiyago-tumbler-holder.png", material: "Stainless Steel" },
        { name: "Tiyago Coat Hook", img: "/uploads/catalogue-2026/tiyago-coat-hook.png", material: "Stainless Steel" },
        { name: "Tiyago Towel Rack", img: "/uploads/catalogue-2026/tiyago-towel-rack.png", material: "Stainless Steel" },
        { name: "Tiyago Double Soap Dish", img: "/uploads/catalogue-2026/tiyago-double-soap-dish.png", material: "Stainless Steel" },
        { name: "Tiyago Soap Dish with Tumbler Holder", img: "/uploads/catalogue-2026/tiyago-soap-tumbler.png", material: "Stainless Steel" },
        { name: "Tiyago Paper Holder with Flap", img: "/uploads/catalogue-2026/tiyago-paper-holder.png", material: "Stainless Steel" },
        { name: "Tiyago Liquid Soap Dispenser", img: "/uploads/catalogue-2026/tiyago-liquid-dispenser.png", material: "Stainless Steel" },
      ],
    },
    {
      category: catEssentials._id,
      name: "Floor Drainers & Gratings",
      slug: "floor-drainers",
      tagline: "SS Cockroach Trap • 40–65 L/min Flow Rate",
      image: "/uploads/catalogue-2026/drainer-border-clean.jpg",
      bannerImage: "/uploads/catalogue-2026/drainer-essence-clean.jpg",
      isFeatured: true,
      isNew2026: true,
      sort: 1,
      description: "<p>Precision-engineered stainless steel linear floor drainers (with border &amp; Essence borderless), Terrace L-Corners, Corner Triangles, and Square Floor Tile Gratings with built-in SS cockroach traps.</p>",
      items: [
        { name: "Floor Drainer with Border 12\"", sku: "SDCLA-412", mrp: 2598, dimensions: "12\" × 4\"", packing: "48 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-border-clean.jpg" },
        { name: "Floor Drainer with Border 18\"", sku: "SDCLA-418", mrp: 3596, dimensions: "18\" × 4\"", packing: "30 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-border-clean.jpg" },
        { name: "Floor Drainer with Border 24\"", sku: "SDCLA-424", mrp: 4796, dimensions: "24\" × 4\"", packing: "24 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-border-clean.jpg" },
        { name: "Floor Drainer with Border 30\"", sku: "SDCLA-430", mrp: 5994, dimensions: "30\" × 4\"", packing: "15 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-border-clean.jpg" },
        { name: "Floor Drainer with Border 36\"", sku: "SDCLA-436", mrp: 7192, dimensions: "36\" × 4\"", packing: "15 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-border-clean.jpg" },
        { name: "Floor Drainer with Border 48\"", sku: "SDCLA-448", mrp: 11188, dimensions: "48\" × 4\"", packing: "15 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-border-clean.jpg" },
        { name: "Essence Floor Drainer Without Border 12\"", sku: "SDESS-412", mrp: 3380, dimensions: "12\" × 4\"", packing: "48 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-essence-clean.jpg" },
        { name: "Essence Floor Drainer Without Border 18\"", sku: "SDESS-418", mrp: 5047, dimensions: "18\" × 4\"", packing: "30 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-essence-clean.jpg" },
        { name: "Essence Floor Drainer Without Border 24\"", sku: "SDESS-424", mrp: 6736, dimensions: "24\" × 4\"", packing: "24 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-essence-clean.jpg" },
        { name: "Essence Floor Drainer Without Border 30\"", sku: "SDESS-430", mrp: 8157, dimensions: "30\" × 4\"", packing: "15 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-essence-clean.jpg" },
        { name: "Essence Floor Drainer Without Border 36\"", sku: "SDESS-436", mrp: 10109, dimensions: "36\" × 4\"", packing: "15 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-essence-clean.jpg" },
        { name: "Essence Floor Drainer Without Border 48\"", sku: "SDESS-448", mrp: 13527, dimensions: "48\" × 4\"", packing: "15 PC/CTN", flowRate: "40-65 L/min", finish: "Matt", material: "Stainless Steel (1mm Grating)", img: "/uploads/catalogue-2026/drainer-essence-clean.jpg" },
        { name: "Terrace L Corner Floor Drainer", sku: "TERRACE-L", material: "Stainless Steel", finish: "Matt", img: "/uploads/catalogue-2026/drainer-corners-clean.jpg" },
        { name: "Corner Triangle Tile Insert & Shower Drain", sku: "CORNER-TRI", material: "Stainless Steel", finish: "Matt", img: "/uploads/catalogue-2026/drainer-corners-clean.jpg" },
        { name: "Square Floor Tile Grating 4×4\"", sku: "SQTI-44", mrp: 1344, dimensions: "100mm × 100mm (4\" × 4\")", material: "Stainless Steel (1.5mm Grating / 1.2mm Frame)", finish: "Matt", img: "/uploads/catalogue-2026/square-tile-grating-clean.png" },
        { name: "Square Floor Tile Grating 5×5\"", sku: "SQTI-55", mrp: 1548, dimensions: "125mm × 125mm (5\" × 5\")", material: "Stainless Steel (1.5mm Grating / 1.2mm Frame)", finish: "Matt", img: "/uploads/catalogue-2026/square-tile-grating-clean.png" },
        { name: "Square Floor Tile Grating 6×6\"", sku: "SQTI-66", mrp: 1844, dimensions: "150mm × 150mm (6\" × 6\")", material: "Stainless Steel (1.5mm Grating / 1.2mm Frame)", finish: "Matt", img: "/uploads/catalogue-2026/square-tile-grating-clean.png" },
        { name: "Square Floor Grating with Border 5×5\"", sku: "SQSD-55", mrp: 1548, dimensions: "125mm × 125mm (5\" × 5\")", material: "Stainless Steel (SS Flip Grating)", finish: "Matt", img: "/uploads/catalogue-2026/square-border-grating-clean.png" },
        { name: "Square Floor Grating with Border 6×6\"", sku: "SQSD-66", mrp: 1844, dimensions: "150mm × 150mm (6\" × 6\")", material: "Stainless Steel (SS Flip Grating)", finish: "Matt", img: "/uploads/catalogue-2026/square-border-grating-clean.png" },
      ],
    },
  ];

  for (const col of newCollections) {
    const subDoc = await Subcategory.findOneAndUpdate(
      { slug: col.slug },
      {
        category: col.category,
        name: col.name,
        slug: col.slug,
        tagline: col.tagline,
        description: col.description,
        image: col.image,
        bannerImage: col.bannerImage,
        alt: `${col.name} — Pylon Bath Fittings`,
        isFeatured: col.isFeatured,
        isNew2026: col.isNew2026,
        sort: col.sort,
        isActive: true,
        metatag: `${col.name} Collection | Pylon Bath Fittings`,
        metaDescription: `${col.name} (${col.tagline}) by Pylon Industries — explore specs and request trade quote.`,
      },
      { upsert: true, new: true }
    );

    for (let idx = 0; idx < col.items.length; idx++) {
      const item = col.items[idx];
      const prodSlug = slugify(item.sku ? `${item.sku}-${item.name}` : item.name);
      const specs = [
        { label: "Collection", value: col.name },
        { label: "Material", value: item.material || "Solid Brass" },
        { label: "Finish", value: item.finish || "Mirror Chrome" },
      ];
      if (item.sku) specs.push({ label: "Catalogue No.", value: item.sku });
      if (item.dimensions) specs.push({ label: "Dimensions", value: item.dimensions });
      if (item.flowRate) specs.push({ label: "Flow Rate", value: item.flowRate });
      if (item.packing) specs.push({ label: "Packing", value: item.packing });

      await Product.findOneAndUpdate(
        { slug: prodSlug },
        {
          name: item.name,
          slug: prodSlug,
          sku: item.sku || "",
          category: col.category,
          subcategory: subDoc._id,
          material: item.material || "Solid Brass",
          finish: item.finish || "Mirror Chrome",
          cartridgeType: col.category.equals(catFaucets._id) ? "Quarter Turn Ceramic Disc" : "",
          dimensions: item.dimensions || "",
          flowRate: item.flowRate || "",
          packing: item.packing || "",
          mrp: item.mrp ?? null,
          showMrp: false, // Quote-only by default, toggleable per item or globally in CMS
          specifications: specs,
          description: `<p><strong>${item.name}</strong> from Pylon's 2026–27 <strong>${col.name}</strong> collection. Engineered for reliable hydraulic performance, sleek aesthetics, and long service life.</p>`,
          breadcrumb: item.name,
          image: item.img,
          images: [item.img],
          alt: `${item.name} — Pylon Bath Fittings`,
          isNew2026: true,
          sort: idx + 1,
          isActive: true,
          metatag: `${item.name} | ${col.name} — Pylon Bath Fittings`,
          metaDescription: `${item.name} from Pylon Industries' 2026-27 ${col.name} series. Request bulk pricing and specifications.`,
        },
        { upsert: true, new: true }
      );
    }
  }

  // Enrich Allied Laboratory Series & Single Lever items from 2026-27 PDF
  const labSub = await Subcategory.findOne({ slug: "lab-cock" });
  if (labSub) {
    const labNew = [
      { name: "Foot Control (Delta)", img: "/uploads/catalogue-2026/lab-foot-control-delta.png" },
      { name: "Foot Control Spout", img: "/uploads/catalogue-2026/lab-foot-control-spout.png" },
      { name: "Surgical Mixer", img: "/uploads/catalogue-2026/lab-surgical-mixer.png" },
      { name: "Elbow Action Single Lever 6\"", img: "/uploads/catalogue-2026/lab-elbow-action-6.png" },
      { name: "Elbow Action Single Lever 12\"", img: "/uploads/catalogue-2026/lab-elbow-action-12.png" },
      { name: "Elbow Action Handle For Body", img: "/uploads/catalogue-2026/lab-elbow-handle.png" },
    ];
    for (let i = 0; i < labNew.length; i++) {
      const item = labNew[i];
      const s = slugify(`lab-${item.name}`);
      await Product.findOneAndUpdate(
        { slug: s },
        {
          name: item.name,
          slug: s,
          category: catAllied._id,
          subcategory: labSub._id,
          material: "Solid Brass",
          finish: "Mirror Chrome",
          specifications: [
            { label: "Series", value: "Laboratory & Hospital Series" },
            { label: "Material", value: "Solid Brass" },
            { label: "Application", value: "Hospitals, Clinics, Laboratories" },
          ],
          description: `<p><strong>${item.name}</strong> engineered for hygienic hands-free and medical laboratory operation.</p>`,
          image: item.img,
          images: [item.img],
          isNew2026: true,
          isActive: true,
          sort: 20 + i,
          metatag: `${item.name} | Laboratory Series — Pylon Bath Fittings`,
          metaDescription: `${item.name} for medical clinics and laboratories by Pylon Industries.`,
        },
        { upsert: true, new: true }
      );
    }
  }

  console.log("2026-27 Catalogue collections & products seeded cleanly!");
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Catalogue seed failed:", err.message);
  process.exit(1);
});
