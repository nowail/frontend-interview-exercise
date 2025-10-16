import { useState, useEffect, useCallback, useRef } from 'react';
import ApiService from '../services/ApiService';

/**
 * useItems - Main hook for managing catalog items
 * Handles fetching, filtering, sorting, and pagination
 */
export const useItems = () => {
  // State for items and metadata
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);

  // State for filters and sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  
  // Force refresh trigger
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Ref to track if component is mounted (to avoid state updates after unmount)
  const isMountedRef = useRef(true);

  // Debounced search implementation
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const searchTimeoutRef = useRef(null);

  // Component mount/unmount tracking
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Debounce search term
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, selectedCategory, sortBy, sortOrder, showFavouritesOnly]);

  // Fetch items when filters or pagination change
  useEffect(() => {
    const fetchItems = async () => {
      if (!isMountedRef.current) return;

      setLoading(true);
      setError(null);

      try {
        const options = {
          search: debouncedSearchTerm,
          category: selectedCategory,
          sortBy: sortBy || undefined,
          sortOrder: sortOrder,
          favouritesOnly: showFavouritesOnly,
          page: currentPage,
          limit: itemsPerPage
        };

        const response = await ApiService.fetchItems(options);

        if (response.success && isMountedRef.current) {
          setItems(response.data.items);
          setTotalCount(response.data.totalCount);
          setFilteredCount(response.data.filteredCount);
          setCategories(response.data.categories);
          setPagination(response.data.pagination);
        } else if (isMountedRef.current) {
          setError(response.error || 'Failed to fetch items');
          setItems([]);
        }
      } catch (err) {
        if (isMountedRef.current) {
          console.error('Error in fetchItems:', err);
          setError('An unexpected error occurred');
          setItems([]);
        }
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };

    fetchItems();
  }, [debouncedSearchTerm, selectedCategory, sortBy, sortOrder, showFavouritesOnly, currentPage, itemsPerPage, refreshTrigger]);

  // Handle search input
  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  // Handle category filter
  const handleCategoryChange = useCallback((category) => {
    setSelectedCategory(category);
  }, []);

  // Handle sorting
  const handleSort = useCallback((field, order = 'asc') => {
    setSortBy(field);
    setSortOrder(order);
  }, []);

  // Toggle sort order for the same field
  const toggleSortOrder = useCallback((field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  }, [sortBy]);

  // Handle favourites filter toggle
  const handleToggleFavouritesOnly = useCallback(() => {
    setShowFavouritesOnly(prev => !prev);
  }, []);

  // Handle pagination
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  const goToFirstPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  const goToLastPage = useCallback(() => {
    if (pagination) {
      setCurrentPage(pagination.totalPages);
    }
  }, [pagination]);

  const goToNextPage = useCallback(() => {
    if (pagination && pagination.hasNextPage) {
      setCurrentPage(prev => prev + 1);
    }
  }, [pagination]);

  const goToPrevPage = useCallback(() => {
    if (pagination && pagination.hasPrevPage) {
      setCurrentPage(prev => prev - 1);
    }
  }, [pagination]);

  // Reset all filters
  const resetFilters = useCallback(() => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setSelectedCategory('All');
    setSortBy('');
    setSortOrder('asc');
    setShowFavouritesOnly(false);
    setCurrentPage(1);
  }, []);

  // Refresh data (useful for after favourite changes)
  const refreshItems = useCallback(() => {
    // Force a re-fetch by incrementing trigger
    setRefreshTrigger(prev => prev + 1);
  }, []);

  // Check if any filters are active
  const hasActiveFilters = debouncedSearchTerm || 
    selectedCategory !== 'All' || 
    sortBy || 
    showFavouritesOnly;

  // Get current filter summary
  const getFilterSummary = useCallback(() => {
    const filters = [];
    
    if (debouncedSearchTerm) {
      filters.push(`Search: "${debouncedSearchTerm}"`);
    }
    
    if (selectedCategory !== 'All') {
      filters.push(`Category: ${selectedCategory}`);
    }
    
    if (sortBy) {
      filters.push(`Sort: ${sortBy} (${sortOrder})`);
    }
    
    if (showFavouritesOnly) {
      filters.push('Favourites only');
    }
    
    return filters;
  }, [debouncedSearchTerm, selectedCategory, sortBy, sortOrder, showFavouritesOnly]);

  return {
    // Data
    items,
    loading,
    error,
    totalCount,
    filteredCount,
    categories,
    pagination,

    // Filter states
    searchTerm,
    debouncedSearchTerm,
    selectedCategory,
    sortBy,
    sortOrder,
    showFavouritesOnly,
    currentPage,
    itemsPerPage,

    // Actions
    handleSearch,
    handleCategoryChange,
    handleSort,
    toggleSortOrder,
    handleToggleFavouritesOnly,
    handlePageChange,
    goToFirstPage,
    goToLastPage,
    goToNextPage,
    goToPrevPage,
    resetFilters,
    refreshItems,

    // Computed values
    hasActiveFilters,
    getFilterSummary,
    
    // Status flags
    isEmpty: !loading && items.length === 0,
    isFiltered: hasActiveFilters,
    hasResults: items.length > 0
  };
};

export default useItems;
