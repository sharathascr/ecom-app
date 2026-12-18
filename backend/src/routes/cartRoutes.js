import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";
import {
  cartItemSchema,
  cartMergeSchema,
  cartProductParamSchema,
  quantitySchema,
} from "../validators/schemas.js";
import {
  addItem,
  clearCart,
  getCart,
  mergeCart,
  removeItem,
  updateItem,
} from "../controllers/cartController.js";

const router = Router();

router.use(authenticate);
router.get("/", getCart);
router.post("/items", validate(cartItemSchema), addItem);
router.post("/merge", validate(cartMergeSchema), mergeCart);
router.patch("/items/:productId", validate(cartProductParamSchema, "params"), validate(quantitySchema), updateItem);
router.delete("/items/:productId", validate(cartProductParamSchema, "params"), removeItem);
router.delete("/", clearCart);

export default router;
