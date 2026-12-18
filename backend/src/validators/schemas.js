import { z } from "zod";

const emailSchema = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const passwordSchema = z
  .string()
  .min(8)
  .max(100)
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must include upper and lowercase letters and a number");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string().optional(),
}).refine(
  (data) => data.confirmPassword === undefined || data.password === data.confirmPassword,
  { path: ["confirmPassword"], message: "Passwords do not match" },
);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(100),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: emailSchema.optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "Provide at least one profile field to update",
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(100),
  newPassword: passwordSchema,
});

const productFields = {
  name: z.string().trim().min(1).max(200),
  description: z.string().max(5000).default(""),
  category: z.string().trim().min(1).max(100),
  price: z.number().finite().min(0),
  currency: z.string().length(3).default("USD"),
  brand: z.string().trim().max(100).default(""),
  rating: z.number().min(0).max(5).default(0),
  reviews: z.number().int().min(0).default(0),
  stock: z.number().int().min(0).default(0),
  discountPercentage: z.number().min(0).max(100).default(0),
  image: z.string().max(2048).default(""),
  images: z.array(z.string().max(2048)).default([]),
  tags: z.array(z.string().trim().max(50)).default([]),
  active: z.boolean().default(true),
};

export const createProductSchema = z.object(productFields);
export const updateProductSchema = z.object(
  Object.fromEntries(
    Object.entries(productFields).map(([field, schema]) => [
      field,
      schema.optional(),
    ]),
  ),
).refine((data) => Object.keys(data).length > 0, {
  message: "Provide at least one product field to update",
});

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sortBy: z.enum(["name", "price", "createdAt", "rating"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
}).refine(
  (query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice,
  { path: ["minPrice"], message: "minPrice cannot be greater than maxPrice" },
);

export const idParamSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

export const cartItemSchema = z.object({
  productId: z.union([
    z.string().trim().min(1).max(64),
    z.number().int().nonnegative(),
  ]).transform(String),
  quantity: z.coerce.number().int().min(1).max(100),
});

export const cartMergeSchema = z.object({
  items: z.array(cartItemSchema).max(100),
});

export const quantitySchema = z.object({
  quantity: z.coerce.number().int().min(1).max(100),
});

export const cartProductParamSchema = z.object({
  productId: z.string().trim().min(1).max(64),
});

export const checkoutSchema = z.object({
  checkoutKey: z.uuid(),
});

export const orderIdSchema = z.object({
  orderId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid order identifier"),
});
