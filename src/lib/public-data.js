import { cache } from "react";
import { connectDB } from "@/lib/db";
import GlobalSetting from "@/app/models/GlobalSetting";
import Category from "@/app/models/Category";
import Subcategory from "@/app/models/Subcategory";
import Product from "@/app/models/Product";
import Banner from "@/app/models/Banner";
import HomeAbout from "@/app/models/HomeAbout";
import HomeExtra from "@/app/models/HomeExtra";
import HomeSeo from "@/app/models/HomeSeo";
import Achievement from "@/app/models/Achievement";
import ProcessStep from "@/app/models/ProcessStep";
import Testimonial from "@/app/models/Testimonial";
import Blog from "@/app/models/Blog";
import ContactPage from "@/app/models/ContactPage";
import PageBanner from "@/app/models/PageBanner";
import Redirect from "@/app/models/Redirect";

function isDbConfigured() {
  const uri = process.env.MONGO_URI;
  return Boolean(uri && uri !== "YOUR_NEW_MONGODB_CONNECTION_STRING");
}

function serialize(val) {
  if (val === null || val === undefined) return null;
  return JSON.parse(JSON.stringify(val));
}

const DEFAULT_SETTINGS = {
  siteName: "Pylon Bath Fittings",
  tagline: "Bathing Style with a Difference",
  logoImage: "/uploads/logo.png",
  favicon: "/uploads/fev-icon.png",
  footerDescription:
    "Pylon Industries crafts precision solid-brass faucets, showers, SS-304 accessories, and architectural floor drainers in Delhi, India.",
  primaryEmail: "info@pylonbathware.com",
  secondaryEmail: "",
  primaryPhone: "+91 - 9873253613",
  secondaryPhone: "",
  whatsappNumber: "919873253613",
  address: "T2/142, Phase 1, Industrial Area, Mangolpuri, Delhi, 110085",
  catalogueTitle: "Download Catalogue (2026–27)",
  catalogueUrl: "/catalogue/pylon-bath-fitting-catalogue-2026-27.pdf",
  showMrpGlobally: false,
  socialLinks: [
    { platform: "Facebook", url: "https://www.facebook.com/PylonBathIndustries", icon: "facebook", isActive: true },
    { platform: "Instagram", url: "https://www.instagram.com/pylon_bath", icon: "instagram", isActive: true },
  ],
  isMaintenanceMode: false,
  emergencyShutdown: false,
};

