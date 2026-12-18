import Stripe from "stripe";
import { getEnv } from "./env.js";
import AppError from "../utils/AppError.js";

let stripe;
let configuredSecret;

export function getStripeClient() {
  const { stripeSecretKey } = getEnv();
  if (!stripeSecretKey) {
    throw new AppError(503, "Online payments are not configured");
  }
  if (!stripe || configuredSecret !== stripeSecretKey) {
    stripe = new Stripe(stripeSecretKey);
    configuredSecret = stripeSecretKey;
  }
  return stripe;
}
