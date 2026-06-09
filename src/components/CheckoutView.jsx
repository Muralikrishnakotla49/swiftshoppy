import React, { useState } from 'react';
import { api } from '../api';
import './CheckoutView.css';

export default function CheckoutView({ cartItems, user, onOrderSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    name: user ? user.name : '',
    email: user ? user.email : '',
    address: '',
    city: '',
    zip: '',
    cardNum: '',
    cardExpiry: '',
    cardCvc: '',
    financing: false
  });
  const [loadingStep, setLoadingStep] = useState(0); // 0: Idle, 1: Authorizing, 2: Redirecting, 3: Completed
  const [error, setError] = useState('');

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal > 9999 ? 0 : 499;
  const total = subtotal + shipping;
  const monthlyPayment = Math.round(total / 24);

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [id]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Quick form validations
    if (!formData.address || !formData.city || !formData.zip || !formData.cardNum || !formData.cardExpiry || !formData.cardCvc) {
      setError('Please complete all fields to proceed with your transaction.');
      return;
    }

    // Begin simulated payment gateway sequence
    setLoadingStep(1); // Authorizing Gateway

    setTimeout(() => {
      setLoadingStep(2); // Redirecting Auth
      
      setTimeout(() => {
        setLoadingStep(3); // Completed

        setTimeout(async () => {
          const transactedOrder = {
            id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
            date: new Date().toLocaleDateString(),
            items: [...cartItems],
            subtotal,
            shipping,
            total,
            financing: formData.financing,
            status: 'Delivered',
            address: `${formData.address}, ${formData.city}, ${formData.zip}`,
            userEmail: user ? user.email : formData.email
          };

          try {
            const savedOrder = await api.createOrder(transactedOrder);
            onOrderSuccess(savedOrder);
          } catch (err) {
            console.error('Error placing order:', err);
            setError(err.message || 'Failed to place order on database server. Please try again.');
            setLoadingStep(0); // Reset loading state to show checkout form and error
          }
        }, 1200);
      }, 1500);
    }, 1500);
  };

  if (loadingStep > 0) {
    return (
      <div className="checkout-loading-screen flex-center">
        <div className="loading-card glassmorphism flex-center">
          {loadingStep === 1 && (
            <>
              <div className="spinner"></div>
              <h4>Authorizing Gateway...</h4>
              <p>Establishing secure link with SwiftGateway. Please do not close this window.</p>
            </>
          )}

          {loadingStep === 2 && (
            <>
              <span className="material-icons redirect-icon animate-pulse">vpn_lock</span>
              <h4>SwiftGateway Auth Redirect</h4>
              <p>Simulating 256-bit encrypted authentication handshake...</p>
            </>
          )}

          {loadingStep === 3 && (
            <>
              <span className="material-icons success-icon">check_circle</span>
              <h4>Payment Authorized!</h4>
              <p>Your order was securely processed. Generating order receipt...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container checkout-container">
      <div className="checkout-header flex-between">
        <h2>Secure Checkout</h2>
        <button className="btn-secondary back-btn flex-center" onClick={onCancel}>
          <span className="material-icons">arrow_back</span>
          Return to Gallery
        </button>
      </div>

      {error && (
        <div className="checkout-alert error-alert flex-center">
          <span className="material-icons">warning</span>
          <span>{error}</span>
        </div>
      )}

      <div className="checkout-grid">
        {/* Left: Checkout Form */}
        <form onSubmit={handleSubmit} className="checkout-form glassmorphism">
          <h3>Billing Details</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input 
                type="text" 
                id="name" 
                value={formData.name} 
                onChange={handleChange}
                required 
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input 
                type="email" 
                id="email" 
                value={formData.email} 
                onChange={handleChange}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="address">Street Address</label>
            <input 
              type="text" 
              id="address" 
              placeholder="123 Premium Lane" 
              value={formData.address} 
              onChange={handleChange}
              required 
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input 
                type="text" 
                id="city" 
                placeholder="San Francisco" 
                value={formData.city} 
                onChange={handleChange}
                required 
              />
            </div>
            <div className="form-group">
              <label htmlFor="zip">ZIP / Postal Code</label>
              <input 
                type="text" 
                id="zip" 
                placeholder="94107" 
                value={formData.zip} 
                onChange={handleChange}
                required 
              />
            </div>
          </div>

          <hr className="form-divider" />

          <h3>Card Payment</h3>
          <div className="form-group">
            <label htmlFor="cardNum">Card Number</label>
            <div className="input-with-icon">
              <span className="material-icons input-icon">credit_card</span>
              <input 
                type="text" 
                id="cardNum" 
                placeholder="4000 1234 5678 9010" 
                value={formData.cardNum} 
                onChange={handleChange}
                required 
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="cardExpiry">Expiration Date</label>
              <input 
                type="text" 
                id="cardExpiry" 
                placeholder="MM/YY" 
                value={formData.cardExpiry} 
                onChange={handleChange}
                required 
              />
            </div>
            <div className="form-group">
              <label htmlFor="cardCvc">CVC</label>
              <input 
                type="text" 
                id="cardCvc" 
                placeholder="123" 
                value={formData.cardCvc} 
                onChange={handleChange}
                required 
              />
            </div>
          </div>

          <hr className="form-divider" />

          <h3>Financing Options</h3>
          <div className="financing-box">
            <div className="financing-checkbox flex-center">
              <input 
                type="checkbox" 
                id="financing" 
                checked={formData.financing} 
                onChange={handleChange}
              />
              <label htmlFor="financing">
                Enable <strong>SwiftCard Financing</strong>
              </label>
            </div>
            <p className="financing-detail">
              Pay <strong>₹{monthlyPayment.toLocaleString('en-IN')}/month</strong> for 24 months with SwiftCard Financing. Interest-free.
            </p>
          </div>

          <button type="submit" className="btn-primary place-order-btn flex-center">
            <span className="material-icons btn-icon">shield</span>
            Place Order Securely (₹{total.toLocaleString('en-IN')})
          </button>
        </form>

        {/* Right: Order Summary */}
        <div className="order-summary-box glassmorphism">
          <h3>Order Summary</h3>
          
          <div className="summary-items-list">
            {cartItems.map((item) => (
              <div key={`${item.id}-${item.selectedColor || 'default'}`} className="summary-item flex-between">
                <div className="item-info text-left">
                  <span className="item-qty">{item.quantity}x</span>
                  <span className="summary-item-name">{item.name}</span>
                  {item.selectedColor && (
                    <span 
                      className="summary-item-color" 
                      style={{ backgroundColor: item.selectedColor }}
                    />
                  )}
                </div>
                <span className="summary-item-price">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>

          <hr className="summary-divider" />

          <div className="summary-totals">
            <div className="totals-row flex-between">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="totals-row flex-between">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`}</span>
            </div>
            <hr className="totals-divider" />
            <div className="totals-row flex-between grand-total">
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="security-notice flex-center">
            <span className="material-icons security-icon">lock</span>
            <p>Secure SSL 256-bit Encrypted Checkout. Your information is protected at all times.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
