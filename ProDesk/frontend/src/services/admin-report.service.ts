import api from "./api";
import API_ENDPOINTS from "./endpoints";

export type ReviewReportStatus = "pending" | "approved" | "rejected";

export interface AdminReviewReport {
  id: string;
  review_id: string;
  producer_id: string;
  reason: string;
  description: string | null;
  status: ReviewReportStatus;
  admin_note: string | null;
  created_at: string;
  reviewed_at: string | null;

  comment: string | null;
  rating: number;
  review_status: string;

  beat_id: string;
  beat_title: string;
  artist_name: string;
  producer_name: string;
  artist_id: string;
  artist_status: "active" | "suspended";
}

export const getAdminReviewReports = async () => {
  const response = await api.get(API_ENDPOINTS.admin.reports);

  return response.data.reports as AdminReviewReport[];
};

export const updateAdminReviewReportStatus = async (
  reportId: string,
  data: {
    status: "approved" | "rejected";
    adminNote?: string | null;
  },
) => {
  const response = await api.patch(
    API_ENDPOINTS.admin.updateReportStatus(reportId),
    data,
  );

  return response.data;
};
export const updateAdminUserStatus = async (
  userId: string,
  status: "active" | "suspended",
) => {
  const response = await api.patch(
    API_ENDPOINTS.admin.updateUserStatus(userId),
    { status },
  );

  return response.data;
};