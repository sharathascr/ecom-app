import Product from "../models/Product.js";
import productService from "../services/productService.js";
import asyncHandler from "../utils/asyncHandler.js";
import { success } from "../utils/response.js";

export const listProducts = asyncHandler(async (req, res) => {
  const { products, meta } = await productService.list(req.validated.query);
  return success(res, 200, "Products retrieved successfully", products, meta);
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getById(req.validated.params.id);
  return success(res, 200, "Product retrieved successfully", product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.create(req.validated.body);
  return success(res, 201, "Product created successfully", product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.update(req.validated.params.id, req.validated.body);
  return success(res, 200, "Product updated successfully", product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await productService.remove(req.validated.params.id);
  return res.status(204).end();
});

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct("category", { active: { $ne: false } });
  return success(res, 200, "Categories retrieved successfully", categories.sort());
});
