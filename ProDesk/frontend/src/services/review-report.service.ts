
import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface CreateReviewReportData {
  reason: string;
  description?: string | null;
}

export const createReviewReport = async (
  reviewId: string,
  data: CreateReviewReportData,
) => {
  const response = await api.post(
    API_ENDPOINTS.reviews.report(reviewId),
    data,
  );

  return response.data;
};
