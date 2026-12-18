import bcrypt from "bcrypt";
import { Buffer } from "node:buffer";
import mongoose from "mongoose";
import process from "node:process";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../src/app.js";
import Cart from "../src/models/Cart.js";
import Order from "../src/models/Order.js";
import Product from "../src/models/Product.js";
import User from "../src/models/User.js";
import orderService from "../src/services/orderService.js";

const { stripeMock } = vi.hoisted(() => ({
  stripeMock: {
    paymentIntents: {
      create: vi.fn(),
      retrieve: vi.fn(),
      cancel: vi.fn(),
    },
    webhooks: { constructEvent: vi.fn() },
  },
}));

vi.mock("../src/config/stripe.js", () => ({
  getStripeClient: () => stripeMock,
}));

process.env.NODE_ENV = "test";
process.env.JWT_ACCESS_SECRET = "test-access-secret-that-is-long-enough-123456";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-that-is-long-enough-123456";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_secret";

const app = createApp();
let mongo;
let adminToken;
let customerToken;
let customer;
let product;

async function register(email = "customer@example.com") {
  return request(app).post("/api/v1/auth/register").send({
    name: "Test Customer",
    email,
    password: "StrongPass123",
    confirmPassword: "StrongPass123",
  });
}

async function createProduct(overrides = {}) {
  return Product.create({
    name: "Test Headphones",
    description: "Wireless audio",
    category: "Electronics",
    price: 100,
    stock: 5,
    discountPercentage: 10,
    ...overrides,
  });
}

