import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import sanitizeHtml from "sanitize-html";
import { applyOptionalDnsOverride } from "../src/lib/db.js";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
applyOptionalDnsOverride();

const isDryRun = process.argv.includes("--dry-run");
const SQL_PATH = path.resolve(process.cwd(), "..", "pylonbat_db.sql");
const PRODUCT_UPLOADS_DIR = path.resolve(process.cwd(), "public", "uploads", "product");

function fixMojibake(str) {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/Ã—/g, "×")
    .replace(/â€”/g, "—")
    .replace(/â€“/g, "–")
    .replace(/â€™/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€/g, '"')
    .replace(/Â/g, "");
}

function unescapeSql(str) {
  return fixMojibake(
    str
      .replace(/\\r\\n/g, "\n")
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "")
      .replace(/\\'/g, "'")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\")
  );
}

function normalizeSlug(val) {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function splitTuples(valuesStr) {
  const rows = [];
  let i = 0;
  const n = valuesStr.length;
  while (i < n) {
    if (valuesStr[i] === "(") {
      let depth = 1;
      i++;
      let buf = "";
      let inStr = false;
      let escape = false;
      while (i < n && depth > 0) {
        const ch = valuesStr[i];
        if (escape) {
          buf += ch;
          escape = false;
        } else if (ch === "\\") {
          buf += ch;
          escape = true;
        } else if (ch === "'") {
          inStr = !inStr;
          buf += ch;
        } else if (!inStr) {
          if (ch === "(") {
            depth++;
            buf += ch;
          } else if (ch === ")") {
            depth--;
            if (depth > 0) buf += ch;
          } else {
            buf += ch;
          }
        } else {
          buf += ch;
        }
        i++;
      }
      rows.push(buf);
    } else {
      i++;
    }
  }
  return rows;
}

function parseFields(rowStr) {
  const fields = [];
  let cur = "";
  let inStr = false;
  let escape = false;
  let wasQuoted = false;
  for (let i = 0; i < rowStr.length; i++) {
    const ch = rowStr[i];
    if (escape) {
      cur += ch;
      escape = false;
    } else if (ch === "\\") {
      cur += ch;
      escape = true;
    } else if (ch === "'") {
      inStr = !inStr;
      wasQuoted = true;
    } else if (ch === "," && !inStr) {
      const trimmed = cur.trim();
      fields.push(trimmed === "NULL" && !wasQuoted ? "" : unescapeSql(trimmed));
      cur = "";
      wasQuoted = false;
    } else {
      cur += ch;
    }
  }
  const last = cur.trim();
  fields.push(last === "NULL" && !wasQuoted ? "" : unescapeSql(last));
  return fields;
}

function parseSqlTables(sqlText) {
  const data = {};
  const insertRegex =
    /INSERT INTO\s+`([^`]+)`\s*\(([^)]+)\)\s*VALUES\s*([\s\S]*?);\s*(?=\n--|\nCREATE|\nALTER|\nINSERT|$)/g;
  let match;
  while ((match = insertRegex.exec(sqlText)) !== null) {
    const tableName = match[1];
    // SECURITY: Never parse or touch tbl_admin credentials!
    if (tableName === "tbl_admin") continue;

    const cols = match[2].split(",").map((c) => c.trim().replace(/`/g, ""));
    const tuples = splitTuples(match[3]);
    if (!data[tableName]) data[tableName] = [];
    for (const tuple of tuples) {
      const vals = parseFields(tuple);
      if (vals.length === cols.length) {
        const obj = {};
        cols.forEach((col, idx) => {
          obj[col] = vals[idx];
        });
        data[tableName].push(obj);
      }
    }
  }
  return data;
}

