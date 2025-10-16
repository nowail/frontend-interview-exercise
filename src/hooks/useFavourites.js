import { useState, useEffect, useCallback } from 'react';
import ApiService from '../services/ApiService';

/**
 * useFavourites - Hook for managing favourite items
 * Handles toggling, persistence, and optimistic updates
 */
export const useFavourites = () => {
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load initial favourites on mount
  useEffect(() => {
    const initialFavourites = ApiService.getFavourites();
    setFavourites(initialFavourites);
  }, []);

  // Toggle favourite with optimistic updates
  const toggleFavourite = useCallback(async (itemId) => {
    // Optimistic update
    const isCurrentlyFavourite = favourites.includes(itemId);
    const optimisticFavourites = isCurrentlyFavourite
      ? favourites.filter(id => id !== itemId)
      : [...favourites, itemId];
    
    setFavourites(optimisticFavourites);
    setLoading(true);
    setError(null);

    try {
      const response = await ApiService.toggleFavourite(itemId);
      
      if (response.success) {
        // Update with actual response data
        setFavourites(response.data.favourites);
        return {
          success: true,
          isFavourite: response.data.isFavourite,
          itemId: response.data.itemId
        };
      } else {
        // Revert optimistic update on failure
        setFavourites(favourites);
        setError(response.error);
        return {
          success: false,
          error: response.error
        };
      }
    } catch (err) {
      // Revert optimistic update on error
      setFavourites(favourites);
      const errorMessage = 'Failed to update favourite status';
      setError(errorMessage);
      console.error('Error toggling favourite:', err);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  }, [favourites]);

  // Check if item is favourite
  const isFavourite = useCallback((itemId) => {
    return favourites.includes(itemId);
  }, [favourites]);

  // Add to favourites (if not already favourite)
  const addToFavourites = useCallback(async (itemId) => {
    if (!isFavourite(itemId)) {
      return await toggleFavourite(itemId);
    }
    return { success: true, isFavourite: true, itemId };
  }, [isFavourite, toggleFavourite]);

  // Remove from favourites (if currently favourite)
  const removeFromFavourites = useCallback(async (itemId) => {
    if (isFavourite(itemId)) {
      return await toggleFavourite(itemId);
    }
    return { success: true, isFavourite: false, itemId };
  }, [isFavourite, toggleFavourite]);

  // Get favourite count
  const getFavouriteCount = useCallback(() => {
    return favourites.length;
  }, [favourites]);

  // Clear all favourites
  const clearAllFavourites = useCallback(async () => {
    const previousFavourites = [...favourites];
    
    // Optimistic update
    setFavourites([]);
    setLoading(true);
    setError(null);

    try {
      // Toggle off each favourite
      const results = await Promise.allSettled(
        previousFavourites.map(itemId => ApiService.toggleFavourite(itemId))
      );

      // Check if all operations succeeded
      const failures = results.filter(result => 
        result.status === 'rejected' || !result.value.success
      );

      if (failures.length === 0) {
        return { success: true, cleared: previousFavourites.length };
      } else {
        // Some operations failed, get current state
        const currentFavourites = ApiService.getFavourites();
        setFavourites(currentFavourites);
        const errorMessage = `Failed to clear ${failures.length} favourites`;
        setError(errorMessage);
        return { 
          success: false, 
          error: errorMessage,
          partialSuccess: true,
          cleared: previousFavourites.length - currentFavourites.length
        };
      }
    } catch (err) {
      // Revert to previous state
      setFavourites(previousFavourites);
      const errorMessage = 'Failed to clear favourites';
      setError(errorMessage);
      console.error('Error clearing favourites:', err);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [favourites]);

  // Bulk toggle favourites
  const bulkToggleFavourites = useCallback(async (itemIds, shouldAdd = true) => {
    setLoading(true);
    setError(null);

    try {
      const results = await Promise.allSettled(
        itemIds.map(itemId => {
          const isCurrentlyFavourite = isFavourite(itemId);
          // Only toggle if the current state doesn't match desired state
          if ((shouldAdd && !isCurrentlyFavourite) || (!shouldAdd && isCurrentlyFavourite)) {
            return toggleFavourite(itemId);
          }
          return Promise.resolve({ success: true, skipped: true, itemId });
        })
      );

      const failures = results.filter(result => 
        result.status === 'rejected' || 
        (result.value && !result.value.success && !result.value.skipped)
      );

      const successes = results.filter(result => 
        result.status === 'fulfilled' && result.value && result.value.success
      );

      if (failures.length === 0) {
        return { 
          success: true, 
          processed: successes.length,
          action: shouldAdd ? 'added' : 'removed'
        };
      } else {
        const errorMessage = `Failed to ${shouldAdd ? 'add' : 'remove'} ${failures.length} items`;
        setError(errorMessage);
        return { 
          success: false, 
          error: errorMessage,
          partialSuccess: successes.length > 0,
          processed: successes.length,
          failed: failures.length
        };
      }
    } catch (err) {
      const errorMessage = `Failed to bulk ${shouldAdd ? 'add' : 'remove'} favourites`;
      setError(errorMessage);
      console.error('Error in bulk toggle:', err);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [isFavourite, toggleFavourite]);

  // Refresh favourites from storage (useful after external changes)
  const refreshFavourites = useCallback(() => {
    const currentFavourites = ApiService.getFavourites();
    setFavourites(currentFavourites);
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    favourites,
    loading,
    error,

    // Actions
    toggleFavourite,
    addToFavourites,
    removeFromFavourites,
    clearAllFavourites,
    bulkToggleFavourites,
    refreshFavourites,
    clearError,

    // Utilities
    isFavourite,
    getFavouriteCount,

    // Computed values
    hasFavourites: favourites.length > 0,
    favouriteCount: favourites.length
  };
};

export default useFavourites;
