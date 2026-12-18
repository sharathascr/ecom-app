import cartService from "../services/cartService.js";
import asyncHandler from "../utils/asyncHandler.js";
import { success } from "../utils/response.js";

export const getCart = asyncHandler(async (req, res) =>
  success(res, 200, "Cart retrieved successfully", await cartService.get(req.user.id)),
);

export const addItem = asyncHandler(async (req, res) =>
  success(res, 200, "Product added to cart", await cartService.add(req.user.id, req.validated.body)),
);

export const mergeCart = asyncHandler(async (req, res) =>
  success(res, 200, "Guest cart merged successfully", await cartService.merge(req.user.id, req.validated.body.items)),
);

export const updateItem = asyncHandler(async (req, res) =>
  success(
    res,
    200,
    "Cart quantity updated",
    await cartService.update(
      req.user.id,
      req.validated.params.productId,
      req.validated.body.quantity,
    ),
  ),
);

export const removeItem = asyncHandler(async (req, res) =>
  success(
    res,
    200,
    "Product removed from cart",
    await cartService.remove(req.user.id, req.validated.params.productId),
  ),
);

export const clearCart = asyncHandler(async (req, res) =>
  success(res, 200, "Cart cleared successfully", await cartService.clear(req.user.id)),
);
