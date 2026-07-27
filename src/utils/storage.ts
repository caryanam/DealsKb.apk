import * as SecureStore from 'expo-secure-store';
import { STORAGE_KEYS } from '../constants/config';

export const storage = {
  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN);
    } catch {
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.TOKEN, token);
    } catch (error) {
      console.error('Failed to save token:', error);
    }
  },

  async removeToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.error('Failed to remove token:', error);
    }
  },

  async getUser(): Promise<any | null> {
    try {
      const data = await SecureStore.getItemAsync(STORAGE_KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  async setUser(user: any): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to save user:', error);
    }
  },

  async removeUser(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.USER);
    } catch (error) {
      console.error('Failed to remove user:', error);
    }
  },

  async getOnboarded(): Promise<boolean> {
    try {
      const val = await SecureStore.getItemAsync(STORAGE_KEYS.ONBOARDED);
      return val === 'true';
    } catch {
      return false;
    }
  },

  async setOnboarded(): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.ONBOARDED, 'true');
    } catch (error) {
      console.error('Failed to save onboarded:', error);
    }
  },

  async clearAll(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN).catch(() => {}),
      SecureStore.deleteItemAsync(STORAGE_KEYS.USER).catch(() => {}),
    ]);
  },
};
