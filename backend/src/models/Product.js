import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    legacyId: { type: String, unique: true, sparse: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD", uppercase: true, minlength: 3, maxlength: 3 },
    brand: { type: String, default: "", trim: true, maxlength: 100 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0, validate: Number.isInteger },
    discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
    image: { type: String, default: "" },
    images: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

productSchema.index({ category: 1, active: 1 });
productSchema.index({ price: 1, active: 1 });
productSchema.index({ name: "text", description: "text", brand: "text", tags: "text" });

export default mongoose.models.Product || mongoose.model("Product", productSchema);