beforeAll(async () => {
  mongo = await MongoMemoryReplSet.create({
    binary: { version: "7.0.14" },
    replSet: { count: 1 },
  });
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await Promise.all([Cart.deleteMany({}), Order.deleteMany({}), Product.deleteMany({}), User.deleteMany({})]);
  stripeMock.paymentIntents.create.mockReset().mockResolvedValue({
    id: "pi_test_order",
    client_secret: "pi_test_order_secret",
    status: "requires_payment_method",
  });
  stripeMock.paymentIntents.retrieve.mockReset().mockResolvedValue({
    id: "pi_test_order",
    client_secret: "pi_test_order_secret",
    status: "requires_payment_method",
    metadata: {},
  });
  stripeMock.paymentIntents.cancel.mockReset().mockResolvedValue({
    id: "pi_test_order",
    status: "canceled",
    metadata: {},
  });
  stripeMock.webhooks.constructEvent.mockReset();

  const admin = await User.create({
    name: "Test Admin",
    email: "admin@example.com",
    passwordHash: await bcrypt.hash("AdminPass123", 4),
    role: "admin",
  });
  customer = await User.create({
    name: "Test Customer",
    email: "stored-customer@example.com",
    passwordHash: await bcrypt.hash("CustomerPass123", 4),
  });
  const jwt = await import("jsonwebtoken");
  adminToken = jwt.default.sign(
    { sub: admin.id, role: "admin", type: "access", tokenVersion: 0 },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m", issuer: "ecom-app" },
  );
  customerToken = jwt.default.sign(
    { sub: customer.id, role: "customer", type: "access", tokenVersion: 0 },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m", issuer: "ecom-app" },
  );
  product = await createProduct();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

describe("authentication", () => {
  it("registers customers and never returns their password hash", async () => {
    const response = await register();
    expect(response.status).toBe(201);
    expect(response.body.data.user.email).toBe("customer@example.com");
    expect(response.body.data.accessToken).toBeTruthy();
    expect(response.body.data.user.passwordHash).toBeUndefined();
  });

  it("rejects duplicate and invalid registration", async () => {
    await register();
    const duplicate = await register();
    expect(duplicate.status).toBe(409);

    const invalid = await request(app).post("/api/v1/auth/register").send({ email: "bad" });
    expect(invalid.status).toBe(422);
  });

  it("authenticates, returns profile and rejects invalid credentials or tokens", async () => {
    await register();
    const login = await request(app).post("/api/v1/auth/login").send({
      email: "customer@example.com",
      password: "StrongPass123",
    });
    expect(login.status).toBe(200);
    const refreshed = await request(app).post("/api/v1/auth/refresh").send({
      refreshToken: login.body.data.refreshToken,
    });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.accessToken).toBeTruthy();

    const profile = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${login.body.data.accessToken}`);
    expect(profile.body.data.email).toBe("customer@example.com");

    const badLogin = await request(app).post("/api/v1/auth/login").send({
      email: "customer@example.com",
      password: "wrong",
    });
    expect(badLogin.status).toBe(401);

    const invalidToken = await request(app).get("/api/v1/auth/me").set("Authorization", "Bearer invalid");
    expect(invalidToken.status).toBe(401);
  });

  it("updates profile and changes password while invalidating previous tokens", async () => {
    const login = await request(app).post("/api/v1/auth/login").send({
      email: "stored-customer@example.com",
      password: "CustomerPass123",
    });
    const token = login.body.data.accessToken;

    const updated = await request(app).patch("/api/v1/auth/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Updated Customer" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.name).toBe("Updated Customer");

    const changed = await request(app).patch("/api/v1/auth/password")
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPassword: "CustomerPass123", newPassword: "NewCustomer456" });
    expect(changed.status).toBe(200);

    const oldTokenProfile = await request(app).get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${token}`);
    expect(oldTokenProfile.status).toBe(401);

    const newPasswordLogin = await request(app).post("/api/v1/auth/login")
      .send({ email: "stored-customer@example.com", password: "NewCustomer456" });
    expect(newPasswordLogin.status).toBe(200);
  });

  it("revokes all tokens on logout", async () => {
    const logout = await request(app).post("/api/v1/auth/logout")
      .set("Authorization", `Bearer ${customerToken}`);
    expect(logout.status).toBe(200);

    const profile = await request(app).get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${customerToken}`);
    expect(profile.status).toBe(401);
  });
});

describe("products", () => {
  it("searches, filters, sorts, and paginates results", async () => {
    await createProduct({ name: "Budget Mouse", category: "Accessories", price: 20 });
    const response = await request(app).get("/api/v1/products")
      .query({ search: "headphones", category: "electronics", minPrice: 50, maxPrice: 150, page: 1, limit: 1 });
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.meta).toMatchObject({ page: 1, limit: 1, total: 1, totalPages: 1 });
  });

  it("filters and sorts catalog items by their discounted price", async () => {
    const discounted = await createProduct({
      name: "Discounted Speaker",
      price: 200,
      discountPercentage: 50,
    });
    await createProduct({
      name: "Regular Speaker",
      price: 105,
      discountPercentage: 0,
    });

    const response = await request(app).get("/api/v1/products")
      .query({ minPrice: 100, maxPrice: 100, sortBy: "price", order: "asc" });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]._id).toBe(String(discounted._id));
  });

  it("includes imported products without an active flag", async () => {
    const imported = await Product.collection.insertOne({
      name: "Imported Product",
      category: "Imported",
      price: 25,
    });

    const list = await request(app).get("/api/v1/products");
    expect(list.body.data.some((item) => item._id === String(imported.insertedId))).toBe(true);

    const detail = await request(app).get(`/api/v1/products/${imported.insertedId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.name).toBe("Imported Product");

    const categories = await request(app).get("/api/v1/products/categories");
    expect(categories.body.data).toContain("Imported");
  });

  it("rejects invalid pagination and restricts writes to admins", async () => {
    const invalid = await request(app).get("/api/v1/products").query({ page: 0 });
    expect(invalid.status).toBe(422);

    const denied = await request(app).post("/api/v1/products")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ name: "New Item", category: "Other", price: 1 });
    expect(denied.status).toBe(403);

    const created = await request(app).post("/api/v1/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Admin Item", category: "Other", price: 1 });
    expect(created.status).toBe(201);
  });

  it("returns product details and handles missing products", async () => {
    const found = await request(app).get(`/api/v1/products/${product.id}`);
    expect(found.status).toBe(200);
    expect(found.body.data.name).toBe("Test Headphones");

    const missing = await request(app).get(`/api/v1/products/${new mongoose.Types.ObjectId()}`);
    expect(missing.status).toBe(404);
  });

  it("allows administrators to update and delete products", async () => {
    const update = await request(app).patch(`/api/v1/products/${product.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ stock: 2 });
    expect(update.status).toBe(200);
    expect(update.body.data.stock).toBe(2);

    const remove = await request(app).delete(`/api/v1/products/${product.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(remove.status).toBe(204);
  });
});

