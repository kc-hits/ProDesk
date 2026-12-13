import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface ProducerDashboardData {
  total_beats: number;
  published_beats: number;
  total_sales: number;
  total_revenue: string;
  custom_orders_count: number;
  reviews_count: number;
  average_rating: string;
}

interface ProducerDashboardResponse {
  success: boolean;
  dashboard: ProducerDashboardData;
}

export const getProducerDashboard =
  async (): Promise<ProducerDashboardData> => {
    const response = await api.get<ProducerDashboardResponse>(
      API_ENDPOINTS.producer.dashboard,
    );

    return response.data.dashboard;
  };
