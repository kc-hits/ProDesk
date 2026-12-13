import type { Request, Response } from "express";
import { containsProhibitedWord } from "../utils/comment-filter.js";
import {
  getBeatReviews,
  getBeatRatingSummary,
  createReview,
  updateReview,
  deleteReview,
  getArtistReviews,
  getProducerReviews
} from "../services/review.service.js";

const isUuid = (value: unknown): value is string => {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
};

// Get reviews of a beat
export const getBeatReviewsController = async (req: Request, res: Response) => {
  try {
    const { beatId } = req.params;

    if (!isUuid(beatId)) {
      return res.status(400).json({
        message: "Invalid beat ID.",
      });
    }

    const reviews = await getBeatReviews(beatId);
    const summary = await getBeatRatingSummary(beatId);

    return res.status(200).json({
      message: "Reviews retrieved successfully.",
      reviews,
      summary,
    });
  } catch (error) {
    console.error("Get beat reviews error:", error);

    return res.status(500).json({
      message: "Failed to retrieve reviews.",
    });
  }
};

// Create review
export const createReviewController = async (req: Request, res: Response) => {
  try {
    const { beatId } = req.params;
    const { rating, comment } = req.body;
    const auth = res.locals.auth;

    if (!isUuid(beatId)) {
      return res.status(400).json({
        message: "Invalid beat ID.",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5.",
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      (typeof comment !== "string" || comment.trim().length > 2000)
    ) {
      return res.status(400).json({
        message: "Comment must be a string with at most 2000 characters.",
      });
    }
    if (typeof comment === "string" && containsProhibitedWord(comment)) {
      return res.status(422).json({
        message:
          "متن نظر شما شامل کلمات نامناسب است. لطفاً کامنت خود را اصلاح کنید.",
      });
    }
    const review = await createReview(
      beatId,
      auth.userId,
      rating,
      typeof comment === "string" && comment.trim() ? comment.trim() : null,
    );

    if (!review) {
      return res.status(404).json({
        message: "Beat not found, unpublished, or unavailable for review.",
      });
    }

    return res.status(201).json({
      message: "Review created successfully.",
      review,
    });
  } catch (error) {
    const dbError = error as { code?: string };

    if (dbError.code === "23505") {
      return res.status(409).json({
        message: "You have already reviewed this beat.",
      });
    }

    console.error("Create review error:", error);

    return res.status(500).json({
      message: "Failed to create review.",
    });
  }
};

// Update own review
export const updateReviewController = async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;
    const auth = res.locals.auth;

    if (!isUuid(reviewId)) {
      return res.status(400).json({
        message: "Invalid review ID.",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5.",
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      (typeof comment !== "string" || comment.trim().length > 2000)
    ) {
      return res.status(400).json({
        message: "Comment must be a string with at most 2000 characters.",
      });
    }
    if (typeof comment === "string" && containsProhibitedWord(comment)) {
      return res.status(422).json({
        message:
          "متن نظر شما شامل کلمات نامناسب است. لطفاً کامنت خود را اصلاح کنید.",
      });
    }
    const review = await updateReview(
      reviewId,
      auth.userId,
      rating,
      typeof comment === "string" && comment.trim() ? comment.trim() : null,
    );

    if (!review) {
      return res.status(404).json({
        message: "Review not found or you do not own this review.",
      });
    }

    return res.status(200).json({
      message: "Review updated successfully.",
      review,
    });
  } catch (error) {
    console.error("Update review error:", error);

    return res.status(500).json({
      message: "Failed to update review.",
    });
  }
};

// Delete own review
export const deleteReviewController = async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const auth = res.locals.auth;

    if (!isUuid(reviewId)) {
      return res.status(400).json({
        message: "Invalid review ID.",
      });
    }

    const review = await deleteReview(reviewId, auth.userId);

    if (!review) {
      return res.status(404).json({
        message: "Review not found or you do not own this review.",
      });
    }

    return res.status(200).json({
      message: "Review deleted successfully.",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return res.status(500).json({
      message: "Failed to delete review.",
    });
  }
};
// Get artist's own reviews
export const getArtistReviewsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const auth = res.locals.auth as { userId: string } | undefined;
    const artistId = auth?.userId;
    if (!artistId) {
      return res.status(401).json({
        message: "Unauthorized.",
      });
    }

    const reviews = await getArtistReviews(artistId);

    return res.status(200).json({
      reviews,
    });
  } catch (error) {
    console.error("Get artist reviews error:", error);

    return res.status(500).json({
      message: "Failed to fetch your reviews.",
    });
  }
};
// Get reviews received by producer
export const getProducerReviewsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const auth = res.locals.auth as
      | { userId: string }
      | undefined;

    const producerId = auth?.userId;

    if (!producerId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const reviews = await getProducerReviews(producerId);

    return res.status(200).json({
      message: "Producer reviews retrieved successfully.",
      reviews,
    });
  } catch (error) {
    console.error("Get producer reviews error:", error);

    return res.status(500).json({
      message: "Failed to retrieve producer reviews.",
    });
  }
};