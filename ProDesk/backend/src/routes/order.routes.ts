import { Router } from "express";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { createOrderController } from "../controllers/order.controller.js";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorize("artist"),
  createOrderController,
);

export default router;