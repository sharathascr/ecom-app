import mongoose from "mongoose";
import Product from "../models/Product.js";
import AppError from "../utils/AppError.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeProduct(product) {
  const value = product.toObject ? product.toObject() : product;
  const legacyId = value.legacyId;
  const id = legacyId && /^\d+$/.test(legacyId) ? Number(legacyId) : legacyId || String(value._id);
  return { ...value, id, _id: String(value._id) };
}

function productIdQuery(id) {
  if (mongoose.isValidObjectId(id)) return { _id: id };
  return { legacyId: String(id) };
}

const productService = {
  async list(query) {
    const filter = { active: { $ne: false } };
    if (query.category) filter.category = new RegExp(`^${escapeRegex(query.category)}$`, "i");
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filter.price = {};
      if (query.minPrice !== undefined) filter.price.$gte = query.minPrice;
      if (query.maxPrice !== undefined) filter.price.$lte = query.maxPrice;
    }
    if (query.search) {
      const pattern = new RegExp(escapeRegex(query.search), "i");
      filter.$or = [
        { name: pattern },
        { description: pattern },
        { brand: pattern },
        { tags: pattern },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ [query.sortBy]: query.order === "asc" ? 1 : -1, _id: 1 })
        .skip(skip)
        .limit(query.limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return {
      products: products.map(serializeProduct),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  },

  async getById(id, { includeInactive = false } = {}) {
    const filter = productIdQuery(id);
    if (!includeInactive) filter.active = { $ne: false };
    const product = await Product.findOne(filter);
    if (!product) throw new AppError(404, "Product not found");
    return serializeProduct(product);
  },

  async create(data) {
    const product = await Product.create(data);
    return serializeProduct(product);
  },

  async update(id, changes) {
    const product = await Product.findOneAndUpdate(
      productIdQuery(id),
      { $set: changes },
      { returnDocument: "after", runValidators: true },
    );
    if (!product) throw new AppError(404, "Product not found");
    return serializeProduct(product);
  },

  async remove(id) {
    const product = await Product.findOneAndDelete(productIdQuery(id));
    if (!product) throw new AppError(404, "Product not found");
  },

  serializeProduct,
  productIdQuery,
};

export default productService;
