import { Router } from "express";
import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware.js";
import {
  getAllActiveProducersController,
} from "../controllers/producer.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  authorize("artist"),
  getAllActiveProducersController,
);

export default router;