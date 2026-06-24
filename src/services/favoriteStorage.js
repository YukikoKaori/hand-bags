import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITE_HANDBAGS_KEY = 'FAVORITE_HANDBAGS';

export const favoriteStorage = {
  async getFavorites() {
    try {
      const stored = await AsyncStorage.getItem(FAVORITE_HANDBAGS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error getting favorites from storage:', error);
      return [];
    }
  },

  async saveFavorites(favorites) {
    try {
      await AsyncStorage.setItem(
        FAVORITE_HANDBAGS_KEY,
        JSON.stringify(favorites)
      );
      return true;
    } catch (error) {
      console.error('Error saving favorites to storage:', error);
      return false;
    }
  },

  async addFavorite(handbag) {
    try {
      const favorites = await this.getFavorites();
      // Check if already exists
      if (favorites.find((fav) => fav.id === handbag.id)) {
        return favorites;
      }
      const updated = [...favorites, handbag];
      await this.saveFavorites(updated);
      return updated;
    } catch (error) {
      console.error('Error adding favorite:', error);
      return [];
    }
  },

  async removeFavorite(id) {
    try {
      const favorites = await this.getFavorites();
      const updated = favorites.filter((fav) => fav.id !== id);
      await this.saveFavorites(updated);
      return updated;
    } catch (error) {
      console.error('Error removing favorite:', error);
      return [];
    }
  },

  async removeManyFavorites(ids) {
    try {
      const favorites = await this.getFavorites();
      const updated = favorites.filter((fav) => !ids.includes(fav.id));
      await this.saveFavorites(updated);
      return updated;
    } catch (error) {
      console.error('Error removing many favorites:', error);
      return [];
    }
  },

  async clearFavorites() {
    try {
      await AsyncStorage.removeItem(FAVORITE_HANDBAGS_KEY);
      return [];
    } catch (error) {
      console.error('Error clearing favorites:', error);
      return [];
    }
  },

  async isFavorite(id) {
    try {
      const favorites = await this.getFavorites();
      return favorites.some((fav) => fav.id === id);
    } catch (error) {
      console.error('Error checking favorite:', error);
      return false;
    }
  },

  async toggleFavorite(handbag) {
    try {
      const isFav = await this.isFavorite(handbag.id);
      if (isFav) {
        return await this.removeFavorite(handbag.id);
      } else {
        return await this.addFavorite(handbag);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      return [];
    }
  },
};
