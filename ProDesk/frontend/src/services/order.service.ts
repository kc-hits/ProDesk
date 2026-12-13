
import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface Order {
  id: string;
  total_amount: string;
  currency: string;
  status: string;
}

export interface Payment {
  id: string;
  order_id: string;
  amount: string;
  currency: string;
  status: string;
}

interface CreateOrderResponse {
  message: string;
  order: Order;
  payment: Payment;
}

export const createOrder = async (): Promise<CreateOrderResponse> => {
  const response = await api.post<CreateOrderResponse>(
    API_ENDPOINTS.orders.create,
  );

  return response.data;
};
