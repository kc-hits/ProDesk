import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface ArtistDashboardData {
  purchases_count: number;
  favorites_count: number;
  reviews_count: number;
  custom_orders_count: number;
}

interface ArtistDashboardResponse {
  success: boolean;
  dashboard: ArtistDashboardData;
}

export const getArtistDashboard = async (): Promise<ArtistDashboardData> => {
  const response = await api.get<ArtistDashboardResponse>(
    API_ENDPOINTS.artist.dashboard,
  );

  return response.data.dashboard;
};
