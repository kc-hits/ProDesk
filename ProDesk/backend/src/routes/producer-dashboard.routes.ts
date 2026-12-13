
import { Router } from "express";
import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware.js";
import {
  getProducerDashboardController,
} from "../controllers/producer-dashboard.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/dashboard",
  authorize("producer"),
  getProducerDashboardController,
);

export default router;
