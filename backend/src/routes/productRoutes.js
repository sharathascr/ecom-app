import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import authorize from "../middlewares/authorize.js";
import validate from "../middlewares/validate.js";
import {
  createProductSchema,
  idParamSchema,
  productQuerySchema,
  updateProductSchema,
} from "../validators/schemas.js";
import {
  createProduct,
  deleteProduct,
  getProduct,
  listCategories,
  listProducts,
  updateProduct,
} from "../controllers/productController.js";

const router = Router();

router.get("/", validate(productQuerySchema, "query"), listProducts);
router.get("/categories", listCategories);
router.get("/:id", validate(idParamSchema, "params"), getProduct);
router.post("/", authenticate, authorize("admin"), validate(createProductSchema), createProduct);
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(idParamSchema, "params"),
  validate(updateProductSchema),
  updateProduct,
);
router.delete("/:id", authenticate, authorize("admin"), validate(idParamSchema, "params"), deleteProduct);

export default router;
