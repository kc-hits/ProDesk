
import api from "./api";
import API_ENDPOINTS from "./endpoints";

interface PaymentResponse {
  message: string;
}

export const completePayment = async (
  paymentId: string,
): Promise<PaymentResponse> => {
  const response = await api.post<PaymentResponse>(
    API_ENDPOINTS.payments.complete(paymentId),
  );

  return response.data;
};

export const failPayment = async (
  paymentId: string,
): Promise<PaymentResponse> => {
  const response = await api.post<PaymentResponse>(
    API_ENDPOINTS.payments.fail(paymentId),
  );

  return response.data;
};
