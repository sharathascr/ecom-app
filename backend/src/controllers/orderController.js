import { getEnv } from "../config/env.js";
import orderService from "../services/orderService.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import { success } from "../utils/response.js";
import { getStripeClient } from "../config/stripe.js";

export const createCheckout = asyncHandler(async (req, res) => {
  const result = await orderService.createCheckout(req.user.id, req.validated.body.checkoutKey);
  return success(res, 201, "Checkout session created", result);
});

export const getOrder = asyncHandler(async (req, res) =>
  success(res, 200, "Order retrieved successfully", await orderService.getById(req.params.orderId, req.user.id)),
);

export const stripeWebhook = asyncHandler(async (req, res) => {
  const { stripeWebhookSecret } = getEnv();
  if (!stripeWebhookSecret) throw new AppError(503, "Payment webhook is not configured");

  const stripe = getStripeClient();
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.get("stripe-signature"),
      stripeWebhookSecret,
    );
  } catch (error) {
    throw new AppError(400, `Invalid Stripe webhook signature: ${error.message}`);
  }

  await orderService.handleStripeEvent(event);
  return res.status(200).json({ received: true });
});
