import React from 'react';
import useItems from './hooks/useItems';
import useFavourites from './hooks/useFavourites';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';
import ItemCard, { ItemCardSkeleton } from './components/ItemCard/ItemCard';
import './App.css';

/**
 * Main Catalog Application
 * Implements search, filtering, sorting, pagination, and favourites
 */
function App() {
  const {
    items,
    loading,
    error,
    totalCount,
    filteredCount,
    categories,
    pagination,
    searchTerm,
    selectedCategory,
    sortBy,
    sortOrder,
    showFavouritesOnly,
    handleSearch,
    handleCategoryChange,
    toggleSortOrder,
    handleToggleFavouritesOnly,
    handlePageChange,
    goToNextPage,
    goToPrevPage,
    resetFilters,
    refreshItems,
    isEmpty,
    hasActiveFilters,
    hasResults
  } = useItems();

  const {
    toggleFavourite,
    loading: favouriteLoading,
    error: favouriteError,
    favouriteCount
  } = useFavourites();

  // Handle favourite toggle with immediate visual feedback
  const handleFavouriteToggle = async (itemId) => {
    // Call the favourite toggle API
    const result = await toggleFavourite(itemId);
    
    if (result.success) {
      // Immediately refresh the items to show the updated favourite status
      refreshItems();
    }
  };

  // Render loading skeletons
  const renderSkeletons = () => {
    return Array.from({ length: 8 }, (_, index) => (
      <ItemCardSkeleton key={`skeleton-${index}`} />
    ));
  };

  // Render empty state
  const renderEmptyState = () => {
    if (hasActiveFilters) {
      return (
        <div className="empty-state" role="status">
          <div className="empty-state__icon">🔍</div>
          <h3 className="empty-state__title">No items found</h3>
          <p className="empty-state__message">
            Try adjusting your search or filter criteria
          </p>
          <button 
            className="btn btn--secondary"
            onClick={resetFilters}
          >
            Clear All Filters
          </button>
        </div>
      );
    }

    return (
      <div className="empty-state" role="status">
        <div className="empty-state__icon">📦</div>
        <h3 className="empty-state__title">No items available</h3>
        <p className="empty-state__message">
          Check back later for new products
        </p>
      </div>
    );
  };

  // Render error state
  const renderError = () => {
    return (
      <div className="error-state" role="alert">
        <div className="error-state__icon">⚠️</div>
        <h3 className="error-state__title">Something went wrong</h3>
        <p className="error-state__message">{error}</p>
        <button 
          className="btn btn--primary"
          onClick={refreshItems}
        >
          Try Again
        </button>
      </div>
    );
  };

  // Render pagination controls
  const renderPagination = () => {
    if (!pagination || pagination.totalPages <= 1) return null;

    const { currentPage, totalPages, hasNextPage, hasPrevPage } = pagination;

    return (
      <nav className="pagination" role="navigation" aria-label="Pagination">
        <button
          className="pagination__btn pagination__btn--prev"
          onClick={goToPrevPage}
          disabled={!hasPrevPage}
          aria-label="Go to previous page"
        >
          ← Previous
        </button>
        
        <span className="pagination__info">
          Page {currentPage} of {totalPages}
        </span>
        
        <button
          className="pagination__btn pagination__btn--next"
          onClick={goToNextPage}
          disabled={!hasNextPage}
          aria-label="Go to next page"
        >
          Next →
        </button>
      </nav>
    );
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="container">
          <h1 className="app-title">Product Catalog</h1>
          <p className="app-subtitle">
            Discover and save your favorite items
          </p>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          {/* Controls */}
          <div className="controls">
            {/* Search */}
            <div className="search-section">
              <div className="search-input-group">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search items..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  aria-label="Search items"
                />
                <span className="search-icon" aria-hidden="true">🔍</span>
              </div>
            </div>

            {/* Filters */}
            <div className="filters-section">
              <div className="filter-group">
                <label htmlFor="category-select" className="filter-label">
                  Category:
                </label>
                <select
                  id="category-select"
                  className="filter-select"
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Sort by:</label>
                <div className="sort-buttons">
                  <button
                    className={`sort-btn ${sortBy === 'price' ? 'sort-btn--active' : ''}`}
                    onClick={() => toggleSortOrder('price')}
                    aria-label={`Sort by price ${sortBy === 'price' && sortOrder === 'asc' ? 'descending' : 'ascending'}`}
                  >
                    Price {sortBy === 'price' && (sortOrder === 'desc' ? '↓' : '↑')}
                  </button>
                  <button
                    className={`sort-btn ${sortBy === 'rating' ? 'sort-btn--active' : ''}`}
                    onClick={() => toggleSortOrder('rating')}
                    aria-label={`Sort by rating ${sortBy === 'rating' && sortOrder === 'asc' ? 'descending' : 'ascending'}`}
                  >
                    Rating {sortBy === 'rating' && (sortOrder === 'desc' ? '↓' : '↑')}
                  </button>
                  <button
                    className={`sort-btn ${sortBy === 'name' ? 'sort-btn--active' : ''}`}
                    onClick={() => toggleSortOrder('name')}
                    aria-label={`Sort by name ${sortBy === 'name' && sortOrder === 'asc' ? 'descending' : 'ascending'}`}
                  >
                    Name {sortBy === 'name' && (sortOrder === 'desc' ? '↓' : '↑')}
                  </button>
                </div>
              </div>

              <div className="filter-group">
                <label className="favourites-toggle">
                  <input
                    type="checkbox"
                    checked={showFavouritesOnly}
                    onChange={handleToggleFavouritesOnly}
                    aria-describedby="favourites-help"
                  />
                  <span className="favourites-toggle__label">
                    Show favourites only ({favouriteCount})
                  </span>
                </label>
                <small id="favourites-help" className="help-text">
                  Toggle to view only your favourite items
                </small>
              </div>
            </div>
          </div>

          {/* Results summary */}
          {!loading && (
            <div className="results-summary" role="status" aria-live="polite">
              <p>
                {hasActiveFilters 
                  ? `Showing ${filteredCount} of ${totalCount} items`
                  : `Showing ${totalCount} items`
                }
              </p>
            </div>
          )}

          {/* Error display */}
          {favouriteError && (
            <div className="alert alert--warning" role="alert">
              {favouriteError}
            </div>
          )}

          {/* Content */}
          <div className="content">
            {error ? (
              renderError()
            ) : loading ? (
              <div className="items-grid">
                {renderSkeletons()}
              </div>
            ) : isEmpty ? (
              renderEmptyState()
            ) : (
              <>
                <div className="items-grid" role="grid">
                  {items.map(item => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      onToggleFavourite={handleFavouriteToggle}
                      isLoading={favouriteLoading}
                    />
                  ))}
                </div>
                {renderPagination()}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
