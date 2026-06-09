import React from 'react';
import './ProductCard.css';

export default function ProductCard({ product, onProductClick, onAddToCart }) {
  const { id, name, category, price, originalPrice, rating, reviewCount, image, tag } = product;

  return (
    <div className="product-card hover-scale" onClick={() => onProductClick(product)}>
      <div className="card-image-box">
        {tag && (
          <span className={`card-badge-tag ${tag.includes('OFF') ? 'sale-tag' : 'new-tag'}`}>
            {tag}
          </span>
        )}
        <img src={image} alt={name} className="card-image" loading="lazy" />
        <button 
          className="quick-add-btn" 
          onClick={(e) => {
            e.stopPropagation(); // prevent opening details modal
            onAddToCart(product);
          }}
          title="Add to Shopping Cart"
        >
          <span className="material-icons">add_shopping_cart</span>
        </button>
      </div>

      <div className="card-details">
        <div className="card-meta flex-between">
          <span className="card-category">{category}</span>
          <div className="card-rating flex-center">
            <span className="material-icons star-icon">star</span>
            <span className="rating-val">{rating.toFixed(1)}</span>
            <span className="review-count">({reviewCount})</span>
          </div>
        </div>

        <h3 className="card-title">{name}</h3>

        <div className="card-price-row flex-between">
          <div className="price-box">
            {originalPrice && <span className="original-price">₹{originalPrice.toLocaleString('en-IN')}</span>}
            <span className="current-price">₹{price.toLocaleString('en-IN')}</span>
          </div>
          <button 
            className="details-link-btn"
            onClick={(e) => {
              e.stopPropagation();
              onProductClick(product);
            }}
          >
            Explore
            <span className="material-icons arrow-icon">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
