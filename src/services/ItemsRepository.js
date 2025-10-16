import itemsData from '../data/items.json';

/**
 * ItemsRepository - Simulates a backend database service
 * Handles all data operations with realistic async behavior
 */
class ItemsRepository {
  constructor() {
    this.data = itemsData;
    this.defaultDelay = 500; // Simulate network latency
  }

  /**
   * Simulate async delay for realistic API behavior
   * @param {number} delay - Delay in milliseconds
   */
  async simulateDelay(delay = this.defaultDelay) {
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Get all items with optional query parameters
   * @param {Object} query - Query options
   * @param {string} query.search - Search term for name
   * @param {string} query.category - Category filter
   * @param {string} query.sortBy - Sort field (price, rating, name)
   * @param {string} query.sortOrder - Sort direction (asc, desc)
   * @param {Array} query.favouriteIds - Array of favourite item IDs for filtering
   * @param {boolean} query.favouritesOnly - Show only favourites
   * @param {number} query.page - Page number for pagination
   * @param {number} query.limit - Items per page
   * @returns {Promise<Object>} Query result with items and metadata
   */
  async findAll(query = {}) {
    await this.simulateDelay();

    let items = [...this.data];
    let totalCount = items.length;

    // Apply search filter
    if (query.search && query.search.trim()) {
      items = this.searchByName(items, query.search.trim());
    }

    // Apply category filter
    if (query.category && query.category !== 'All') {
      items = this.filterByCategory(items, query.category);
    }

    // Apply favourites filter
    if (query.favouritesOnly && query.favouriteIds) {
      items = this.filterByFavourites(items, query.favouriteIds);
    }

    // Apply sorting
    if (query.sortBy) {
      items = this.sortItems(items, query.sortBy, query.sortOrder || 'asc');
    }

    const filteredCount = items.length;

    // Apply pagination
    const { paginatedItems, pagination } = this.paginateResults(
      items, 
      query.page || 1, 
      query.limit || 8
    );

    return {
      items: paginatedItems,
      totalCount,
      filteredCount,
      categories: this.getUniqueCategories(),
      pagination,
      appliedFilters: {
        search: query.search || null,
        category: query.category || null,
        sortBy: query.sortBy || null,
        sortOrder: query.sortOrder || null,
        favouritesOnly: query.favouritesOnly || false
      }
    };
  }

  /**
   * Search items by name (case-insensitive, partial matches)
   * @param {Array} items - Items to search
   * @param {string} searchTerm - Search term
   * @returns {Array} Filtered items
   */
  searchByName(items, searchTerm) {
    const normalizedSearch = searchTerm.toLowerCase();
    return items.filter(item => 
      item.name.toLowerCase().includes(normalizedSearch)
    );
  }

  /**
   * Filter items by category
   * @param {Array} items - Items to filter
   * @param {string} category - Category to filter by
   * @returns {Array} Filtered items
   */
  filterByCategory(items, category) {
    return items.filter(item => item.category === category);
  }

  /**
   * Filter items to show only favourites
   * @param {Array} items - Items to filter
   * @param {Array} favouriteIds - Array of favourite item IDs
   * @returns {Array} Filtered items
   */
  filterByFavourites(items, favouriteIds) {
    return items.filter(item => favouriteIds.includes(item.id));
  }

  /**
   * Sort items by specified field and order
   * @param {Array} items - Items to sort
   * @param {string} sortBy - Field to sort by (price, rating, name)
   * @param {string} order - Sort order (asc, desc)
   * @returns {Array} Sorted items
   */
  sortItems(items, sortBy, order = 'asc') {
    const sortedItems = [...items];
    const multiplier = order === 'desc' ? -1 : 1;

    sortedItems.sort((a, b) => {
      let valueA = a[sortBy];
      let valueB = b[sortBy];

      // Handle string sorting (for name)
      if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }

      if (valueA < valueB) return -1 * multiplier;
      if (valueA > valueB) return 1 * multiplier;
      return 0;
    });

    return sortedItems;
  }

  /**
   * Paginate results
   * @param {Array} items - Items to paginate
   * @param {number} page - Current page (1-based)
   * @param {number} limit - Items per page
   * @returns {Object} Paginated results with metadata
   */
  paginateResults(items, page, limit) {
    const offset = (page - 1) * limit;
    const paginatedItems = items.slice(offset, offset + limit);
    const totalPages = Math.ceil(items.length / limit);

    return {
      paginatedItems,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: items.length,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        startIndex: offset + 1,
        endIndex: Math.min(offset + limit, items.length)
      }
    };
  }

  /**
   * Get unique categories from all items
   * @returns {Array} Array of unique categories
   */
  getUniqueCategories() {
    const categories = [...new Set(this.data.map(item => item.category))];
    return categories.sort();
  }

  /**
   * Find item by ID
   * @param {number} id - Item ID
   * @returns {Promise<Object|null>} Item or null if not found
   */
  async findById(id) {
    await this.simulateDelay(100); // Shorter delay for single item lookup
    return this.data.find(item => item.id === id) || null;
  }

  /**
   * Get statistics about the catalog
   * @returns {Promise<Object>} Catalog statistics
   */
  async getStatistics() {
    await this.simulateDelay(200);
    
    const categories = this.getUniqueCategories();
    const priceRange = {
      min: Math.min(...this.data.map(item => item.price)),
      max: Math.max(...this.data.map(item => item.price))
    };
    const averageRating = (
      this.data.reduce((sum, item) => sum + item.rating, 0) / this.data.length
    ).toFixed(1);

    return {
      totalItems: this.data.length,
      categories: categories.map(category => ({
        name: category,
        count: this.data.filter(item => item.category === category).length
      })),
      priceRange,
      averageRating: parseFloat(averageRating)
    };
  }
}

// Export singleton instance
const itemsRepository = new ItemsRepository();
export default itemsRepository;
