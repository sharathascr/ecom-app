import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import AppError from "../utils/AppError.js";
import productService from "./productService.js";

function calculateTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const originalTotal = items.reduce((sum, item) => sum + item.originalLineTotal, 0);
  return {
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: Number(subtotal.toFixed(2)),
    originalTotal: Number(originalTotal.toFixed(2)),
    discountTotal: Number((originalTotal - subtotal).toFixed(2)),
  };
}

async function formatCart(userId) {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  const items = (cart?.items || [])
    .filter((item) => item.product && item.product.active !== false)
    .map((item) => {
      const originalLineTotal = Number((item.product.price * item.quantity).toFixed(2));
      const lineTotal = Number(
        (item.product.price * (1 - (item.product.discountPercentage || 0) / 100) * item.quantity).toFixed(2),
      );
      return {
        product: productService.serializeProduct(item.product),
        quantity: item.quantity,
        originalLineTotal,
        discountTotal: Number((originalLineTotal - lineTotal).toFixed(2)),
        lineTotal,
      };
    });

  return {
    items,
    ...calculateTotals(items),
  };
}

const cartService = {
  async get(userId) {
    return formatCart(userId);
  },

  async add(userId, { productId, quantity }) {
    const product = await productService.getById(productId);
    const productDocument = await Product.findById(product._id);
    if (!productDocument || productDocument.stock < quantity) {
      throw new AppError(409, "Requested quantity is not available");
    }

    const cart = await Cart.findOneAndUpdate(
      { user: userId },
      { $setOnInsert: { user: userId } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
    const existing = cart.items.find((item) => item.product.toString() === product._id);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (nextQuantity > productDocument.stock) {
      throw new AppError(409, "Requested quantity exceeds available stock");
    }

    if (existing) existing.quantity = nextQuantity;
    else cart.items.push({ product: productDocument._id, quantity });
    await cart.save();
    return formatCart(userId);
  },

  async merge(userId, guestItems) {
    const cart = await Cart.findOneAndUpdate(
      { user: userId },
      { $setOnInsert: { user: userId } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
    const merged = new Map(
      cart.items.map((item) => [item.product.toString(), { product: item.product, quantity: item.quantity }]),
    );

    for (const guestItem of guestItems) {
      const product = await productService.getById(guestItem.productId);
      const productDocument = await Product.findById(product._id);
      if (!productDocument) throw new AppError(409, "A cart product is no longer available");
      const key = productDocument._id.toString();
      const quantity = (merged.get(key)?.quantity || 0) + guestItem.quantity;
      if (quantity > productDocument.stock) {
        throw new AppError(409, `Not enough stock for ${productDocument.name}`);
      }
      merged.set(key, { product: productDocument._id, quantity });
    }

    cart.items = [...merged.values()];
    await cart.save();
    return formatCart(userId);
  },

  async update(userId, productId, quantity) {
    const product = await productService.getById(productId);
    const productDocument = await Product.findById(product._id);
    if (!productDocument || quantity > productDocument.stock) {
      throw new AppError(409, "Requested quantity is not available");
    }

    const cart = await Cart.findOne({ user: userId });
    const item = cart?.items.find((entry) => entry.product.toString() === product._id);
    if (!item) throw new AppError(404, "Product is not in the cart");
    item.quantity = quantity;
    await cart.save();
    return formatCart(userId);
  },

  async remove(userId, productId) {
    const product = await productService.getById(productId, { includeInactive: true });
    const cart = await Cart.findOne({ user: userId });
    if (!cart) throw new AppError(404, "Cart not found");
    const originalLength = cart.items.length;
    cart.items = cart.items.filter((item) => item.product.toString() !== product._id);
    if (cart.items.length === originalLength) throw new AppError(404, "Product is not in the cart");
    await cart.save();
    return formatCart(userId);
  },

  async clear(userId) {
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: [] }, $setOnInsert: { user: userId } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
    return formatCart(userId);
  },
};

export default cartService;