describe("customer cart", () => {
  it("keeps imported products without an active flag visible in the cart", async () => {
    const imported = await Product.collection.insertOne({
      name: "Imported Cart Product",
      category: "Imported",
      price: 25,
      stock: 3,
      discountPercentage: 0,
    });

    const response = await request(app).post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: String(imported.insertedId), quantity: 1 });
    expect(response.status).toBe(200);
    expect(response.body.data.items).toHaveLength(1);
    expect(response.body.data.items[0].product.name).toBe("Imported Cart Product");
  });

    describe("Stripe checkout", () => {
      async function addItemToCart(quantity = 2) {
        await request(app).post("/api/v1/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({ productId: product.id, quantity })
          .expect(200);
      }

      async function createCheckout(checkoutKey = "f15f97cc-3a4d-45d0-b71d-10b4d15b7232") {
        return request(app).post("/api/v1/orders/checkout")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({ checkoutKey });
      }

      it("requires authentication and a valid idempotency key", async () => {
        const unauthorized = await request(app).post("/api/v1/orders/checkout")
          .send({ checkoutKey: "f15f97cc-3a4d-45d0-b71d-10b4d15b7232" });
        expect(unauthorized.status).toBe(401);

        const invalid = await createCheckout("not-a-uuid");
        expect(invalid.status).toBe(422);
      });

      it("reserves stock, snapshots discounted USD prices, and reuses an active checkout", async () => {
        await addItemToCart(2);
        const checkoutKey = "f15f97cc-3a4d-45d0-b71d-10b4d15b7232";
        const response = await createCheckout(checkoutKey);

        expect(response.status).toBe(201);
        expect(response.body.data.order).toMatchObject({
          amount: 18000,
          currency: "USD",
          status: "pending",
          items: [{ name: "Test Headphones", quantity: 2, unitAmount: 9000 }],
        });
        expect(response.body.data.clientSecret).toBe("pi_test_order_secret");
        expect((await Product.findById(product.id)).stock).toBe(3);
        expect(stripeMock.paymentIntents.create).toHaveBeenCalledWith(
          expect.objectContaining({ amount: 18000, currency: "usd" }),
          expect.objectContaining({ idempotencyKey: `order:${response.body.data.order.id}` }),
        );

        const repeated = await createCheckout("bd89b4ae-b05f-4f4f-909d-ddf41fb5670f");
        expect(repeated.status).toBe(201);
        expect(repeated.body.data.order.id).toBe(response.body.data.order.id);
        expect(stripeMock.paymentIntents.create).toHaveBeenCalledTimes(1);
        expect((await Product.findById(product.id)).stock).toBe(3);
      });

      it("confirms successful payments idempotently from verified Stripe webhooks", async () => {
        await addItemToCart();
        const response = await createCheckout();
        const orderId = response.body.data.order.id;
        const event = {
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: "pi_test_order",
              amount: 18000,
              amount_received: 18000,
              currency: "usd",
              metadata: { orderId },
            },
          },
        };
        stripeMock.webhooks.constructEvent.mockReturnValue(event);

        const webhook = () => request(app).post("/api/v1/orders/webhook")
          .set("Content-Type", "application/json")
          .set("stripe-signature", "test-signature")
          .send(Buffer.from("{}"));
        expect((await webhook()).status).toBe(200);
        expect((await webhook()).status).toBe(200);

        const order = await request(app).get(`/api/v1/orders/${orderId}`)
          .set("Authorization", `Bearer ${customerToken}`);
        expect(order.body.data.status).toBe("confirmed");
        const anotherUser = await request(app).get(`/api/v1/orders/${orderId}`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(anotherUser.status).toBe(404);
        expect((await Product.findById(product.id)).stock).toBe(3);
        const cart = await request(app).get("/api/v1/cart")
          .set("Authorization", `Bearer ${customerToken}`);
        expect(cart.body.data.itemCount).toBe(0);
      });

      it("flags a late successful payment for manual review and releases inventory once", async () => {
        await addItemToCart();
        const response = await createCheckout();
        const orderId = response.body.data.order.id;
        await Order.updateOne({ _id: orderId }, { $set: { expiresAt: new Date(Date.now() - 1000) } });

        await orderService.handleStripeEvent({
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: "pi_test_order",
              amount: 18000,
              amount_received: 18000,
              currency: "usd",
              metadata: { orderId },
            },
          },
        });
        await orderService.handleStripeEvent({
          type: "payment_intent.succeeded",
          data: {
            object: {
              id: "pi_test_order",
              amount: 18000,
              amount_received: 18000,
              currency: "usd",
              metadata: { orderId },
            },
          },
        });

        const order = await request(app).get(`/api/v1/orders/${orderId}`)
          .set("Authorization", `Bearer ${customerToken}`);
        expect(order.body.data).toMatchObject({
          status: "cancelled",
          paymentException: "manual_review",
        });
        expect((await Product.findById(product.id)).stock).toBe(5);
        const retry = await createCheckout("5f91502d-21c9-420f-a00a-3ca10f100a50");
        expect(retry.status).toBe(409);
      });

      it("expires unpaid checkouts and restores reserved inventory only once", async () => {
        await addItemToCart();
        const response = await createCheckout();
        const orderId = response.body.data.order.id;
        await Order.updateOne({ _id: orderId }, { $set: { expiresAt: new Date(Date.now() - 1000) } });

        await orderService.expirePendingCheckouts();
        await orderService.expirePendingCheckouts();

        const order = await request(app).get(`/api/v1/orders/${orderId}`)
          .set("Authorization", `Bearer ${customerToken}`);
        expect(order.body.data.status).toBe("cancelled");
        expect((await Product.findById(product.id)).stock).toBe(5);
        expect(stripeMock.paymentIntents.cancel).toHaveBeenCalledTimes(1);
      });

      it("rejects invalid webhook signatures", async () => {
        stripeMock.webhooks.constructEvent.mockImplementation(() => {
          throw new Error("signature mismatch");
        });

        const response = await request(app).post("/api/v1/orders/webhook")
          .set("Content-Type", "application/json")
          .set("stripe-signature", "invalid")
          .send(Buffer.from("{}"));
        expect(response.status).toBe(400);
      });
    });

  it("adds items using database prices and supports quantity changes/removal/clear", async () => {
    const add = await request(app).post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: product.id, quantity: 2 });
    expect(add.status).toBe(200);
    expect(add.body.data).toMatchObject({
      itemCount: 2,
      subtotal: 180,
      originalTotal: 200,
      discountTotal: 20,
    });

    const update = await request(app).patch(`/api/v1/cart/items/${product.id}`)
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ quantity: 3 });
    expect(update.body.data).toMatchObject({ itemCount: 3, subtotal: 270 });

    const remove = await request(app).delete(`/api/v1/cart/items/${product.id}`)
      .set("Authorization", `Bearer ${customerToken}`);
    expect(remove.body.data.itemCount).toBe(0);

    const addAgain = await request(app).post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: product.id, quantity: 1 });
    expect(addAgain.status).toBe(200);
    const clear = await request(app).delete("/api/v1/cart")
      .set("Authorization", `Bearer ${customerToken}`);
    expect(clear.body.data.items).toHaveLength(0);
  });

  it("rejects excess quantities and unauthenticated access", async () => {
    const outOfStock = await request(app).post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: product.id, quantity: 6 });
    expect(outOfStock.status).toBe(409);

    const unauthorized = await request(app).get("/api/v1/cart");
    expect(unauthorized.status).toBe(401);
  });

  it("accepts legacy numeric product IDs and string quantities", async () => {
    const legacyProduct = await createProduct({ legacyId: "321" });
    const response = await request(app).post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: 321, quantity: "2" });
    expect(response.status).toBe(200);
    expect(response.body.data.items[0].product.id).toBe(321);
    expect(response.body.data.itemCount).toBe(2);
    expect(legacyProduct.legacyId).toBe("321");
  });

  it("merges guest cart quantities into the authenticated cart after checking stock", async () => {
    const existing = await request(app).post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ productId: product.id, quantity: 1 });
    expect(existing.status).toBe(200);

    const merged = await request(app).post("/api/v1/cart/merge")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ items: [{ productId: product.id, quantity: 2 }] });
    expect(merged.status).toBe(200);
    expect(merged.body.data.itemCount).toBe(3);

    const overStock = await request(app).post("/api/v1/cart/merge")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ items: [{ productId: product.id, quantity: 3 }] });
    expect(overStock.status).toBe(409);

    const cart = await request(app).get("/api/v1/cart")
      .set("Authorization", `Bearer ${customerToken}`);
    expect(cart.body.data.itemCount).toBe(3);
  });
});
