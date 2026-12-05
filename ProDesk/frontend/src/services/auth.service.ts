
import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  role: "artist" | "producer";
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    role: "artist" | "producer" | "admin";
  };
  token: string;
}

export const registerUser = async (
  data: RegisterData
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    API_ENDPOINTS.auth.register,
    data
  );

  return response.data;
};

export const loginUser = async (
  data: LoginData
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    API_ENDPOINTS.auth.login,
    data
  );

  return response.data;
};
