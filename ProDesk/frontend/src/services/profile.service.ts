
import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ChangePasswordResponse {
  message: string;
}

export const changeMyPassword = async (
  data: ChangePasswordData,
): Promise<string> => {
  const response = await api.put<ChangePasswordResponse>(
    API_ENDPOINTS.profile.changePassword,
    data,
  );

  return response.data.message;
};

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: "artist" | "producer" | "admin";
  artist_name?: string | null;
  producer_name?: string | null;
  avatar_url: string | null;
  bio: string | null;
  social_links?: Record<string, string> | null;
}

export interface UpdateProfileData {
  full_name?: string;
  email?: string;
  artist_name?: string | null;
  producer_name?: string | null;
  bio?: string | null;
  social_links?: Record<string, string>;
}

interface ProfileResponse {
  message: string;
  profile: UserProfile;
}

export const getMyProfile = async (): Promise<UserProfile> => {
  const response = await api.get<ProfileResponse>(
    API_ENDPOINTS.profile.me,
  );

  return response.data.profile;
};

export const updateMyProfile = async (
  data: UpdateProfileData,
): Promise<UserProfile> => {
  const response = await api.put<ProfileResponse>(
    API_ENDPOINTS.profile.me,
    data,
  );

  return response.data.profile;
};