export const getPublicSettings = cache(async () => {
  if (!isDbConfigured()) return DEFAULT_SETTINGS;
  try {
    await connectDB();
    const doc = await GlobalSetting.findOne().lean();
    if (!doc) return DEFAULT_SETTINGS;
    return serialize({
      siteName: doc.siteName || DEFAULT_SETTINGS.siteName,
      tagline: doc.tagline || DEFAULT_SETTINGS.tagline,
      logoImage: doc.logoImage || DEFAULT_SETTINGS.logoImage,
      favicon: doc.favicon || DEFAULT_SETTINGS.favicon,
      footerDescription: doc.footerDescription || DEFAULT_SETTINGS.footerDescription,
      primaryEmail: doc.primaryEmail || DEFAULT_SETTINGS.primaryEmail,
      secondaryEmail: doc.secondaryEmail || "",
      primaryPhone: doc.primaryPhone || DEFAULT_SETTINGS.primaryPhone,
      secondaryPhone: doc.secondaryPhone || "",
      whatsappNumber: doc.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber,
      address: doc.address || DEFAULT_SETTINGS.address,
      catalogueTitle: doc.catalogueTitle || DEFAULT_SETTINGS.catalogueTitle,
      catalogueUrl: doc.catalogueUrl || DEFAULT_SETTINGS.catalogueUrl,
      showMrpGlobally: Boolean(doc.showMrpGlobally),
      socialLinks: doc.socialLinks?.length ? doc.socialLinks : DEFAULT_SETTINGS.socialLinks,
      isMaintenanceMode: Boolean(doc.isMaintenanceMode),
      maintenanceMessage: doc.maintenanceMessage || "",
      emergencyShutdown: Boolean(doc.emergencyShutdown),
      googleAnalyticsId: doc.googleAnalyticsId || "",
      googleTagManagerId: doc.googleTagManagerId || "",
    });
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export const getCatalogNavigation = cache(async () => {
  if (!isDbConfigured()) return { categories: [], subcategories: [] };
  try {
    await connectDB();
    const [categories, subcategories, products] = await Promise.all([
      Category.find({ isActive: true }).sort({ sort: 1, name: 1 }).lean(),
      Subcategory.find({ isActive: true }).populate("category", "name slug").sort({ sort: 1, name: 1 }).lean(),
      Product.find({ isActive: true })
        .select("name slug sku image category subcategory material isFeatured sort")
        .sort({ isFeatured: -1, sort: 1, name: 1 })
        .lean(),
    ]);

    // Prefer clean PNG studio cutouts first when choosing preview items
    const sortedProducts = [...products].sort((a, b) => {
      const aPng = /\.png(?:$|\?)/i.test(a.image || "") ? 0 : 1;
      const bPng = /\.png(?:$|\?)/i.test(b.image || "") ? 0 : 1;
      return aPng - bPng;
    });

    const subCountMap = new Map();
    const subPreviewMap = new Map();
    const catCountMap = new Map();
    const catPreviewMap = new Map();

    for (const prod of sortedProducts) {
      const catId = prod.category?.toString();
      const subId = prod.subcategory?.toString();
      const mini = {
        _id: prod._id,
        name: prod.name,
        slug: prod.slug,
        sku: prod.sku || "",
        image: prod.image || "",
        material: prod.material || "",
      };

      if (catId) {
        catCountMap.set(catId, (catCountMap.get(catId) || 0) + 1);
        const list = catPreviewMap.get(catId) || [];
        if (list.length < 6) {
          list.push(mini);
          catPreviewMap.set(catId, list);
        }
      }

      if (subId) {
        subCountMap.set(subId, (subCountMap.get(subId) || 0) + 1);
        const list = subPreviewMap.get(subId) || [];
        if (list.length < 6) {
          list.push(mini);
          subPreviewMap.set(subId, list);
        }
      }
    }

    const enrichedSubs = subcategories.map((sub) => {
      const idStr = sub._id.toString();
      const previews = subPreviewMap.get(idStr) || [];
      return {
        ...sub,
        productCount: subCountMap.get(idStr) || 0,
        previewImage: sub.image || previews[0]?.image || "",
        previewProducts: previews,
      };
    });

    const enrichedCats = categories.map((cat) => {
      const idStr = cat._id.toString();
      return {
        ...cat,
        productCount: catCountMap.get(idStr) || 0,
        previewProducts: catPreviewMap.get(idStr) || [],
      };
    });

    return serialize({ categories: enrichedCats, subcategories: enrichedSubs });
  } catch {
    return { categories: [], subcategories: [] };
  }
});

const DEFAULT_HOME_DATA = {
  banners: [
    {
      _id: "default-1",
      eyebrow: "FEEL THE",
      title: "ELEVATED FLOW OF LUXURY",
      subtitle: "ARCHITECTURAL BRASS FAUCETS",
      url: "/products",
      buttonText: "Explore Range",
      image: "/uploads/banner/hero-luxury-flow.jpg",
      alt: "Pylon luxury architectural bathroom faucets and vessel basins",
    },
    {
      _id: "default-2",
      eyebrow: "2026–27 EDITION",
      title: "SCULPTURAL RAIN SHOWERS & DIVERTERS",
      subtitle: "OVERHEAD & CONCEALED SYSTEMS",
      url: "/category/allied",
      buttonText: "Shop Showers",
      image: "/uploads/banner/1690439373_gfdsg.jpg",
      alt: "Pylon architectural shower column and modern bath interior",
    },
  ],
  about: {
    title1: "Some Words About Pylon Industries",
    title2: "Pylon Bath Fittings",
    subtitle: "EXPLORING THE QUALITY WAYS THROUGH DESIGN.",
    shortDescription:
      "Pylon Industries engineers luxury solid-brass faucets, showers, SS-304 accessories, and architectural floor drainers blending hydraulic performance with enduring style.",
    experienceYears: "15+",
    experienceLabel1: "WORKING",
    experienceLabel2: "EXPERIENCE",
    experienceImage: "/uploads/catalogue-2026/foundry-clean.jpg",
    galleryImages: [
      "/uploads/catalogue-2026/hero-kubix.jpeg",
      "/uploads/catalogue-2026/hero-cuba.jpeg",
      "/uploads/catalogue-2026/hero-kia.jpeg",
    ],
  },
  extra: {},
  seo: null,
  achievements: [
    { _id: "a1", number: 5000, suffix: "+", title: "Five Star Ratings" },
    { _id: "a2", number: 15000, suffix: "+", title: "Happy Customers" },
    { _id: "a3", number: 2000, suffix: "+", title: "Dealers Across India" },
    { _id: "a4", number: 250, suffix: "+", title: "Precision Bath Fittings" },
  ],
  processSteps: [],
  testimonials: [],
  blogs: [],
  featuredSubcategories: [],
  featuredProducts: [],
  categories: [],
};

function pickShowcaseProducts(allProducts = [], categories = [], perCategory = 5) {
  const byCategory = new Map(categories.map((c) => [c.slug, []]));
  const seenImages = new Set();

  // Prefer crisp isolated studio images in /uploads/product/ first so carousel cutouts float cleanly on white
  const ordered = [...allProducts].sort((a, b) => {
    const aIsStudio = String(a.image || "").startsWith("/uploads/product/") ? 0 : 1;
    const bIsStudio = String(b.image || "").startsWith("/uploads/product/") ? 0 : 1;
    return aIsStudio - bIsStudio;
  });

  for (const prod of ordered) {
    const catSlug = prod?.category?.slug;
    if (!catSlug || !byCategory.has(catSlug)) continue;
    const bucket = byCategory.get(catSlug);
    if (bucket.length >= perCategory) continue;
    if (!prod.image || seenImages.has(prod.image)) continue;
    seenImages.add(prod.image);
    bucket.push(prod);
  }

  // Round-robin interleave so "All" view displays varied categories side-by-side
  const result = [];
  for (let round = 0; round < perCategory; round++) {
    for (const cat of categories) {
      const bucket = byCategory.get(cat.slug) || [];
      if (bucket[round]) result.push(bucket[round]);
    }
  }
  return result;
}

export const getHomePageData = cache(async () => {
  if (!isDbConfigured()) {
    return DEFAULT_HOME_DATA;
  }

  try {
    await connectDB();
    const [
      banners,
      about,
      extra,
      seo,
      achievements,
      processSteps,
      testimonials,
      blogs,
      categories,
      featuredSubcategories,
      allActiveProducts,
    ] = await Promise.all([
      Banner.find({ status: "active" }).sort({ sort: 1 }).lean(),
      HomeAbout.findOne().lean(),
      HomeExtra.findOne().lean(),
      HomeSeo.findOne({ pageSlug: "home" }).lean(),
      Achievement.find({ isActive: true }).sort({ sort: 1 }).lean(),
      ProcessStep.find({ isActive: true }).sort({ sort: 1 }).lean(),
      Testimonial.find({ isActive: true }).sort({ sort: 1 }).lean(),
      Blog.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(3).lean(),
      Category.find({ isActive: true }).sort({ sort: 1 }).lean(),
      Subcategory.find({ isActive: true })
        .populate("category", "name slug")
        .sort({ isFeatured: -1, isNew2026: -1, sort: 1 })
        .limit(12)
        .lean(),
      Product.find({ isActive: true, image: { $ne: "" } })
        .populate("category", "name slug")
        .populate("subcategory", "name slug")
        .sort({ isFeatured: -1, sort: 1, legacyId: 1 })
        .select("name slug sku category subcategory material finish description image isFeatured isNew2026 mrp showMrp")
        .lean(),
    ]);

    const featuredProducts = pickShowcaseProducts(allActiveProducts, categories, 5);

    return serialize({
      banners: banners?.length ? banners : DEFAULT_HOME_DATA.banners,
      about: about || DEFAULT_HOME_DATA.about,
      extra,
      seo,
      achievements: achievements?.length ? achievements : DEFAULT_HOME_DATA.achievements,
      processSteps,
      testimonials,
      blogs,
      categories,
      featuredSubcategories,
      featuredProducts,
    });
  } catch {
    return DEFAULT_HOME_DATA;
  }
});

export const getPageBanner = cache(async (pageKey) => {
  if (!isDbConfigured()) return null;
  try {
    await connectDB();
    const doc = await PageBanner.findOne({ pageKey, isActive: true }).lean();
    return serialize(doc);
  } catch (err) {
    console.error("[getPageBanner]", pageKey, err?.message || err);
    return null;
  }
});

export const getAllActiveProducts = cache(async () => {
  if (!isDbConfigured()) return [];
  try {
    await connectDB();
    const products = await Product.find({ isActive: true })
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .sort({ isNew2026: -1, sort: 1, name: 1 })
      .lean();
    return serialize(products);
  } catch {
    return [];
  }
});

export const getCategoryWithProducts = cache(async (slug) => {
  if (!isDbConfigured()) return null;
  try {
    await connectDB();
    const category = await Category.findOne({ slug, isActive: true }).lean();
    if (!category) return null;

    const [subcategories, products] = await Promise.all([
      Subcategory.find({ category: category._id, isActive: true })
        .populate("category", "name slug")
        .sort({ sort: 1, name: 1 })
        .lean(),
      Product.find({ category: category._id, isActive: true })
        .populate("category", "name slug")
        .populate("subcategory", "name slug")
        .sort({ sort: 1, name: 1 })
        .lean(),
    ]);

    return serialize({ category, subcategories, products });
  } catch (err) {
    console.error("[getCategoryWithProducts]", slug, err?.message || err);
    return null;
  }
});

export const getSubcategoryWithProducts = cache(async (slug) => {
  if (!isDbConfigured()) return null;
  try {
    await connectDB();
    const subcategory = await Subcategory.findOne({ slug, isActive: true })
      .populate("category", "name slug")
      .lean();
    if (!subcategory) return null;

    const products = await Product.find({ subcategory: subcategory._id, isActive: true })
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .sort({ sort: 1, name: 1 })
      .lean();

    return serialize({ subcategory, products });
  } catch (err) {
    console.error("[getSubcategoryWithProducts]", slug, err?.message || err);
    return null;
  }
});

export const getProductBySlug = cache(async (slug) => {
  if (!isDbConfigured()) return null;
  try {
    await connectDB();
    const product = await Product.findOne({ slug, isActive: true })
      .populate("category", "name slug")
      .populate("subcategory", "name slug tagline")
      .lean();
    if (!product) return null;

    let related = await Product.find({
      _id: { $ne: product._id },
      isActive: true,
      ...(product.subcategory?._id
        ? { subcategory: product.subcategory._id }
        : { category: product.category?._id }),
    })
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .sort({ sort: 1, name: 1 })
      .limit(10)
      .lean();

    if (related.length < 6 && product.category?._id) {
      const existingIds = [product._id, ...related.map((r) => r._id)];
      const fallback = await Product.find({
        _id: { $nin: existingIds },
        isActive: true,
        category: product.category._id,
      })
        .populate("category", "name slug")
        .populate("subcategory", "name slug")
        .sort({ sort: 1, name: 1 })
        .limit(10 - related.length)
        .lean();
      related = [...related, ...fallback];
    }

    return serialize({ product, related });
  } catch (err) {
    console.error("[getProductBySlug]", slug, err?.message || err);
    return null;
  }
});

const LEGACY_PATH_REDIRECTS = {
  "/product-detail/sandwhich-(4-inch-%c3%83%e2%80%94-4-inch-)": "/product-detail/sandwich-4-inch-x-inch",
  "/product-detail/sandwhich-(6-inch-%c3%83%e2%80%94-6-inch-)": "/product-detail/sandwich-6-inch-x-inch",
  "/product-detail/sandwhich-(8-inch-%c3%83%e2%80%94-8-inch-)": "/product-detail/sandwich-8-inch-x-inch",
  "/product-detail/sandwhich-(4-inch-\u00e3\u2014-4-inch-)": "/product-detail/sandwich-4-inch-x-inch",
  "/product-detail/sandwhich-(6-inch-\u00e3\u2014-6-inch-)": "/product-detail/sandwich-6-inch-x-inch",
  "/product-detail/sandwhich-(8-inch-\u00e3\u2014-8-inch-)": "/product-detail/sandwich-8-inch-x-inch",
  "/product-detail/4-way-(40mm)-high-flow-single-lever-divertor-body": "/product-detail/4-way-40mm-high-flow-single-lever-divertor-body",
  "/product-detail/4-way-(46mm)-high-flow-single-lever-divertor-body": "/product-detail/4-way-46mm-high-flow-single-lever-divertor-body",
  "/product-detail/4-way-(46mm)push-button-high-flow-single-lever-divertor-body": "/product-detail/4-way-46mm-push-button-high-flow-single-lever-divertor-body",
  "/product-detail/8005-round-grating-4-inch--5-inch": "/product-detail/8005-round-grating-4-inch-5-inch",
  "/product-detail/8006-round-grating-4-inch--5-inch-with-hole": "/product-detail/8006-round-grating-4-inch-5-inch-with-hole",
  "/product-detail/high-flow-flush-cock-(quarter-turn)": "/product-detail/high-flow-flush-cock-quarter-turn",
  "/product-detail/8017-straight-jet-spray-(brass)": "/product-detail/8017-straight-jet-spray-brass",
  "/product-detail/8018-american-jet-spray-(brass)": "/product-detail/8018-american-jet-spray-brass",
  "/product-detail/8019-multi-jet-spray-(brass)": "/product-detail/8019-multi-jet-spray-brass",
  "/product-detail/9206-wall-flange-(brass)": "/product-detail/9206-wall-flange-brass",
};

export const getRedirectForPath = cache(async (pathname) => {
  const candidates = new Set();
  const raw = String(pathname || "").trim();
  if (raw) {
    candidates.add(raw);
    candidates.add(raw.toLowerCase());
  }
  try {
    const decoded = decodeURIComponent(raw);
    if (decoded) {
      candidates.add(decoded);
      candidates.add(decoded.toLowerCase());
    }
  } catch {
    // ignore malformed percent encoding
  }

  if (isDbConfigured()) {
    try {
      await connectDB();
      const doc = await Redirect.findOne({ from: { $in: [...candidates] }, isActive: true }).lean();
      if (doc) return serialize(doc);
    } catch (err) {
      console.error("[getRedirectForPath]", pathname, err?.message || err);
    }
  }

  for (const key of candidates) {
    if (LEGACY_PATH_REDIRECTS[key]) {
      return { from: key, to: LEGACY_PATH_REDIRECTS[key], type: 301 };
    }
  }
  return null;
});

export const getBlogsList = cache(async (page = 1, limit = 6) => {
  if (!isDbConfigured()) return { blogs: [], total: 0, totalPages: 1, recentBlogs: [] };
  try {
    await connectDB();
    const safePage = Math.max(1, Number(page) || 1);
    const [blogs, total, recentBlogs] = await Promise.all([
      Blog.find({ isPublished: true })
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip((safePage - 1) * limit)
        .limit(limit)
        .lean(),
      Blog.countDocuments({ isPublished: true }),
      Blog.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(5).lean(),
    ]);

    return serialize({
      blogs,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      recentBlogs,
    });
  } catch {
    return { blogs: [], total: 0, totalPages: 1, recentBlogs: [] };
  }
});

export const getBlogBySlug = cache(async (slug) => {
  if (!isDbConfigured()) return null;
  try {
    await connectDB();
    const blog = await Blog.findOne({ slug, isPublished: true }).lean();
    if (!blog) return null;

    const candidateBlogs = await Blog.find({
      _id: { $ne: blog._id },
      isPublished: true,
    })
      .sort({ publishedAt: -1 })
      .limit(20)
      .lean();

    const currentCat = (blog.category || "").toLowerCase();
    const currentTags = new Set((blog.tags || []).map((t) => String(t).toLowerCase()));
    const recentBlogs = [...candidateBlogs]
      .sort((a, b) => {
        const aScore =
          ((a.category || "").toLowerCase() === currentCat && currentCat ? 2 : 0) +
          ((a.tags || []).some((t) => currentTags.has(String(t).toLowerCase())) ? 1 : 0);
        const bScore =
          ((b.category || "").toLowerCase() === currentCat && currentCat ? 2 : 0) +
          ((b.tags || []).some((t) => currentTags.has(String(t).toLowerCase())) ? 1 : 0);
        return bScore - aScore;
      })
      .slice(0, 5);

    return serialize({ blog, recentBlogs });
  } catch (err) {
    console.error("[getBlogBySlug]", slug, err?.message || err);
    return null;
  }
});

export const getContactPageData = cache(async () => {
  if (!isDbConfigured()) return null;
  try {
    await connectDB();
    const doc = await ContactPage.findOne().lean();
    return serialize(doc);
  } catch (err) {
    console.error("[getContactPageData]", err?.message || err);
    return null;
  }
});
