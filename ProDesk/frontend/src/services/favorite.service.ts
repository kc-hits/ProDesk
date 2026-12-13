
import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface Favorite {
  favorite_id: string;
  favorited_at: string;
  beat_id: string;
  title: string;
  description: string | null;
  bpm: number;
  musical_key: string | null;
  cover_image_url: string | null;
  preview_audio_url: string | null;
  producer_id: string;
  producer_name: string;
}

export const getMyFavorites = async (): Promise<Favorite[]> => {
  const response = await api.get(API_ENDPOINTS.favorites.list);
  return response.data.favorites;
};

export const addFavorite = async (beatId: string) => {
  const response = await api.post(API_ENDPOINTS.favorites.add(beatId));
  return response.data;
};

export const removeFavorite = async (beatId: string) => {
  const response = await api.delete(API_ENDPOINTS.favorites.remove(beatId));
  return response.data;
};

export const checkFavorite = async (beatId: string): Promise<boolean> => {
  const response = await api.get(API_ENDPOINTS.favorites.check(beatId));
  return response.data.isFavorite;
};
