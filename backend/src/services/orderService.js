import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { getStripeClient } from "../config/stripe.js";
import AppError from "../utils/AppError.js";

const RESERVATION_DURATION_MS = 15 * 60 * 1000;

function serializeOrder(order) {
  return {
    id: order.id,
    items: order.items.map((item) => ({
      productId: item.productId.toString(),
      name: item.name,
      quantity: item.quantity,
      unitAmount: item.unitAmount,
      originalUnitAmount: item.originalUnitAmount,
    })),
    amount: order.amount,
    currency: order.currency.toUpperCase(),
    status: order.status,
    paymentException: order.paymentException,
    expiresAt: order.expiresAt,
    createdAt: order.createdAt,
  };
}

async function releaseInventory(orderId) {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order || order.status !== "pending") return;

      for (const item of order.items) {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: item.quantity } },
          { session },
        );
      }

      order.status = "cancelled";
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }
}

async function processSucceededPayment(paymentIntent) {
  const orderId = paymentIntent.metadata?.orderId;
  if (!orderId) {
    console.error(`Stripe payment ${paymentIntent.id} has no orderId metadata`);
    return;
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      if (!mongoose.isValidObjectId(orderId)) {
        console.error(`Stripe payment ${paymentIntent.id} has an invalid orderId`);
        return;
      }
      const order = await Order.findById(orderId).session(session);
      if (!order) {
        console.error(`Stripe payment ${paymentIntent.id} references missing order ${orderId}`);
        return;
      }
      const paymentMatchesOrder = (!order.paymentIntentId || order.paymentIntentId === paymentIntent.id)
        && (paymentIntent.amount_received ?? paymentIntent.amount) === order.amount
        && paymentIntent.currency?.toLowerCase() === order.currency;
      if (!paymentMatchesOrder) {
        console.error(`Stripe payment ${paymentIntent.id} does not match order ${order.id}`);
        if (order.status === "pending") {
          for (const item of order.items) {
            await Product.updateOne(
              { _id: item.productId },
              { $inc: { stock: item.quantity } },
              { session },
            );
          }
          order.status = "cancelled";
        }
        if (order.status === "cancelled") {
          order.paymentException = "manual_review";
          await order.save({ session });
        }
        return;
      }
      if (order.status === "cancelled") {
        order.paymentException = "manual_review";
        await order.save({ session });
        return;
      }
      if (order.status !== "pending") return;

      if (order.expiresAt <= new Date()) {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.productId },
            { $inc: { stock: item.quantity } },
            { session },
          );
        }
        order.status = "cancelled";
        order.paymentException = "manual_review";
      } else {
        order.status = "confirmed";
        const cart = await Cart.findOne({ user: order.user }).session(session);
        const cartMatchesOrder = cart
          && cart.items.length === order.items.length
          && order.items.every((orderItem) => cart.items.some(
            (cartItem) => cartItem.product.toString() === orderItem.productId.toString()
              && cartItem.quantity === orderItem.quantity,
          ));
        if (cartMatchesOrder) {
          cart.items = [];
          await cart.save({ session });
        }
      }

      if (!order.paymentIntentId) order.paymentIntentId = paymentIntent.id;
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }
}

