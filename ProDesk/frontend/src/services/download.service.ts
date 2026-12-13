import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface PurchasedBeat {
  download_permission_id: string;
  order_item_id: string;
  beat_id: string | null;
  beat_title: string;
  producer_name: string;
  license_name: string;
  unit_price: number;
  currency: string;
  download_count: number;
  max_downloads: number | null;
  expires_at: string | null;
  purchased_at: string;
  can_download: boolean;
}

interface PurchasedBeatsResponse {
  message: string;
  beats: PurchasedBeat[];
}

// Get all purchased beats.
export const getPurchasedBeats = async (): Promise<PurchasedBeat[]> => {
  const response = await api.get<PurchasedBeatsResponse>(
    API_ENDPOINTS.downloads.purchased,
  );

  return response.data.beats;
};

// Download the original audio file of a purchased beat.
export const downloadPurchasedBeat = async (
  orderItemId: string,
): Promise<Blob> => {
  const response = await api.get(
    API_ENDPOINTS.downloads.beat(orderItemId),
    {
      responseType: "blob",
    },
  );

  return response.data;
};