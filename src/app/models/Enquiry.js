import mongoose from "mongoose";

const EnquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    companyName: { type: String, default: "", trim: true },
    city: { type: String, default: "", trim: true },
    enquiryType: {
      type: String,
      enum: ["general", "product", "dealer", "project", "footer"],
      default: "general",
    },
    categoryName: { type: String, default: "" },
    collectionName: { type: String, default: "" },
    productName: { type: String, default: "" },
    productSku: { type: String, default: "" },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    quantity: { type: String, default: "" },
    message: { type: String, default: "" },
    sourcePage: { type: String, default: "" },
    status: {
      type: String,
      enum: ["new", "replied", "closed"],
      default: "new",
      index: true,
    },
    isRead: { type: Boolean, default: false },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Enquiry || mongoose.model("Enquiry", EnquirySchema);
