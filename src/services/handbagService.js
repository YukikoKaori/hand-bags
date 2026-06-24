import { HAND_BAG_API_URL } from '../constants/api';

export const handbagService = {
  async getHandbags() {
    try {
      const response = await fetch(HAND_BAG_API_URL);
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching handbags:', error);
      throw error;
    }
  },

  async getHandbagById(id) {
    try {
      const response = await fetch(`${HAND_BAG_API_URL}/${id}`);
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Error fetching handbag with id ${id}:`, error);
      throw error;
    }
  },
};
