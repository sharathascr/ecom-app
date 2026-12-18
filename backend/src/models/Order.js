import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    checkoutKey: { type: String, required: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, required: true },
        name: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitAmount: { type: Number, required: true, min: 0 },
        originalUnitAmount: { type: Number, required: true, min: 0 },
      },
    ],
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, enum: ["usd"], default: "usd", required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
      required: true,
    },
    paymentException: { type: String, enum: ["manual_review"], default: undefined },
    paymentIntentId: { type: String, unique: true, sparse: true },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

orderSchema.index({ user: 1, checkoutKey: 1 }, { unique: true });
orderSchema.index(
  { user: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } },
);

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
