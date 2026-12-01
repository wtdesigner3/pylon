import { connectDB } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import Banner from "@/app/models/Banner";
import Category from "@/app/models/Category";
import Subcategory from "@/app/models/Subcategory";
import Product from "@/app/models/Product";
import Blog from "@/app/models/Blog";
import Enquiry from "@/app/models/Enquiry";
import Testimonial from "@/app/models/Testimonial";
import User from "@/app/models/User";
import { jsonError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = await requireAuth(request);
  if (error) return error;

  try {
    await connectDB();
    const [
      banners,
      categories,
      subcategories,
      products,
      blogs,
      enquiries,
      unreadEnquiries,
      testimonials,
      users,
      recentEnquiries,
    ] = await Promise.all([
      Banner.countDocuments(),
      Category.countDocuments(),
      Subcategory.countDocuments(),
      Product.countDocuments(),
      Blog.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "new" }),
      Testimonial.countDocuments(),
      User.countDocuments(),
      Enquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
    ]);

    return Response.json({
      success: true,
      stats: {
        banners,
        categories,
        subcategories,
        products,
        blogs,
        enquiries,
        unreadEnquiries,
        testimonials,
        users,
      },
      recentEnquiries: recentEnquiries.map((e) => ({ ...e, _id: e._id.toString() })),
    });
  } catch (err) {
    return jsonError(err.message || "Failed to load dashboard stats", 500);
  }
}
