import ItemsRepository from './ItemsRepository';
import LocalStorageService from './LocalStorageService';

/**
 * ApiService - Main API interface for the application
 * Coordinates between ItemsRepository and LocalStorageService
 * Provides a clean API for React components to consume
 */
class ApiService {
  constructor() {
    this.itemsRepo = ItemsRepository;
    this.storageService = LocalStorageService;
  }

  /**
   * Fetch items with all filtering, sorting, and pagination options
   * @param {Object} options - Query options
   * @returns {Promise<Object>} API response with items and metadata
   */
  async fetchItems(options = {}) {
    try {
      // Get favourites from localStorage to include in query
      const favouriteIds = this.storageService.getFavourites();
      
      // Prepare query with favourites data
      const query = {
        ...options,
        favouriteIds
      };

      // Fetch from repository
      const result = await this.itemsRepo.findAll(query);

      // Enhance items with favourite status
      const itemsWithFavourites = result.items.map(item => ({
        ...item,
        isFavourite: favouriteIds.includes(item.id)
      }));

      return {
        success: true,
        data: {
          ...result,
          items: itemsWithFavourites
        },
        error: null
      };
    } catch (error) {
      console.error('Error fetching items:', error);
      return {
        success: false,
        data: null,
        error: 'Failed to fetch items. Please try again.'
      };
    }
  }

  /**
   * Get a single item by ID
   * @param {number} id - Item ID
   * @returns {Promise<Object>} API response with item data
   */
  async fetchItemById(id) {
    try {
      const item = await this.itemsRepo.findById(id);
      
      if (!item) {
        return {
          success: false,
          data: null,
          error: 'Item not found'
        };
      }

      // Add favourite status
      const isFavourite = this.storageService.isFavourite(id);
      
      return {
        success: true,
        data: {
          ...item,
          isFavourite
        },
        error: null
      };
    } catch (error) {
      console.error('Error fetching item by ID:', error);
      return {
        success: false,
        data: null,
        error: 'Failed to fetch item. Please try again.'
      };
    }
  }

  /**
   * Toggle favourite status for an item
   * @param {number} itemId - Item ID to toggle
   * @returns {Promise<Object>} API response with updated status
   */
  async toggleFavourite(itemId) {
    try {
      const isFavourite = this.storageService.isFavourite(itemId);
      let success;

      if (isFavourite) {
        success = this.storageService.removeFromFavourites(itemId);
      } else {
        success = this.storageService.addToFavourites(itemId);
      }

      if (success) {
        return {
          success: true,
          data: {
            itemId,
            isFavourite: !isFavourite,
            favourites: this.storageService.getFavourites()
          },
          error: null
        };
      } else {
        throw new Error('Failed to update favourites');
      }
    } catch (error) {
      console.error('Error toggling favourite:', error);
      return {
        success: false,
        data: null,
        error: 'Failed to update favourite status. Please try again.'
      };
    }
  }

  /**
   * Get all favourites
   * @returns {Array} Array of favourite item IDs
   */
  getFavourites() {
    return this.storageService.getFavourites();
  }

  /**
   * Get catalog statistics
   * @returns {Promise<Object>} API response with statistics
   */
  async fetchStatistics() {
    try {
      const stats = await this.itemsRepo.getStatistics();
      const favouriteCount = this.storageService.getFavourites().length;

      return {
        success: true,
        data: {
          ...stats,
          favouriteCount
        },
        error: null
      };
    } catch (error) {
      console.error('Error fetching statistics:', error);
      return {
        success: false,
        data: null,
        error: 'Failed to fetch statistics.'
      };
    }
  }

  /**
   * Get available categories
   * @returns {Promise<Object>} API response with categories
   */
  async fetchCategories() {
    try {
      const categories = this.itemsRepo.getUniqueCategories();
      return {
        success: true,
        data: categories,
        error: null
      };
    } catch (error) {
      console.error('Error fetching categories:', error);
      return {
        success: false,
        data: [],
        error: 'Failed to fetch categories.'
      };
    }
  }

  /**
   * Save user preferences
   * @param {Object} preferences - User preferences object
   * @returns {boolean} Success status
   */
  saveUserPreferences(preferences) {
    return this.storageService.saveUserPreferences(preferences);
  }

  /**
   * Get user preferences
   * @returns {Object} User preferences object
   */
  getUserPreferences() {
    return this.storageService.getUserPreferences();
  }

  /**
   * Clear all user data (favourites and preferences)
   * @returns {boolean} Success status
   */
  clearUserData() {
    return this.storageService.clearAllData();
  }

  /**
   * Health check for the service
   * @returns {Promise<Object>} Service health status
   */
  async healthCheck() {
    try {
      // Quick test of core functionality
      const result = await this.itemsRepo.findAll({ limit: 1 });
      return {
        success: true,
        data: {
          status: 'healthy',
          itemsAvailable: result.totalCount,
          timestamp: new Date().toISOString()
        },
        error: null
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        error: 'Service unavailable'
      };
    }
  }
}

// Export singleton instance
const apiService = new ApiService();
export default apiService;
