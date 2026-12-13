
import api from "./api";
import API_ENDPOINTS from "./endpoints";

export interface CartItem {
  cart_item_id: string;
  added_at: string;
  beat_id: string;
  beat_title: string;
  cover_image_url: string | null;
  preview_audio_url: string;
  bpm: number;
  musical_key: string | null;
  producer_name: string;
  genre_name: string;
  subgenre_name: string | null;
  beat_license_id: string;
  price: number;
  is_exclusive: boolean;
  license_name: string;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
  totalAmount: number;
  currency: string;
}

export const getCart = async () => {
  const response = await api.get<{
    message: string;
    cart: { id: string; artist_id: string };
  }>(API_ENDPOINTS.cart.base);

  return response.data.cart;
};

export const getCartItems = async (): Promise<Cart> => {
  const response = await api.get<{
    message: string;
    cart: Cart;
  }>(API_ENDPOINTS.cart.items);

  return response.data.cart;
};

export const addToCart = async (
  beatId: string,
  beatLicenseId: string,
): Promise<CartItem> => {
  const response = await api.post<{
    message: string;
    item: CartItem;
  }>(API_ENDPOINTS.cart.items, {
    beatId,
    beatLicenseId,
  });

  return response.data.item;
};

export const removeCartItem = async (
  itemId: string,
): Promise<void> => {
  await api.delete(API_ENDPOINTS.cart.item(itemId));
};
