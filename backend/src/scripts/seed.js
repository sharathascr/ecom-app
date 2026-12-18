import bcrypt from "bcrypt";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import connectDatabase from "../config/db.js";
import { getEnv } from "../config/env.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

const rootDirectory = resolve(fileURLToPath(new URL("../../../", import.meta.url)));

async function seed() {
  await connectDatabase();
  try {
    const data = JSON.parse(await readFile(resolve(rootDirectory, "db.json"), "utf8"));
    const products = Array.isArray(data) ? data : data.products;

    if (!Array.isArray(products)) {
      throw new Error("Expected products array in root db.json");
    }

    for (const product of products) {
      const { id, ...fields } = product;
      await Product.updateOne(
        { legacyId: String(id) },
        { $set: { ...fields, legacyId: String(id) } },
        { upsert: true, runValidators: true },
      );
    }
    console.info(`Seeded or updated ${products.length} products`);

    const { seedAdminEmail, seedAdminPassword } = getEnv();
    if (Boolean(seedAdminEmail) !== Boolean(seedAdminPassword)) {
      throw new Error("Set both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to seed an admin");
    }
    if (seedAdminEmail && seedAdminPassword) {
      const passwordHash = await bcrypt.hash(seedAdminPassword, 12);
      await User.updateOne(
        { email: seedAdminEmail.trim().toLowerCase() },
        {
          $set: {
            name: "Development Admin",
            email: seedAdminEmail.trim().toLowerCase(),
            passwordHash,
            role: "admin",
          },
          $setOnInsert: { tokenVersion: 0 },
        },
        { upsert: true, runValidators: true },
      );
      console.info("Development admin account seeded");
    } else {
      console.info("Admin seed skipped; set both admin seed variables to enable it");
    }
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
});
