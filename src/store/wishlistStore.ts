import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';

interface WishlistState {
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

const secureStoreStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await SecureStore.getItemAsync(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await SecureStore.deleteItemAsync(name);
  },
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      
      toggleWishlist: (productId) => {
        const current = get().wishlist;
        const exists = current.includes(productId);
        if (exists) {
          set({ wishlist: current.filter((id) => id !== productId) });
        } else {
          set({ wishlist: [...current, productId] });
        }
      },
      
      isWishlisted: (productId) => {
        return get().wishlist.includes(productId);
      },
      
      clearWishlist: () => {
        set({ wishlist: [] });
      },
    }),
    {
      name: 'dealskb-wishlist-store',
      storage: createJSONStorage(() => secureStoreStorage),
    }
  )
);
