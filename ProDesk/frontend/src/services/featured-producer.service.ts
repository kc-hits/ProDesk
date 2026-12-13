
import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface FeaturedProducer {
  id: string;
  name: string;
  avatar_url: string | null;
  bio: string | null;
  published_beats: number;
  genres: string[];
}

interface FeaturedProducersResponse {
  success: boolean;
  producers: FeaturedProducer[];
}

export const getFeaturedProducers = async (): Promise<
  FeaturedProducer[]
> => {
  const response = await api.get<FeaturedProducersResponse>(
    API_ENDPOINTS.featuredProducers.list
  );

  return response.data.producers;
};
