
import { Router } from "express";
import {
  createReviewReportController,
} from "../controllers/review-report.controller.js";
import {
  getBeatReviewsController,
  createReviewController,
  updateReviewController,
  deleteReviewController,
  getArtistReviewsController,
  getProducerReviewsController,
} from "../controllers/review.controller.js";

import {
  authenticate,
  authorize,
} from "../middlewares/auth.middleware.js";

const router = Router();

// Public: Get reviews of a beat
router.get("/beat/:beatId", getBeatReviewsController);

// Artist: Create review
router.post(
  "/beat/:beatId",
  authenticate,
  authorize("artist"),
  createReviewController,
);

// Artist: Update own review
router.put(
  "/:reviewId",
  authenticate,
  authorize("artist"),
  updateReviewController,
);

// Artist: Delete own review
router.delete(
  "/:reviewId",
  authenticate,
  authorize("artist"),
  deleteReviewController,
);
router.get(
  "/my-reviews",
  authenticate,
  authorize("artist"),
  getArtistReviewsController,
);
router.get(
  "/producer",
  authenticate,
  authorize("producer"),
  getProducerReviewsController,
);
// Producer: Report a review on own beat
router.post(
  "/:reviewId/report",
  authenticate,
  authorize("producer"),
  createReviewReportController,
);
export default router;
