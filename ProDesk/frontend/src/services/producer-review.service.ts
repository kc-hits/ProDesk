import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface ProducerReview {
  id: string;
  beat_id: string;
  artist_id: string;
  rating: number;
  comment: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  beat_title: string;
  beat_cover_image: string | null;
  artist_name: string;
  report_status: "pending" | "approved" | "rejected" | null;
  report_admin_note: string | null;
}

export const getProducerReviews = async (): Promise<ProducerReview[]> => {
  const response = await api.get(API_ENDPOINTS.reviews.producer);

  return response.data.reviews;
};