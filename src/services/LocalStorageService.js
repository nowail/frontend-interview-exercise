/**
 * LocalStorageService - Handles persistence of user preferences and favourites
 * Simulates a backend storage service with error handling
 */
class LocalStorageService {
  constructor() {
    this.FAVOURITES_KEY = 'catalog_favourites';
    this.USER_PREFERENCES_KEY = 'catalog_user_preferences';
  }

  /**
   * Get favourites from localStorage
   * @returns {Array} Array of favourite item IDs
   */
  getFavourites() {
    try {
      const favourites = localStorage.getItem(this.FAVOURITES_KEY);
      return favourites ? JSON.parse(favourites) : [];
    } catch (error) {
      console.error('Error reading favourites from localStorage:', error);
      return [];
    }
  }

  /**
   * Save favourites to localStorage
   * @param {Array} favourites - Array of item IDs
   * @returns {boolean} Success status
   */
  saveFavourites(favourites) {
    try {
      localStorage.setItem(this.FAVOURITES_KEY, JSON.stringify(favourites));
      return true;
    } catch (error) {
      console.error('Error saving favourites to localStorage:', error);
      return false;
    }
  }

  /**
   * Add item to favourites
   * @param {number} itemId - Item ID to add
   * @returns {boolean} Success status
   */
  addToFavourites(itemId) {
    const favourites = this.getFavourites();
    if (!favourites.includes(itemId)) {
      favourites.push(itemId);
      return this.saveFavourites(favourites);
    }
    return true;
  }

  /**
   * Remove item from favourites
   * @param {number} itemId - Item ID to remove
   * @returns {boolean} Success status
   */
  removeFromFavourites(itemId) {
    const favourites = this.getFavourites();
    const updatedFavourites = favourites.filter(id => id !== itemId);
    return this.saveFavourites(updatedFavourites);
  }

  /**
   * Check if item is in favourites
   * @param {number} itemId - Item ID to check
   * @returns {boolean} Is favourite status
   */
  isFavourite(itemId) {
    const favourites = this.getFavourites();
    return favourites.includes(itemId);
  }

  /**
   * Get user preferences (filters, sort options, etc.)
   * @returns {Object} User preferences object
   */
  getUserPreferences() {
    try {
      const preferences = localStorage.getItem(this.USER_PREFERENCES_KEY);
      return preferences ? JSON.parse(preferences) : {
        itemsPerPage: 8,
        lastUsedSort: null,
        lastUsedFilters: {}
      };
    } catch (error) {
      console.error('Error reading user preferences from localStorage:', error);
      return { itemsPerPage: 8, lastUsedSort: null, lastUsedFilters: {} };
    }
  }

  /**
   * Save user preferences
   * @param {Object} preferences - User preferences object
   * @returns {boolean} Success status
   */
  saveUserPreferences(preferences) {
    try {
      localStorage.setItem(this.USER_PREFERENCES_KEY, JSON.stringify(preferences));
      return true;
    } catch (error) {
      console.error('Error saving user preferences to localStorage:', error);
      return false;
    }
  }

  /**
   * Clear all stored data (useful for testing or reset functionality)
   */
  clearAllData() {
    try {
      localStorage.removeItem(this.FAVOURITES_KEY);
      localStorage.removeItem(this.USER_PREFERENCES_KEY);
      return true;
    } catch (error) {
      console.error('Error clearing localStorage data:', error);
      return false;
    }
  }
}

// Export singleton instance
export default new LocalStorageService();
