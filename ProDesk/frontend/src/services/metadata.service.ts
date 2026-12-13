import api from "./api";
import API_ENDPOINTS from "./endpoints";
export interface Genre {
  id: string;
  name: string;
}

export interface Subgenre {
  id: string;
  name: string;
  genre_id: string;
}

export interface Mood {
  id: string;
  name: string;
}

export interface License {
  id: string;
  name: string;
}
export const getGenres = async (): Promise<Genre[]> => {
  const response = await api.get(API_ENDPOINTS.metadata.genres);
  return response.data.genres;
};

export const getSubgenres = async (genreId: string): Promise<Subgenre[]> => {
  const response = await api.get(API_ENDPOINTS.metadata.subgenres, {
    params: { genreId },
  });

  return response.data.subgenres;
};

export const getMoods = async (): Promise<Mood[]> => {
  const response = await api.get(API_ENDPOINTS.metadata.moods);
  return response.data.moods;
};

export const getLicenses = async (): Promise<License[]> => {
  const response = await api.get(API_ENDPOINTS.metadata.licenses);
  return response.data.licenses;
};