const orderService = {
  async createCheckout(userId, checkoutKey) {
    const unresolvedPayment = await Order.findOne({
      user: userId,
      paymentException: "manual_review",
    });
    if (unresolvedPayment) {
      throw new AppError(409, "A previous payment requires review. Contact support before starting another checkout.");
    }

    const existing = await Order.findOne({ user: userId, checkoutKey });
    if (existing && (existing.status !== "pending" || existing.expiresAt <= new Date())) {
      throw new AppError(409, "This checkout session is no longer available. Start checkout again.");
    }

    let activeOrder = existing || await Order.findOne({ user: userId, status: "pending" });
    if (activeOrder && activeOrder.expiresAt <= new Date() && !existing) {
      await orderService.expirePendingCheckouts();
      const latePayment = await Order.findOne({
        user: userId,
        paymentException: "manual_review",
      });
      if (latePayment) {
        throw new AppError(409, "A previous payment requires review. Contact support before starting another checkout.");
      }
      activeOrder = await Order.findOne({ user: userId, status: "pending" });
    }
    if (activeOrder) {
      if (!activeOrder.paymentIntentId || activeOrder.expiresAt <= new Date()) {
        throw new AppError(409, "A checkout session is already being created. Please try again.");
      }
      const paymentIntent = await getStripeClient().paymentIntents.retrieve(activeOrder.paymentIntentId);
      return {
        order: serializeOrder(activeOrder),
        clientSecret: paymentIntent.client_secret,
      };
    }

    const session = await mongoose.startSession();
    let order;
    try {
      await session.withTransaction(async () => {
        const cart = await Cart.findOne({ user: userId }).session(session);
        if (!cart?.items.length) throw new AppError(400, "Your cart is empty");

        const orderItems = [];
        for (const cartItem of cart.items) {
          const product = await Product.findOneAndUpdate(
            {
              _id: cartItem.product,
              active: { $ne: false },
              stock: { $gte: cartItem.quantity },
            },
            { $inc: { stock: -cartItem.quantity } },
            { returnDocument: "after", session },
          );
          if (!product) throw new AppError(409, "A cart item is unavailable or has insufficient stock");
          if ((product.currency || "USD").toUpperCase() !== "USD") {
            throw new AppError(409, "Checkout currently supports USD products only");
          }

          const discountedPrice = Number(
            (product.price * (1 - (product.discountPercentage || 0) / 100)).toFixed(2),
          );
          const unitAmount = Math.round(discountedPrice * 100);
          const originalUnitAmount = Math.round(Number(product.price.toFixed(2)) * 100);
          if (unitAmount < 1) throw new AppError(409, `${product.name} has an invalid checkout price`);
          orderItems.push({
            productId: product._id,
            name: product.name,
            quantity: cartItem.quantity,
            unitAmount,
            originalUnitAmount,
          });
        }

        const amount = orderItems.reduce((sum, item) => sum + item.unitAmount * item.quantity, 0);
        if (!Number.isSafeInteger(amount) || amount < 1) {
          throw new AppError(409, "The cart total is not valid for payment");
        }

        [order] = await Order.create(
          [{
            user: userId,
            checkoutKey,
            items: orderItems,
            amount,
            currency: "usd",
            expiresAt: new Date(Date.now() + RESERVATION_DURATION_MS),
          }],
          { session },
        );
      });
    } catch (error) {
      if (error.code === 11000) {
        const activeOrder = await Order.findOne({ user: userId, status: "pending" });
        if (activeOrder?.paymentIntentId && activeOrder.expiresAt > new Date()) {
          const paymentIntent = await getStripeClient().paymentIntents.retrieve(activeOrder.paymentIntentId);
          return {
            order: serializeOrder(activeOrder),
            clientSecret: paymentIntent.client_secret,
          };
        }
        throw new AppError(409, "A checkout session is already being created. Please try again.");
      }
      throw error;
    } finally {
      await session.endSession();
    }

    let paymentIntent;
    try {
      paymentIntent = await getStripeClient().paymentIntents.create(
        {
          amount: order.amount,
          currency: order.currency,
          automatic_payment_methods: { enabled: true },
          metadata: { orderId: order.id },
        },
        { idempotencyKey: `order:${order.id}` },
      );
      order.paymentIntentId = paymentIntent.id;
      await order.save();
    } catch (error) {
      await releaseInventory(order._id);
      throw error;
    }

    return { order: serializeOrder(order), clientSecret: paymentIntent.client_secret };
  },

  async getById(orderId, userId) {
    const order = await Order.findOne({ _id: orderId, user: userId });
    if (!order) throw new AppError(404, "Order not found");
    return serializeOrder(order);
  },

  async handleStripeEvent(event) {
    if (event.type === "payment_intent.succeeded") {
      await processSucceededPayment(event.data.object);
      return;
    }
    if (event.type === "payment_intent.canceled") {
      const paymentIntent = event.data.object;
      const orderId = paymentIntent.metadata?.orderId;
      if (!orderId) {
        console.error(`Stripe payment ${paymentIntent.id} has no orderId metadata`);
        return;
      }
      if (!mongoose.isValidObjectId(orderId)) {
        console.error(`Stripe payment ${paymentIntent.id} has an invalid orderId`);
        return;
      }
      const order = await Order.findById(orderId).select("paymentIntentId");
      if (!order || (order.paymentIntentId && order.paymentIntentId !== paymentIntent.id)) return;
      await releaseInventory(orderId);
    }
  },

  async expirePendingCheckouts() {
    const candidates = await Order.find({
      status: "pending",
      expiresAt: { $lte: new Date() },
    }).select("_id paymentIntentId");

    for (const order of candidates) {
      try {
        if (!order.paymentIntentId) {
          await releaseInventory(order._id);
          continue;
        }

        const stripe = getStripeClient();
        let intent = await stripe.paymentIntents.retrieve(order.paymentIntentId);
        if (intent.status === "succeeded") {
          await processSucceededPayment(intent);
        } else {
          if (intent.status !== "canceled") {
            intent = await stripe.paymentIntents.cancel(order.paymentIntentId);
          }
          if (intent.status === "canceled") await releaseInventory(order._id);
        }
      } catch (error) {
        console.error(`Could not expire checkout ${order.id}:`, error);
      }
    }
  },
};

export default orderService;
