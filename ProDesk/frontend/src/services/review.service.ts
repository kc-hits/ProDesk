
import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface BeatReview {
  id: string;
  beat_id: string;
  artist_id: string;
  artist_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export interface BeatRatingSummary {
  average_rating: number;
  total_reviews: number;
}

interface BeatReviewsResponse {
  message: string;
  reviews: BeatReview[];
  summary: BeatRatingSummary;
}

interface ReviewResponse {
  message: string;
  review: BeatReview;
}

// Get reviews of a beat
export const getBeatReviews = async (
  beatId: string,
): Promise<BeatReviewsResponse> => {
  const response = await api.get<BeatReviewsResponse>(
    API_ENDPOINTS.reviews.byBeat(beatId),
  );

  return response.data;
};

// Create review
export const createReview = async (
  beatId: string,
  data: {
    rating: number;
    comment: string | null;
  },
): Promise<ReviewResponse> => {
  const response = await api.post<ReviewResponse>(
    API_ENDPOINTS.reviews.create(beatId),
    data,
  );

  return response.data;
};

// Update review
export const updateReview = async (
  reviewId: string,
  data: {
    rating: number;
    comment: string | null;
  },
): Promise<ReviewResponse> => {
  const response = await api.put<ReviewResponse>(
    API_ENDPOINTS.reviews.update(reviewId),
    data,
  );

  return response.data;
};

// Delete review
export const deleteReview = async (
  reviewId: string,
): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(
    API_ENDPOINTS.reviews.delete(reviewId),
  );

  return response.data;
};

export interface ArtistReview {
  id: string;
  beat_id: string;
  rating: number;
  comment: string | null;
  status: "published" | "hidden" | "removed";
  created_at: string;
  updated_at: string;
  beat_title: string;
  beat_cover_image: string | null;
  producer_name: string;
}

export const getMyReviews = async (): Promise<ArtistReview[]> => {
  const response = await api.get(API_ENDPOINTS.reviews.my);

  return response.data.reviews;
};