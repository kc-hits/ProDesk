
import api from "./api";

export interface Producer {
  id: string;
  name: string;
  avatar_url: string | null;
  bio: string | null;
}

interface ProducersResponse {
  success: boolean;
  producers: Producer[];
}

export const getAllProducers = async (): Promise<Producer[]> => {
  const response = await api.get<ProducersResponse>("/producers");

  return response.data.producers;
};
