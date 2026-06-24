import React, { createContext, useState, useEffect, useCallback } from 'react';
import { favoriteStorage } from '../services/favoriteStorage';

export const FavoriteContext = createContext();

export const FavoriteProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(true);

  // Load favorites from AsyncStorage on mount
  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      setLoadingFavorites(true);
      const stored = await favoriteStorage.getFavorites();
      setFavorites(stored);
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoadingFavorites(false);
    }
  };

  const addToFavorite = useCallback(async (handbag) => {
    try {
      // Avoid duplicates
      if (favorites.find((fav) => fav.id === handbag.id)) {
        return;
      }
      const updated = await favoriteStorage.addFavorite(handbag);
      setFavorites(updated);
    } catch (error) {
      console.error('Error adding to favorite:', error);
    }
  }, [favorites]);

  const removeFromFavorite = useCallback(async (handbagId) => {
    try {
      const updated = await favoriteStorage.removeFavorite(handbagId);
      setFavorites(updated);
    } catch (error) {
      console.error('Error removing from favorite:', error);
    }
  }, []);

  const checkIsFavorite = useCallback((handbagId) => {
    return favorites.some((fav) => fav.id === handbagId);
  }, [favorites]);

  const toggleFavorite = useCallback(async (handbag) => {
    try {
      const isFav = checkIsFavorite(handbag.id);
      if (isFav) {
        await removeFromFavorite(handbag.id);
      } else {
        await addToFavorite(handbag);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  }, [addToFavorite, checkIsFavorite, removeFromFavorite]);

  const removeManyFavorites = useCallback(async (handbagIds) => {
    try {
      const updated = await favoriteStorage.removeManyFavorites(handbagIds);
      setFavorites(updated);
    } catch (error) {
      console.error('Error removing many favorites:', error);
    }
  }, []);

  const clearAllFavorites = useCallback(async () => {
    try {
      await favoriteStorage.clearFavorites();
      setFavorites([]);
    } catch (error) {
      console.error('Error clearing all favorites:', error);
    }
  }, []);

  return (
    <FavoriteContext.Provider
      value={{
        favorites,
        loadingFavorites,
        addToFavorite,
        removeFromFavorite,
        toggleFavorite,
        removeManyFavorites,
        clearAllFavorites,
        checkIsFavorite,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  );
};
