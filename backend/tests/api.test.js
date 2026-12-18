import bcrypt from "bcrypt";
import mongoose from "mongoose";
import process from "node:process";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { createApp } from "../src/app.js";
import Cart from "../src/models/Cart.js";
import Product from "../src/models/Product.js";
import User from "../src/models/User.js";

process.env.NODE_ENV = "test";
process.env.JWT_ACCESS_SECRET = "test-access-secret-that-is-long-enough-123456";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-that-is-long-enough-123456";

const app = createApp();
let mongo;
let adminToken;
let customerToken;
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
  mongo = await MongoMemoryServer.create({ binary: { version: "7.0.14" } });
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await Promise.all([Cart.deleteMany({}), Product.deleteMany({}), User.deleteMany({})]);

  const admin = await User.create({
    name: "Test Admin",
    email: "admin@example.com",
    passwordHash: await bcrypt.hash("AdminPass123", 4),
    role: "admin",
  });
  const customer = await User.create({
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
