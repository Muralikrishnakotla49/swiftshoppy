import React, { useState } from 'react';
import './OrdersView.css';

export default function OrdersView({ orders, onReturnToShop }) {
  const [activeReviewItem, setActiveReviewItem] = useState(null); // { orderId, itemId }
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittedReviews, setSubmittedReviews] = useState({}); // key: orderId-itemId, value: true

  const handleReviewSubmit = (e, orderId, itemId) => {
    e.preventDefault();
    if (!comment.trim()) return;

    // Simulate submission
    const reviewKey = `${orderId}-${itemId}`;
    setSubmittedReviews({
      ...submittedReviews,
      [reviewKey]: true
    });

    // Reset review state
    setActiveReviewItem(null);
    setComment('');
    setRating(5);
  };

  return (
    <div className="container orders-container">
      <div className="orders-header flex-between">
        <h2>Your Transacted Orders</h2>
        <button className="btn-primary shop-btn flex-center" onClick={onReturnToShop}>
          <span className="material-icons">shopping_bag</span>
          Shop New Goods
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders-state flex-center glassmorphism">
          <span className="material-icons empty-icon">receipt_long</span>
          <h3>No Orders Found</h3>
          <p>You haven't transacted any premium bundles yet.</p>
          <button className="btn-secondary return-btn" onClick={onReturnToShop}>
            Browse Shop Catalog
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card glassmorphism">
              {/* Order Metadata */}
              <div className="order-meta-header flex-between">
                <div className="meta-left text-left">
                  <span className="order-id mono">{order.id}</span>
                  <span className="order-date">{order.date}</span>
                </div>
                <div className="meta-right text-right">
                  <span className="status-badge flex-center">
                    <span className="material-icons status-icon">check_circle</span>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="order-items">
                {order.items.map((item) => {
                  const isReviewed = submittedReviews[`${order.id}-${item.id}`];
                  const isReviewing = activeReviewItem?.orderId === order.id && activeReviewItem?.itemId === item.id;

                  return (
                    <div key={`${item.id}-${item.selectedColor || 'default'}`} className="order-item-row">
                      <div className="order-item-flex flex-between">
                        <div className="order-item-details">
                          <img src={item.image} alt={item.name} className="order-item-thumb" />
                          <div className="order-item-text text-left">
                            <h4>{item.name}</h4>
                            <p className="item-spec-text">
                              Category: {item.category}
                              {item.selectedColor && (
                                <span className="flex-center inline-color">
                                  Color: <span className="color-dot" style={{ backgroundColor: item.selectedColor }} />
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="order-item-price-qty text-right">
                          <span className="item-qty-label">{item.quantity} x </span>
                          <span className="item-price-val">₹{item.price.toLocaleString('en-IN')}</span>
                          
                          {/* Review buttons */}
                          <div className="item-review-trigger">
                            {isReviewed ? (
                              <div className="review-submitted flex-center">
                                <span className="material-icons success-check">check_circle</span>
                                <span>Review submitted successfully!</span>
                              </div>
                            ) : (
                              !isReviewing && (
                                <button 
                                  className="btn-secondary review-action-btn flex-center"
                                  onClick={() => {
                                    setActiveReviewItem({ orderId: order.id, itemId: item.id });
                                  }}
                                >
                                  <span className="material-icons btn-icon">rate_review</span>
                                  Review Item
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Inline Review Form */}
                      {isReviewing && (
                        <form 
                          className="inline-review-form glassmorphism"
                          onSubmit={(e) => handleReviewSubmit(e, order.id, item.id)}
                        >
                          <div className="review-form-header flex-between">
                            <h5>Review for {item.name}</h5>
                            <button 
                              type="button" 
                              className="cancel-review-btn flex-center"
                              onClick={() => setActiveReviewItem(null)}
                            >
                              <span className="material-icons">close</span>
                            </button>
                          </div>

                          <div className="form-row-item">
                            <div className="form-group-item">
                              <label>Rating</label>
                              <select 
                                value={rating} 
                                onChange={(e) => setRating(Number(e.target.value))}
                              >
                                <option value={5}>5 Stars - Outstanding</option>
                                <option value={4}>4 Stars - Great</option>
                                <option value={3}>3 Stars - Average</option>
                                <option value={2}>2 Stars - Poor</option>
                                <option value={1}>1 Star - Bad</option>
                              </select>
                            </div>
                          </div>

                          <div className="form-group-item">
                            <label htmlFor={`comment-${order.id}-${item.id}`}>Your Review</label>
                            <textarea 
                              id={`comment-${order.id}-${item.id}`}
                              rows={3} 
                              placeholder="Write your feedback..."
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              required
                            />
                          </div>

                          <button type="submit" className="btn-primary submit-btn flex-center">
                            Submit Feedback
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Order Footer Totals */}
              <div className="order-totals-footer flex-between">
                <div className="shipping-address text-left">
                  <span className="address-label">Shipping Address:</span>
                  <p>{order.address}</p>
                </div>
                <div className="totals-details text-right">
                  <div className="totals-line">
                    <span className="label">Subtotal:</span>
                    <span className="val">₹{order.subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="totals-line">
                    <span className="label">Shipping:</span>
                    <span className="val">{order.shipping === 0 ? 'FREE' : `₹${order.shipping.toLocaleString('en-IN')}`}</span>
                  </div>
                  {order.financing && (
                    <div className="totals-line financing-line">
                      <span className="badge-financing">SwiftCard Financing Enabled</span>
                    </div>
                  )}
                  <hr className="totals-divider" />
                  <div className="totals-line grand-total-line">
                    <span className="label">Grand Total:</span>
                    <span className="val">₹{order.total.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
