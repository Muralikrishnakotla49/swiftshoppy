import React from 'react';
import './CartDrawer.css';

export default function CartDrawer({ active, onClose, cartItems, onUpdateQty, onRemoveItem, onCheckout }) {
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <>
      {/* Background shadow overlay */}
      <div 
        className={`overlay ${active ? 'active' : ''} cart-overlay`} 
        onClick={onClose}
      />

      <div className={`drawer ${active ? 'active' : ''} cart-drawer`}>
        <div className="drawer-header flex-between">
          <div className="flex-center header-title">
            <span className="material-icons drawer-icon">shopping_cart</span>
            <h3>Shopping Cart</h3>
          </div>
          <button className="drawer-close-btn flex-center" onClick={onClose}>
            <span className="material-icons">close</span>
          </button>
        </div>

        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div className="empty-cart-state flex-center">
              <span className="material-icons empty-icon">shopping_bag</span>
              <p className="empty-text">Your shopping cart is empty!</p>
              <button className="btn-secondary shop-now-btn" onClick={onClose}>
                Browse Products
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {cartItems.map((item) => (
                <div key={`${item.id}-${item.selectedColor || 'default'}`} className="cart-item">
                  <div className="item-image-box">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="item-details">
                    <div className="flex-between">
                      <h4 className="item-title">{item.name}</h4>
                      <button 
                        className="remove-btn flex-center"
                        onClick={() => onRemoveItem(item.id, item.selectedColor)}
                        title="Remove item"
                      >
                        <span className="material-icons">delete_outline</span>
                      </button>
                    </div>

                    <div className="item-meta flex-center">
                      <span className="item-category">{item.category}</span>
                      {item.selectedColor && (
                        <div className="item-color flex-center">
                          <span className="color-label">Color:</span>
                          <span 
                            className="color-dot" 
                            style={{ backgroundColor: item.selectedColor }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="item-price-qty flex-between">
                      <span className="item-price">₹{item.price.toLocaleString('en-IN')}</span>
                      
                      <div className="qty-selector flex-center">
                        <button 
                          className="qty-btn"
                          onClick={() => onUpdateQty(item.id, item.selectedColor, item.quantity - 1)}
                        >
                          <span className="material-icons">remove</span>
                        </button>
                        <span className="qty-val">{item.quantity}</span>
                        <button 
                          className="qty-btn"
                          onClick={() => onUpdateQty(item.id, item.selectedColor, item.quantity + 1)}
                        >
                          <span className="material-icons">add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="drawer-footer flex-center">
            <div className="subtotal-row flex-between">
              <span>Subtotal</span>
              <span className="subtotal-val">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            
            <p className="footer-notice">
              Shipping & taxes calculated at checkout. SwiftCard financing options are available.
            </p>

            <button 
              className="btn-primary checkout-btn flex-center"
              onClick={() => {
                onCheckout();
                onClose();
              }}
            >
              <span className="material-icons btn-icon">lock</span>
              Proceed to Secure Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
