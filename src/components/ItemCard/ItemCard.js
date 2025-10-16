import React from 'react';
import './ItemCard.css';

const ItemCard = ({ 
  item, 
  onToggleFavourite, 
  isLoading = false, 
  className = '' 
}) => {
  const handleFavouriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleFavourite && !isLoading) {
      onToggleFavourite(item.id);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const renderStarRating = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <span key={`star-${i}`} className="star star--filled" aria-hidden="true">
          ★
        </span>
      );
    }
    
    // Half star
    if (hasHalfStar) {
      stars.push(
        <span key="half-star" className="star star--half" aria-hidden="true">
          ★
        </span>
      );
    }
    
    // Empty stars
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <span key={`empty-${i}`} className="star star--empty" aria-hidden="true">
          ☆
        </span>
      );
    }
    
    return stars;
  };

  const cardClasses = [
    'item-card',
    isLoading && 'item-card--loading',
    item.isFavourite && 'item-card--favourite',
    className
  ].filter(Boolean).join(' ');

  return (
    <article 
      className={cardClasses}
      aria-label={`${item.name} - ${formatPrice(item.price)}`}
    >
      <div className="item-card__header">
        <div className="item-card__category">
          <span className="category-badge">{item.category}</span>
        </div>
        <button
          className={`favourite-button ${item.isFavourite ? 'favourite-button--active' : ''}`}
          onClick={handleFavouriteClick}
          disabled={isLoading}
          aria-label={`${item.isFavourite ? 'Remove from' : 'Add to'} favourites`}
          title={`${item.isFavourite ? 'Remove from' : 'Add to'} favourites`}
        >
          <span className="favourite-icon" aria-hidden="true">
            {item.isFavourite ? '★' : '☆'}
          </span>
          {isLoading && (
            <span className="favourite-loading" aria-hidden="true">⟳</span>
          )}
        </button>
      </div>

      <div className="item-card__content">
        <h3 className="item-card__name">
          {item.name}
        </h3>

        <div className="item-card__rating">
          <div className="star-rating" role="img" aria-label={`Rating: ${item.rating} out of 5 stars`}>
            {renderStarRating(item.rating)}
          </div>
          <span className="rating-value">({item.rating})</span>
        </div>

        <div className="item-card__price">
          <span className="price-value">{formatPrice(item.price)}</span>
        </div>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="item-card__loading-overlay" aria-hidden="true">
          <div className="loading-spinner loading-spinner--small">
            <div className="loading-spinner__inner"></div>
          </div>
        </div>
      )}
    </article>
  );
};

// Skeleton loading component for better UX
export const ItemCardSkeleton = ({ className = '' }) => {
  return (
    <div className={`item-card item-card--skeleton ${className}`} aria-hidden="true">
      <div className="item-card__header">
        <div className="skeleton skeleton--category"></div>
        <div className="skeleton skeleton--favourite"></div>
      </div>
      <div className="item-card__content">
        <div className="skeleton skeleton--name"></div>
        <div className="skeleton skeleton--rating"></div>
        <div className="skeleton skeleton--price"></div>
      </div>
    </div>
  );
};

export default ItemCard;
