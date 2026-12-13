
import api from "./api";
import API_ENDPOINTS from "../services/endpoints";

export interface AdminDashboardData {
  total_users: number;
  total_artists: number;
  total_producers: number;
  total_beats: number;
  published_beats: number;
  total_orders: number;
  successful_payments: number;
  total_custom_orders: number;
}

interface AdminDashboardResponse {
  success: boolean;
  dashboard: AdminDashboardData;
}
export type UserStatus = "active" | "suspended";
export const getAdminDashboard = async (): Promise<AdminDashboardData> => {
  const response = await api.get<AdminDashboardResponse>(
    API_ENDPOINTS.admin.dashboard,
  );

  return response.data.dashboard;
};


export interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  role: "artist" | "producer" | "admin";
  status: string;
  created_at: string;
}

interface AdminUsersResponse {
  success: boolean;
  users: AdminUser[];
}

export const getAdminUsers = async (): Promise<AdminUser[]> => {
  const response = await api.get<AdminUsersResponse>(
    API_ENDPOINTS.admin.users,
  );

  return response.data.users;
};
interface UpdateUserStatusResponse {
  success: boolean;
  message: string;
  user: AdminUser;
}

export const updateAdminUserStatus = async (
  userId: string,
  status: UserStatus,
): Promise<AdminUser> => {
  const response = await api.patch<UpdateUserStatusResponse>(
    API_ENDPOINTS.admin.updateUserStatus(userId),
    { status },
  );

  return response.data.user;
};


export interface AdminBeat {
  id: string;
  title: string;
  description: string | null;
  bpm: number;
  musical_key: string | null;
  cover_image_url: string | null;
  preview_audio_url: string;
  status: "draft" | "published" | "removed";
  is_exclusively_sold: boolean;
  created_at: string;
  updated_at: string;
  genre_name: string;
  subgenre_name: string | null;
  producer_id: string;
  producer_name: string;
  producer_email: string;
}

interface AdminBeatsResponse {
  success: boolean;
  beats: AdminBeat[];
}

export const getAdminBeats = async (): Promise<AdminBeat[]> => {
  const response = await api.get<AdminBeatsResponse>(
    API_ENDPOINTS.admin.beats,
  );

  return response.data.beats;
};