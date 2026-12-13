
import { Router } from "express";
import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware.js";
import {
  completePaymentController,failPaymentController
} from "../controllers/payment.controller.js";

const router = Router();

router.use(authenticate);

router.post(
  "/:paymentId/complete",
  authorize("artist"),
  completePaymentController,
);
router.post(
  "/:paymentId/fail",
  authorize("artist"),
  failPaymentController,
);
export default router;
