import { Router } from "express";
import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";
import { createCheckout, getOrder } from "../controllers/orderController.js";
import { checkoutSchema, orderIdSchema } from "../validators/schemas.js";

const router = Router();

router.use(authenticate);
router.post("/checkout", validate(checkoutSchema), createCheckout);
router.get("/:orderId", validate(orderIdSchema, "params"), getOrder);

export default router;
