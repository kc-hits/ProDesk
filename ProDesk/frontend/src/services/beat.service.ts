import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface BeatLicense {
  id: string;
  license_id: string;
  license_name: string;
  name?: string;
  price: number;
  max_sales: number | null;
  sold_count: number;
  usage_limit: number | null;
  distribution_limit: number | null;
  allows_commercial_use: boolean;
  allows_content_id: boolean;
  is_exclusive: boolean;
  is_available?: boolean;
}

export interface BeatMood {
  id: string;
  name: string;
}

export interface Beat {
  id: string;
  producer_id: string;
  title: string;
  description: string | null;
  genre_id: string;
  genre_name: string;
  subgenre_id: string | null;
  subgenre_name: string | null;
  bpm: number;
  musical_key: string | null;
  cover_image_url: string | null;
  preview_audio_url: string;
  status: string;
  is_exclusively_sold?: boolean;
  created_at: string;
  producer_name: string;
  favorite_count: number;
  moods: BeatMood[];
  licenses: BeatLicense[];
}

interface GetBeatsResponse {
  message: string;
  beats: Beat[];
}

export const getBeats = async (): Promise<Beat[]> => {
  const response = await api.get<GetBeatsResponse>(
    API_ENDPOINTS.beats.list,
  );

  return response.data.beats;
};

export const getMyBeats = async (): Promise<Beat[]> => {
  const response = await api.get<GetBeatsResponse>(
    API_ENDPOINTS.beats.my,
  );

  return response.data.beats;
};

export interface CreateBeatLicense {
  licenseId: string;
  price: number;
  maxSales?: number | null;
  usageLimit: number | null;
  distributionLimit: number | null;
  allowsCommercialUse: boolean;
  allowsContentId: boolean;
  isExclusive: boolean;
}

export interface CreateBeatData {
  title: string;
  description?: string;
  genreId: string;
  subgenreId?: string;
  bpm: number;
  musicalKey?: string;
  coverImageUrl?: string;
  moodIds: string[];
  licenses: CreateBeatLicense[];
  previewAudio: File;
  originalAudio: File;
}

export const createBeat = async (
  data: CreateBeatData,
): Promise<Beat> => {
  const formData = new FormData();

  formData.append("title", data.title);
  formData.append("genreId", data.genreId);
  formData.append("bpm", String(data.bpm));
  formData.append("moodIds", JSON.stringify(data.moodIds));
  formData.append("licenses", JSON.stringify(data.licenses));
  formData.append("previewAudio", data.previewAudio);
  formData.append("originalAudio", data.originalAudio);

  if (data.description) formData.append("description", data.description);
  if (data.subgenreId) formData.append("subgenreId", data.subgenreId);
  if (data.musicalKey) formData.append("musicalKey", data.musicalKey);
  if (data.coverImageUrl) formData.append("coverImageUrl", data.coverImageUrl);

  const response = await api.post<{ message: string; beat: Beat }>(
    API_ENDPOINTS.beats.list,
    formData,
  );

  return response.data.beat;
};

export interface UpdateBeatData {
  title?: string;
  description?: string;
  genreId?: string;
  subgenreId?: string;
  bpm?: number;
  musicalKey?: string;
  coverImageUrl?: string;
  moodIds?: string[];
  licenses?: CreateBeatLicense[];
  previewAudio?: File;
  originalAudio?: File;
}

export const updateBeat = async (
  beatId: string,
  data: UpdateBeatData,
): Promise<Beat> => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;

    if (value instanceof File) {
      formData.append(key, value);
    } else if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  });

  const response = await api.put<{ message: string; beat: Beat }>(
    API_ENDPOINTS.beats.details(beatId),
    formData,
  );

  return response.data.beat;
};

export const getBeatById = async (beatId: string): Promise<Beat> => {
  const response = await api.get<{ message: string; beat: Beat }>(
    API_ENDPOINTS.beats.details(beatId),
  );

  return response.data.beat;
};

export const publishBeat = async (beatId: string): Promise<void> => {
  await api.patch(API_ENDPOINTS.beats.publish(beatId));
};

export const unpublishBeat = async (beatId: string): Promise<void> => {
  await api.patch(API_ENDPOINTS.beats.unpublish(beatId));
};

export const getMyBeatById = async (beatId: string): Promise<Beat> => {
  const beats = await getMyBeats();

  const beat = beats.find((item) => item.id === beatId);

  if (!beat) {
    throw new Error("بیت موردنظر پیدا نشد.");
  }

  return beat;
};