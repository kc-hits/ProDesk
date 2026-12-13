
import { Router } from "express";
import {
  getProfile,
  updateProfile,
  changePassword
} from "../controllers/profile.controller.js";
import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorize("artist", "producer", "admin"));

// Get current user's profile
router.get("/me", getProfile);

// Update current user's profile
router.put("/me", updateProfile);
router.put("/change-password", changePassword);
export default router;