function extractSpecsAndCleanHtml(rawHtml) {
  if (!rawHtml) return { specs: [], cleanHtml: "" };
  const specs = [];
  const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let rm;
  while ((rm = rowRegex.exec(rawHtml)) !== null) {
    const cells = [];
    const cellRegex = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;
    let cm;
    while ((cm = cellRegex.exec(rm[1])) !== null) {
      const txt = sanitizeHtml(cm[1], { allowedTags: [], allowedAttributes: {} })
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (txt) cells.push(txt);
    }
    if (cells.length >= 2) {
      specs.push({ label: cells[0], value: cells[1] });
    }
  }

  // Strip table and noisy inline styles so UI renders crisp typography + structured spec card
  const withoutTables = rawHtml.replace(/<table[\s\S]*?<\/table>/gi, "");
  const cleanHtml = sanitizeHtml(withoutTables, {
    allowedTags: ["h2", "h3", "h4", "p", "br", "ul", "ol", "li", "strong", "b", "em", "i", "a"],
    allowedAttributes: { a: ["href", "target", "rel"] },
  })
    .replace(/<p>\s*(&nbsp;)?\s*<\/p>/gi, "")
    .trim();

  return { specs, cleanHtml };
}

function stripText(html, max = 160) {
  const txt = sanitizeHtml(html || "", { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (max && txt.length > max) return `${txt.slice(0, max - 3).trim()}...`;
  return txt;
}

// Typo slug canonicalization map -> 301 Redirects preserved
const SUBCATEGORY_SLUG_FIXES = {
  "glass-shelfes": "glass-shelves",
  "sandwhich-shower": "sandwich-shower",
};

const PRODUCT_SLUG_FIXES = {
  "single-liver-basin-mixer": "single-lever-basin-mixer",
  "ku-514-single-liver-basin-mixer": "ku-514-single-lever-basin-mixer",
  "ar-613-single-liver-basin-mixer": "ar-613-single-lever-basin-mixer",
  "ro-swen-neck": "ro-swan-neck",
  "health-faucet-angal-valve": "health-faucet-angle-valve",
  "tall-boy-piller-cock-aria": "tall-boy-pillar-cock-aria",
  "single-lever-basin-mixeer-opal": "single-lever-basin-mixer-opal",
  "single-lever-sink-mixer-wall-mountain": "single-lever-sink-mixer-wall-mounted-sl",
  "8011-line-designer-grafting": "8011-line-designer-grating",
  "8014-plain-designer-grafting": "8014-plain-designer-grating",
  "ku-512-swan-neck-wuth-round-pipe": "ku-512-swan-neck-with-round-pipe",
  "ku-513-swan-neck-wuth-square-pipe": "ku-513-swan-neck-with-square-pipe",
};

function cleanDisplayTitle(name) {
  return String(name || "")
    .replace(/\bBATHROOM ACCESSORIES\b/g, "Bathroom Accessories")
    .replace(/\bSandwhich\b/gi, "Sandwich")
    .replace(/\bGlass Shelfes\b/gi, "Glass Shelves")
    .replace(/\bLiver\b/g, "Lever")
    .replace(/\bSwen\b/gi, "Swan")
    .replace(/\bAngal\b/gi, "Angle")
    .replace(/\bPiller\b/gi, "Pillar")
    .replace(/\bMixeer\b/gi, "Mixer")
    .replace(/\bWall Mountain\b/gi, "Wall Mounted")
    .replace(/\bGrafting\b/gi, "Grating")
    .replace(/\bWuth\b/gi, "With")
    .trim();
}

function buildFallbackDescription(name, categoryName, subName) {
  return `<p><strong>${name}</strong> from Pylon Industries' <strong>${subName || categoryName}</strong> range is engineered for Indian residential and commercial bathrooms using precision-machined components and a multi-layer mirror chrome finish.</p><ul><li>Corrosion-resistant, leakproof construction built for high water pressure</li><li>Smooth operation with long-lasting chrome plating</li><li>Ideal for homes, hotels, commercial projects, and trade bulk orders</li></ul>`;
}

async function run() {
  if (!fs.existsSync(SQL_PATH)) {
    throw new Error(`SQL dump not found at ${SQL_PATH}`);
  }

  const sqlText = fs.readFileSync(SQL_PATH, "utf8");
  const tables = parseSqlTables(sqlText);
  const diskProductFiles = new Set(
    fs.existsSync(PRODUCT_UPLOADS_DIR) ? fs.readdirSync(PRODUCT_UPLOADS_DIR) : []
  );

  const cats = tables.tbl_category || [];
  const subs = tables.tbl_subcategory || [];
  const prods = tables.tbl_product || [];
  const blogs = tables.tbl_blogs || [];

  let matchedImages = 0;
  let missingImages = [];
  for (const p of prods) {
    if (!p.p_image) continue;
    if (diskProductFiles.has(p.p_image)) {
      matchedImages++;
    } else {
      missingImages.push(p.p_image);
    }
  }

  console.log("=== SQL MIGRATION PARSE REPORT ===");
  console.log(`Categories: ${cats.length}, Subcategories: ${subs.length}, Products: ${prods.length}, Blogs: ${blogs.length}`);
  console.log(`Product Images Verified on Disk: ${matchedImages}/${prods.length} (Missing: ${missingImages.length})`);
  if (missingImages.length > 0) console.log("Missing images:", missingImages);

  if (isDryRun) {
    console.log("Dry run completed cleanly. No database writes executed.");
    return;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri || mongoUri === "YOUR_NEW_MONGODB_CONNECTION_STRING") {
    throw new Error("MONGO_URI is not configured in .env.local. Configure your new MongoDB URI first.");
  }

  await mongoose.connect(mongoUri, { bufferCommands: false });
  console.log("Connected to MongoDB.");

  const { default: Category } = await import("../src/app/models/Category.js");
  const { default: Subcategory } = await import("../src/app/models/Subcategory.js");
  const { default: Product } = await import("../src/app/models/Product.js");
  const { default: Blog } = await import("../src/app/models/Blog.js");
  const { default: Banner } = await import("../src/app/models/Banner.js");
  const { default: HomeAbout } = await import("../src/app/models/HomeAbout.js");
  const { default: HomeExtra } = await import("../src/app/models/HomeExtra.js");
  const { default: HomeSeo } = await import("../src/app/models/HomeSeo.js");
  const { default: Achievement } = await import("../src/app/models/Achievement.js");
  const { default: ProcessStep } = await import("../src/app/models/ProcessStep.js");
  const { default: Testimonial } = await import("../src/app/models/Testimonial.js");
  const { default: ContactPage } = await import("../src/app/models/ContactPage.js");
  const { default: GlobalSetting } = await import("../src/app/models/GlobalSetting.js");
  const { default: PageBanner } = await import("../src/app/models/PageBanner.js");
  const { default: Redirect } = await import("../src/app/models/Redirect.js");

  const redirectsToSeed = [];

  // 1. Categories
  const catMap = new Map();
  for (const row of cats) {
    const cleanName = cleanDisplayTitle(row.name);
    const slug = normalizeSlug(row.url || cleanName);
    const doc = await Category.findOneAndUpdate(
      { slug },
      {
        legacyId: Number(row.id),
        name: cleanName,
        slug,
        description: sanitizeHtml(row.description || ""),
        breadcrumb: cleanName,
        sort: Number(row.sort || 0),
        isActive: row.status === "1",
        metatag: (row.meta_tag || `${cleanName} | Pylon Bath Fittings`).replace(/Pyloanbath/gi, "Pylonbath"),
        metaDescription:
          (row.meta_desc || "").replace(/Pyloanbath/gi, "Pylonbath") ||
          `Explore Pylon Bath Fittings ${cleanName} manufactured in Delhi, India for luxury residential and commercial spaces.`,
        metakeywords: (row.meta_keyword || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      { upsert: true, new: true }
    );
    catMap.set(String(row.id), doc);
  }

  // 2. Subcategories (Collections)
  const subMap = new Map();
  for (const row of subs) {
    const parentCat = catMap.get(String(row.category_id));
    if (!parentCat) continue;
    const rawSlug = normalizeSlug(row.url || row.name);
    const cleanSlug = SUBCATEGORY_SLUG_FIXES[rawSlug] || rawSlug;
    const cleanName = cleanDisplayTitle(row.name);

    if (rawSlug !== cleanSlug) {
      redirectsToSeed.push({
        from: `/products/${rawSlug}`,
        to: `/products/${cleanSlug}`,
        type: 301,
      });
    }

    const doc = await Subcategory.findOneAndUpdate(
      { slug: cleanSlug },
      {
        legacyId: Number(row.id),
        category: parentCat._id,
        name: cleanName,
        slug: cleanSlug,
        tagline:
          parentCat.slug === "bathroom-faucets"
            ? "Quarter Turn Ceramic Disc Brass Faucets"
            : `${parentCat.name} Collection`,
        description: sanitizeHtml(row.description || ""),
        sort: Number(row.sort || 0),
        isActive: row.status === "1",
        metatag: row.meta_tag || `${cleanName} — ${parentCat.name} | Pylon Bath Fittings`,
        metaDescription:
          row.meta_desc ||
          `Shop ${cleanName} ${parentCat.name.toLowerCase()} by Pylon Industries — durable solid brass & chrome-plated bath fittings.`,
        metakeywords: (row.meta_keyword || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      { upsert: true, new: true }
    );
    subMap.set(String(row.id), doc);
  }

  // 3. Products (212 existing products)
  for (const row of prods) {
    const catDoc = catMap.get(String(row.p_category));
    const subDoc = subMap.get(String(row.p_subcategory));
    const resolvedCat = catDoc || (subDoc ? await Category.findById(subDoc.category) : null);
    if (!resolvedCat) continue;

    const rawUrl = String(row.p_url || "").trim();
    const rawNormalized = normalizeSlug(rawUrl || row.p_name);
    let cleanSlug = PRODUCT_SLUG_FIXES[rawNormalized] || rawNormalized;
    if (rawUrl.toLowerCase().includes("sandwhich-(")) {
      cleanSlug = cleanSlug.replace(/^sandwhich-/, "sandwich-").replace(/-inch-.*?-/, "-inch-x-");
      redirectsToSeed.push({
        from: `/product-detail/${rawUrl}`,
        to: `/product-detail/${cleanSlug}`,
        type: 301,
      });
    } else if (rawUrl && rawUrl !== cleanSlug) {
      redirectsToSeed.push({
        from: `/product-detail/${rawUrl}`,
        to: `/product-detail/${cleanSlug}`,
        type: 301,
      });
    } else if (rawNormalized !== cleanSlug) {
      redirectsToSeed.push({
        from: `/product-detail/${rawNormalized}`,
        to: `/product-detail/${cleanSlug}`,
        type: 301,
      });
    }

    const cleanName = cleanDisplayTitle(row.p_name);
    const { specs, cleanHtml } = extractSpecsAndCleanHtml(row.p_description);
    const finalHtml =
      cleanHtml || buildFallbackDescription(cleanName, resolvedCat.name, subDoc?.name);

    const primaryImg =
      row.p_image && diskProductFiles.has(row.p_image) ? `/uploads/product/${row.p_image}` : "";
    const extraImgs = String(row.p_images || "")
      .split(",")
      .map((s) => s.trim())
      .filter((fn) => fn && diskProductFiles.has(fn))
      .map((fn) => `/uploads/product/${fn}`);
    const gallery = Array.from(new Set([primaryImg, ...extraImgs].filter(Boolean)));

    // Extract SKU prefix if present in product name (e.g., KU-501, AR 601, 8015)
    const skuMatch = cleanName.match(/^([A-Z]{1,4}[-\s]?\d{2,4}|\d{4})\b/i);
    const sku = skuMatch ? skuMatch[1].replace(/\s+/, "-").toUpperCase() : "";

    const materialSpec = specs.find((s) => /material/i.test(s.label))?.value || "Solid Brass";
    const finishSpec = specs.find((s) => /finish/i.test(s.label))?.value || "Mirror Chrome";

    await Product.findOneAndUpdate(
      { slug: cleanSlug },
      {
        legacyId: Number(row.p_id),
        name: cleanName,
        slug: cleanSlug,
        sku,
        category: resolvedCat._id,
        subcategory: subDoc?._id || null,
        material: materialSpec,
        finish: finishSpec,
        cartridgeType: resolvedCat.slug === "bathroom-faucets" ? "Quarter Turn Ceramic Disc" : "",
        moq: "30 Pieces (Trade / Bulk)",
        specifications: specs,
        description: finalHtml,
        breadcrumb: cleanDisplayTitle(row.bread_name || cleanName),
        image: gallery[0] || "",
        images: gallery,
        alt: `${cleanName} — Pylon Bath Fittings`,
        sort: Number(row.p_sort || 0),
        isActive: row.p_status === "1",
        metatag:
          (row.metatag || "").trim() ||
          `${cleanName}${subDoc ? ` | ${subDoc.name}` : ""} — Pylon Bath Fittings`,
        metaDescription:
          (row.meta_desc || "").trim() ||
          stripText(finalHtml, 155) ||
          `${cleanName} manufactured by Pylon Industries in Delhi, India. Request bulk trade quote.`,
        metakeywords: (row.meta_keyword || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      { upsert: true, new: true }
    );

    // Attach primary image onto Subcategory card if Subcategory doesn't have one yet
    if (subDoc && !subDoc.image && gallery[0]) {
      subDoc.image = gallery[0];
      await subDoc.save();
    }
  }

  // 4. Blogs
  for (const row of blogs) {
    const slug = normalizeSlug(row.b_url || row.b_title);
    const content = sanitizeHtml(row.b_description || "");
    await Blog.findOneAndUpdate(
      { slug },
      {
        legacyId: Number(row.b_id),
        title: row.b_title,
        slug,
        coverImage: row.b_image ? `/uploads/blogs/${row.b_image}` : "",
        alt: row.b_title,
        excerpt: stripText(content, 200),
        content,
        author: "Pylon Editorial Team",
        category: "Bath Fittings Insights",
        isPublished: row.b_status === "1",
        sort: Number(row.b_sort || 0),
        publishedAt: row.b_date ? new Date(row.b_date) : new Date(),
        metatag: row.metatag || row.b_title,
        metaDescription: row.metadesc || stripText(content, 160),
        metakeywords: (row.metakeyword || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      { upsert: true, new: true }
    );
  }

  // 5. Banners (Upgrade generic placeholders with 2026-27 catalogue studio shots + legacy slides)
  if ((await Banner.countDocuments()) === 0) {
    await Banner.insertMany([
      {
        eyebrow: "2026–27 Architectural Collection",
        title: "Precision Brass Craftsmanship. Modern Bath Luxury.",
        subtitle:
          "Quarter-turn ceramic disc faucets, single-lever mixers, stainless steel accessories, and architectural floor drainers engineered in Delhi.",
        url: "/products",
        buttonText: "Explore Collections",
        image: "/uploads/catalogue-2026/hero-faucet.jpeg",
        alt: "Pylon Bath Fittings modern chrome faucet",
        status: "active",
        sort: 1,
      },
      {
        eyebrow: "Kubix & Aria Prime Series",
        title: "Geometric Clarity Meets Everyday Durability",
        subtitle:
          "Solid brass construction with corrosion-resistant mirror chrome plating designed for contemporary homes and hospitality projects.",
        url: "/products/kubix-prime",
        buttonText: "View Kubix Prime",
        image: "/uploads/catalogue-2026/hero-aria.jpeg",
        alt: "Pylon Aria Prime bathroom basin mixers",
        status: "active",
        sort: 2,
      },
      {
        eyebrow: "Tiyago & Floor Drainers 2026–27",
        title: "New Stainless Steel Accessories & Drain Systems",
        subtitle:
          "Introducing the Tiyago SS-304 range and high-flow Essence & Bordered Floor Drainers built for modern wet areas.",
        url: "/catalogue",
        buttonText: "2026–27 Catalogue",
        image: "/uploads/catalogue-2026/hero-tiyago-clean.jpg",
        alt: "Pylon Tiyago stainless steel bathroom accessories",
        status: "active",
        sort: 3,
      },
    ]);
  }

  // 6. HomeAbout
  const aboutRow = (tables.tbl_about || [])[0];
  const expRow = (tables.tbl_about_extra || [])[0];
  const aboutImgs = (tables.tbl_about_images || []).map((i) => `/uploads/about/${i.abt_image}`);
  await HomeAbout.findOneAndUpdate(
    {},
    {
      title1: aboutRow?.abt_title_1 || "Some Words About Pylon Industries",
      title2: "Pylon Bath Fittings",
      subtitle: aboutRow?.abt_subtitle || "EXPLORING THE QUALITY WAYS THROUGH DESIGN.",
      shortDescription: aboutRow?.abt_shortdesc || "",
      detailContent: sanitizeHtml(aboutRow?.abt_detail || ""),
      experienceYears: `${expRow?.title_4 || "15"}+`,
      experienceLabel1: expRow?.title_1 || "WORKING",
      experienceLabel2: expRow?.title_2 || "EXPERIENCE",
      experienceImage: "/uploads/catalogue-2026/foundry-clean.jpg",
      galleryImages:
        aboutImgs.length > 0
          ? aboutImgs
          : [
              "/uploads/catalogue-2026/hero-kubix.jpeg",
              "/uploads/catalogue-2026/hero-cuba.jpeg",
              "/uploads/catalogue-2026/hero-kia.jpeg",
            ],
      leanTitle: "Lean Production & Eco-Friendly Craftsmanship",
      leanDescription:
        "Guided by lean production and lean thinking, Pylon Industries continuously refines foundry casting, CNC machining, and 100% paperless commercial and manufacturing workflows to ensure zero-defect bath fittings.",
    },
    { upsert: true, new: true }
  );

  // 7. HomeExtra
  await HomeExtra.findOneAndUpdate(
    {},
    {
      productBadge: "Our Product Ecosystem",
      productTitle: "Bath Fittings Built For Enduring Elegance",
      productSubtitle:
        "From luxury quarter-turn ceramic disc faucets to SS-304 accessories, showers, and concealed diverters.",
      processBadge: "How We Do It",
      processTitle: "Precision Engineering From Foundry To Finish",
      processSubtitle:
        "Every Pylon fitting passes rigorous material metallurgy, pressure testing, and multi-stage electroplating.",
      testimonialBadge: "Partner & Customer Voices",
      testimonialTitle: "Trusted By Dealers, Architects & Homeowners",
      testimonialSubtitle:
        "Over 15 years of dependable quality across 2,000+ dealer touchpoints in India.",
      ctaTitle: "Looking For Trade Pricing or Bulk Project Supply?",
      ctaSubtitle:
        "Connect with Pylon Industries for dealer onboarding, OEM/project quotations, or our complete 2026–27 digital catalogue.",
      ctaButtonText: "Request Bulk / Trade Quote",
      ctaButtonUrl: "/contact",
    },
    { upsert: true, new: true }
  );

  // 8. HomeSeo (Fix Pyloanbath typo & Aligarh coordinates!)
  const profileRow = (tables.tbl_profile || [])[0];
  await HomeSeo.findOneAndUpdate(
    { pageSlug: "home" },
    {
      pageSlug: "home",
      title: (profileRow?.pro_title || "Pylon Bath Fittings | Bathroom Faucets & Accessories Manufacturer India").replace(
        /Pyloanbath/gi,
        "Pylonbath"
      ),
      metaDescription: (
        profileRow?.pro_detail ||
        "Pylon Industries manufactures luxury solid-brass bathroom faucets, showers, floor drainers, and bath accessories in Delhi, India."
      ).replace(/Pyloanbath/gi, "Pylonbath"),
      metaKeywords: (profileRow?.pro_keyword || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      canonicalUrl: "https://pylonbath.in",
      h1: "Precision Brass Bathroom Faucets & Modern Bath Fittings",
    },
    { upsert: true, new: true }
  );

  // 9. Achievements
  if ((await Achievement.countDocuments()) === 0) {
    await Achievement.insertMany(
      (tables.tbl_acheivements || []).map((a, idx) => ({
        legacyId: Number(a.id),
        number: Number(a.numbers || 0),
        suffix: "+",
        title: cleanDisplayTitle(a.title),
        sort: Number(a.sort || idx + 1),
        isActive: a.status === "1",
      }))
    );
  }

  // 10. Real Manufacturing ProcessSteps (replacing Lorem Ipsum tbl_projects)
  if ((await ProcessStep.countDocuments()) === 0) {
    await ProcessStep.insertMany([
      {
        stepNumber: "01",
        title: "Architectural Design & CAD Prototyping",
        slug: "architectural-design-cad-prototyping",
        shortDescription: "Ergonomic faucet proportions engineered for balanced water flow and contemporary interiors.",
        description: "<p>Every new collection begins with CAD surface modeling and rapid prototyping to verify handle ergonomics, spout clearance, and concealed installation tolerances.</p>",
        image: "/uploads/catalogue-2026/hero-kubix.jpeg",
        sort: 1,
      },
      {
        stepNumber: "02",
        title: "Gravity & Low-Pressure Brass Foundry",
        slug: "brass-foundry-casting",
        shortDescription: "High-grade lead-safe solid brass ingots cast with uniform wall thickness and zero porosity.",
        description: "<p>Our in-house brass foundry controls molten alloy temperature and shell core precision to produce dense, crack-free faucet bodies built for decades of service.</p>",
        image: "/uploads/catalogue-2026/foundry-clean.jpg",
        sort: 2,
      },
      {
        stepNumber: "03",
        title: "Precision CNC & Ceramic Disc Integration",
        slug: "cnc-machining-ceramic-disc",
        shortDescription: "Multi-axis threading paired with quarter-turn ceramic disc cartridges rated for 500,000+ cycles.",
        description: "<p>Automated CNC turning guarantees tight thread tolerances and drip-free ceramic cartridge seating across all pressure conditions.</p>",
        image: "/uploads/catalogue-2026/hero-aqua.jpeg",
        sort: 3,
      },
      {
        stepNumber: "04",
        title: "Multi-Layer Chrome Plating & Hydro Testing",
        slug: "chrome-plating-hydro-testing",
        shortDescription: "100% air-and-water pressure inspection followed by corrosion-resistant nickel-chrome finishing.",
        description: "<p>Every fitting undergoes strict pressure leak testing and multi-stage nickel-chrome electroplating for lasting brilliance against hard water and humidity.</p>",
        image: "/uploads/catalogue-2026/hero-shower-diverter.jpeg",
        sort: 4,
      },
    ]);
  }

  // 11. Testimonials
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany(
      (tables.tbl_testimonial || []).map((t, idx) => ({
        legacyId: Number(t.tt_id),
        name: t.tt_name,
        location: t.tt_name.includes(",") ? t.tt_name.split(",").slice(1).join(",").trim() : "India",
        role: t.tt_profession || "Verified Customer",
        quote: t.tt_detail,
        rating: 5,
        sort: Number(t.tt_sort || idx + 1),
        isActive: t.tt_status === "1",
      }))
    );
  }

  // 12. ContactPage & GlobalSetting
  const contactRow = (tables.tbl_contact || [])[0];
  await ContactPage.findOneAndUpdate(
    {},
    {
      headerTitle: "Contact Pylon Industries",
      headerImage: "/uploads/breadcrumb/1700220416_1690438784_asd.jpg",
      contactSubTitle: "Factory & Trade Desk",
      contactTitle: "Connect With Our Team",
      contactDescription:
        "Contact Pylon Industries in Mangolpuri Industrial Area, Delhi for dealer enquiries, bulk project pricing, or product specifications.",
      mapIframeUrl: contactRow?.con_map || "",
      locations: [
        {
          title: "Head Office & Manufacturing Unit",
          address: (contactRow?.con_address || "T2/142, Phase 1, Industrial Area, Mangolpuri, Delhi, 110085").replace(
            ",,",
            ","
          ),
          phone: contactRow?.con_phone1 || "+91 - 9873253613",
          email: contactRow?.con_email1 || "info@pylonbathware.com",
          isActive: true,
        },
      ],
      metatag: "Contact Us | Pylon Bath Fittings — Delhi, India",
      metaDescription:
        "Reach Pylon Industries for wholesale bath fittings, faucets, dealership enquiries, and custom project quotes in Delhi, India.",
    },
    { upsert: true, new: true }
  );

  await GlobalSetting.findOneAndUpdate(
    {},
    {
      siteName: "Pylon Bath Fittings",
      tagline: "Bathing Style with a Difference",
      logoImage: "/uploads/logo.png",
      adminLogo: "/uploads/fev-icon.png",
      favicon: "/uploads/fev-icon.png",
      adminTitle: "Pylon CMS",
      primaryEmail: contactRow?.con_email1 || "info@pylonbathware.com",
      secondaryEmail: contactRow?.con_email2 || "",
      primaryPhone: contactRow?.con_phone1 || "+91 - 9873253613",
      secondaryPhone: contactRow?.con_phone2 || "",
      whatsappNumber: contactRow?.con_whatsaap || "919873253613",
      address: (contactRow?.con_address || "T2/142, Phase 1, Industrial Area, Mangolpuri, Delhi, 110085").replace(
        ",,",
        ","
      ),
      catalogueTitle: "Download Catalogue (2026–27)",
      catalogueUrl: "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf",
      showMrpGlobally: false,
      socialLinks: [
        {
          platform: "Facebook",
          url: contactRow?.con_facebook || "https://www.facebook.com/PylonBathIndustries",
          icon: "facebook",
          isActive: true,
        },
        {
          platform: "Instagram",
          url: contactRow?.con_instagram || "https://www.instagram.com/pylon_bath",
          icon: "instagram",
          isActive: true,
        },
      ],
    },
    { upsert: true, new: true }
  );

  // 13. Page Banners
  const pageBannerDefaults = [
    { pageKey: "about", title: "About Pylon Industries", subtitle: "15+ years crafting precision brass bath fittings in Delhi, India.", image: "/uploads/catalogue-2026/showroom-clean.jpg" },
    { pageKey: "products", title: "Our Bath Fittings Collection", subtitle: "Explore faucets, showers, accessories, floor drainers & laboratory fittings.", image: "/uploads/catalogue-2026/hero-faucet.jpeg" },
    { pageKey: "blogs", title: "Bathware Insights & Guides", subtitle: "Industry perspectives, buyer guides, and design trends from Pylon.", image: "/uploads/breadcrumb/1700220335_1690438955_kitchen.jpg" },
    { pageKey: "contact", title: "Contact Pylon Industries", subtitle: "Trade enquiries, dealership partnerships, and project quotations.", image: "/uploads/breadcrumb/1700220416_1690438784_asd.jpg" },
    { pageKey: "catalogue", title: "2026–27 Digital Catalogue", subtitle: "Browse our newest series or download the full 32-page PDF catalogue.", image: "/uploads/catalogue-2026/cover-hero.jpg" },
  ];
  for (const pb of pageBannerDefaults) {
    await PageBanner.findOneAndUpdate({ pageKey: pb.pageKey }, pb, { upsert: true, new: true });
  }

  // 14. Seed 301 Redirects
  for (const r of redirectsToSeed) {
    await Redirect.findOneAndUpdate({ from: r.from }, { ...r, isActive: true }, { upsert: true });
  }

  console.log(`Migration complete! Seeded ${redirectsToSeed.length} legacy 301 redirects.`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
