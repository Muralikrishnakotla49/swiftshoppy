import React, { useState } from 'react';
import './ProductModal.css';

export default function ProductModal({ product, onClose, onAddToCart }) {
  if (!product) return null;

  const { id, name, category, brand, price, originalPrice, rating, reviewCount, image, description, tag, colors, features, specs } = product;
  const [selectedColor, setSelectedColor] = useState(colors ? colors[0] : null);
  const [reviews, setReviews] = useState([
    { id: 1, user: "Elena Rostova", rating: 5, date: "June 2, 2026", content: "Absolutely stellar build quality. The battery optimization and premium finish exceed expectations.", verified: true },
    { id: 2, user: "Marcus Vance", rating: 4, date: "May 28, 2026", content: "Very fast delivery. Product works beautifully and integrates smoothly. Extremely satisfied.", verified: true }
  ]);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;

    const newRev = {
      id: Date.now(),
      user: "Current User",
      rating: newReviewRating,
      date: "Today",
      content: newReviewText,
      verified: true
    };

    setReviews([newRev, ...reviews]);
    setNewReviewText('');
  };

  return (
    <div className="overlay active modal-overlay" onClick={onClose}>
      <div className="modal-card glassmorphism" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn flex-center" onClick={onClose}>
          <span className="material-icons">close</span>
        </button>

        <div className="modal-body-scroll">
          {/* Main Product Columns */}
          <div className="modal-grid">
            {/* Left Column: Image */}
            <div className="modal-image-box">
              {tag && <span className="modal-badge-tag">{tag}</span>}
              <img src={image} alt={name} className="modal-image" />
            </div>

            {/* Right Column: Information */}
            <div className="modal-info-box">
              <span className="info-category">{category}</span>
              <h2 className="info-title">{name}</h2>
              <p className="info-brand">Brand: {brand}</p>

              <div className="info-rating flex-center">
                <div className="stars flex-center">
                  {[...Array(5)].map((_, i) => (
                    <span 
                      key={i} 
                      className={`material-icons ${i < Math.floor(rating) ? 'star-filled' : 'star-empty'}`}
                    >
                      star
                    </span>
                  ))}
                </div>
                <span className="rating-text">{rating.toFixed(1)} rating</span>
                <span className="rating-divider">•</span>
                <span className="review-text">{reviewCount} reviews</span>
              </div>

              <div className="info-price">
                <span className="price-tag">₹{price.toLocaleString('en-IN')}</span>
                {originalPrice && <span className="price-original">₹{originalPrice.toLocaleString('en-IN')}</span>}
              </div>

              <p className="info-description">{description}</p>

              {/* Colors selector */}
              {colors && colors.length > 0 && (
                <div className="selector-group">
                  <h4 className="selector-label">Select Color</h4>
                  <div className="color-options flex-center">
                    {colors.map((color) => (
                      <button
                        key={color}
                        className={`color-circle-btn ${selectedColor === color ? 'active' : ''}`}
                        style={{ backgroundColor: color }}
                        onClick={() => setSelectedColor(color)}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Action Button */}
              <button 
                className="btn-primary modal-action-btn flex-center"
                onClick={() => {
                  onAddToCart({ ...product, selectedColor });
                  onClose();
                }}
              >
                <span className="material-icons btn-icon">add_shopping_cart</span>
                Add to Shopping Cart
              </button>
            </div>
          </div>

          <hr className="modal-divider" />

          {/* Specs & Features Grid */}
          <div className="modal-details-sections">
            {/* Left: Specifications */}
            {specs && specs.length > 0 && (
              <div className="specs-section">
                <h3>Technical Specifications</h3>
                <ul className="specs-list">
                  {specs.map((spec, i) => (
                    <li key={i}>{spec}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Right: Key Features */}
            {features && features.length > 0 && (
              <div className="features-section">
                <h3>Key Features</h3>
                <div className="features-grid">
                  {features.map((feature, i) => (
                    <div key={i} className="feature-item">
                      <div className="feature-icon-box flex-center">
                        <span className="material-icons">{feature.icon}</span>
                      </div>
                      <div className="feature-text">
                        <h5>{feature.title}</h5>
                        <p>{feature.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <hr className="modal-divider" />

          {/* Reviews Area */}
          <div className="reviews-area">
            <h3>Customer Feedback</h3>

            <div className="reviews-layout">
              {/* Reviews List */}
              <div className="reviews-list">
                {reviews.map((rev) => (
                  <div key={rev.id} className="review-card">
                    <div className="review-card-header flex-between">
                      <div>
                        <span className="reviewer-name">{rev.user}</span>
                        {rev.verified && (
                          <span className="verified-badge flex-center">
                            <span className="material-icons badge-check">verified</span>
                            Verified Purchase
                          </span>
                        )}
                      </div>
                      <span className="review-date">{rev.date}</span>
                    </div>

                    <div className="review-rating-stars flex-center">
                      {[...Array(5)].map((_, i) => (
                        <span 
                          key={i} 
                          className={`material-icons ${i < rev.rating ? 'star-filled' : 'star-empty'}`}
                        >
                          star
                        </span>
                      ))}
                    </div>

                    <p className="review-content">{rev.content}</p>
                  </div>
                ))}
              </div>

              {/* Add Review Form */}
              <form onSubmit={handleAddReview} className="add-review-form glassmorphism">
                <h4>Write a Review</h4>
                
                <div className="review-form-group">
                  <label>Select Rating</label>
                  <select 
                    value={newReviewRating} 
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                  >
                    <option value={5}>5 Stars - Outstanding</option>
                    <option value={4}>4 Stars - Great</option>
                    <option value={3}>3 Stars - Average</option>
                    <option value={2}>2 Stars - Mediocre</option>
                    <option value={1}>1 Star - Poor</option>
                  </select>
                </div>

                <div className="review-form-group">
                  <label htmlFor="review-text">Your Review</label>
                  <textarea 
                    id="review-text"
                    rows={4} 
                    placeholder="Share your experience with this product..." 
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-primary submit-review-btn">
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
