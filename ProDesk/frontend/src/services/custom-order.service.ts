import api from "./api";
import API_ENDPOINTS from "./endpoints";

// Types
export type CustomOrderStatus =
  | "pending"
  | "proposed"
  | "rejected"
  | "awaiting_payment"
  | "in_progress"
  | "delivered"
  | "completed";

export type CustomOrderPaymentStatus =
  "unpaid" | "pending" | "successful" | "failed";
export interface CreateCustomOrderData {
  producerId: string;
  title: string;
  description: string;
  genreId?: string | null;
  referenceAudioUrl?: string | null;
}
export interface CustomOrder {
  id: string;
  artist_id: string;
  producer_id: string;
  title: string;
  description: string;
  genre_id: string | null;
  reference_audio_url: string | null;
  proposed_price: number | string | null;
  delivery_days: number | null;
  status: CustomOrderStatus;
  payment_status: CustomOrderPaymentStatus;
  created_at: string;
  updated_at: string;
  other_user_name: string;
  delivery_id: string | null;
  delivery_message: string | null;
  delivery_created_at: string | null;
  payment_id: string | null;
}

interface CustomOrdersResponse {
  message: string;
  orders: CustomOrder[];
}

interface CustomOrderResponse {
  message: string;
  order: CustomOrder;
}

// Get producer's custom orders
export const getMyCustomOrders = async (): Promise<CustomOrder[]> => {
  const response = await api.get<CustomOrdersResponse>(
    API_ENDPOINTS.customOrders.my,
  );

  return response.data.orders;
};

// Propose price and delivery time
export interface ProposeCustomOrderData {
  proposedPrice: number;
  deliveryDays: number;
}

export const proposeCustomOrder = async (
  orderId: string,
  data: ProposeCustomOrderData,
): Promise<CustomOrder> => {
  const response = await api.patch<CustomOrderResponse>(
    API_ENDPOINTS.customOrders.propose(orderId),
    data,
  );

  return response.data.order;
};

// Deliver completed custom order
export interface DeliverCustomOrderData {
  file: File;
  deliveryMessage?: string;
}

interface DeliverCustomOrderResponse {
  message: string;
  order: Partial<CustomOrder>;
  delivery: {
    id: string;
    custom_order_id: string;
    producer_id: string;
    delivery_message: string | null;
    created_at: string;
  };
}

export const deliverCustomOrder = async (
  orderId: string,
  data: DeliverCustomOrderData,
): Promise<DeliverCustomOrderResponse> => {
  const formData = new FormData();

  formData.append("file", data.file);

  if (data.deliveryMessage) {
    formData.append("deliveryMessage", data.deliveryMessage);
  }

  const response = await api.post<DeliverCustomOrderResponse>(
    API_ENDPOINTS.customOrders.deliver(orderId),
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    },
  );

  return response.data;
};
export const downloadCustomOrderDelivery = async (
  orderId: string,
): Promise<Blob> => {
  const response = await api.get(
    `${API_ENDPOINTS.customOrders.base}/${orderId}/delivery/download`,
    {
      responseType: "blob",
    },
  );

  return response.data;
};
export const createCustomOrder = async (
  data: CreateCustomOrderData,
): Promise<CustomOrder> => {
  const response = await api.post<CustomOrderResponse>(
    API_ENDPOINTS.customOrders.base,
    data,
  );

  return response.data.order;
};


export const acceptCustomOrderProposal = async (orderId: string) => {
  const response = await api.patch(
    `${API_ENDPOINTS.customOrders.base}/${orderId}/accept`,
  );

  return response.data;
};
