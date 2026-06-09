import React, { useState, useEffect } from 'react';
import { products as localProducts } from './products';
import { api } from './api';
import Navbar from './components/Navbar';
import AuthPortal from './components/AuthPortal';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import CheckoutView from './components/CheckoutView';
import OrdersView from './components/OrdersView';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [currentView, setCurrentView] = useState('home'); // 'home', 'checkout', 'orders'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortRule, setSortRule] = useState('featured'); // 'featured', 'price-low-high', 'price-high-low', 'rating'
  const [activeProduct, setActiveProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);

  // Dynamic products catalog state
  const [productsList, setProductsList] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  // Check for existing user session
  useEffect(() => {
    const loggedInUser = localStorage.getItem('swift_active_user');
    if (loggedInUser) {
      setUser(JSON.parse(loggedInUser));
    }
  }, []);

  // Fetch catalog products from Express server on mount
  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setProductsLoading(true);
        const data = await api.getProducts();
        setProductsList(data);
      } catch (err) {
        console.error('Error fetching catalog, falling back to local list:', err);
        setProductsList(localProducts);
      } finally {
        setProductsLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  // Load orders history once user authenticates
  useEffect(() => {
    if (user) {
      const fetchOrders = async () => {
        try {
          const userOrders = await api.getOrders(user.email);
          setOrders(userOrders);
        } catch (err) {
          console.error('Error loading order history:', err);
        }
      };
      fetchOrders();
    } else {
      setOrders([]);
    }
  }, [user]);

  const handleLogin = (userInfo) => {
    setUser(userInfo);
    localStorage.setItem('swift_active_user', JSON.stringify(userInfo));
  };

  const handleLogout = () => {
    setUser(null);
    setCart([]);
    localStorage.removeItem('swift_active_user');
    setCurrentView('home');
  };

  // Cart Management
  const handleAddToCart = (product) => {
    const colorKey = product.selectedColor || null;
    const existingIndex = cart.findIndex(
      (item) => item.id === product.id && item.selectedColor === colorKey
    );

    if (existingIndex > -1) {
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, { ...product, quantity: 1, selectedColor: colorKey }]);
    }
    
    // Quick notification notice
    setCartOpen(true);
  };

  const handleUpdateQty = (productId, color, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(productId, color);
      return;
    }

    const updatedCart = cart.map((item) => {
      if (item.id === productId && item.selectedColor === color) {
        return { ...item, quantity: newQty };
      }
      return item;
    });
    setCart(updatedCart);
  };

  const handleRemoveItem = (productId, color) => {
    const updatedCart = cart.filter(
      (item) => !(item.id === productId && item.selectedColor === color)
    );
    setCart(updatedCart);
  };

  const handleOrderSuccess = (newOrder) => {
    setOrders([newOrder, ...orders]);
    setCart([]); // clear cart
    setCurrentView('orders');
  };

  // Filtering and Sorting Products
  const categories = ['All', 'Mobile Phones', 'Wearables', 'Audio & Video', 'Fashion', 'Computers', 'Smart Home', 'Gaming', 'Accessories', 'Sports'];

  const filteredProducts = productsList
    .filter((prod) => {
      const matchesCategory = selectedCategory === 'All' || prod.category === selectedCategory;
      const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            prod.brand.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortRule === 'price-low-high') return a.price - b.price;
      if (sortRule === 'price-high-low') return b.price - a.price;
      if (sortRule === 'rating') return b.rating - a.rating;
      return 0; // featured/unsorted
    });

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // If user is not logged in, force Auth Portal
  if (!user) {
    return <AuthPortal onLogin={handleLogin} />;
  }

  return (
    <div className="app-layout">
      {/* Ambient Moving Glows */}
      <div className="bg-glow bg-glow-1"></div>
      <div className="bg-glow bg-glow-2"></div>
      <div className="bg-glow bg-glow-3"></div>

      <Navbar 
        cartCount={cartItemsCount}
        onCartClick={() => setCartOpen(true)}
        currentView={currentView}
        onViewChange={(view) => setCurrentView(view)}
        user={user}
        onLogout={handleLogout}
      />

      <main>
        {currentView === 'home' && (
          <div className="storefront-container">
            {/* Curated Banner Hero */}
            <section className="store-hero flex-center">
              <div className="hero-content">
                <span className="badge badge-sale hero-badge">Summer Lifestyle Aesthetic Collection</span>
                <h1>Latest curations & goods.</h1>
                <p>Explore an elite catalog of high-performance architecture, pristine audio, and modern wearables designed for seamless utility.</p>
              </div>
            </section>

            <div className="container store-gallery-layout">
              {/* Sidebar Filters */}
              <aside className="filters-sidebar">
                <div className="search-box-container">
                  <label htmlFor="search-input" className="filter-label">Search Gallery</label>
                  <div className="input-with-icon search-input-wrapper">
                    <span className="material-icons search-input-icon">search</span>
                    <input 
                      type="text" 
                      id="search-input"
                      placeholder="Search items..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div className="categories-list-box">
                  <span className="filter-label">Categories</span>
                  <div className="category-buttons">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sort-box-container">
                  <label htmlFor="sort-select" className="filter-label">Sort By</label>
                  <select 
                    id="sort-select"
                    value={sortRule}
                    onChange={(e) => setSortRule(e.target.value)}
                  >
                    <option value="featured">Featured Curations</option>
                    <option value="price-low-high">Price: Low to High</option>
                    <option value="price-high-low">Price: High to Low</option>
                    <option value="rating">Top Customer Ratings</option>
                  </select>
                </div>

                {/* Reset Filters button */}
                {(selectedCategory !== 'All' || searchQuery !== '' || sortRule !== 'featured') && (
                  <button 
                    className="btn-secondary reset-filters-btn flex-center"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                      setSortRule('featured');
                    }}
                  >
                    <span className="material-icons btn-icon">restart_alt</span>
                    Reset Filters
                  </button>
                )}
              </aside>

              {/* Products Catalog Display Grid */}
              <section className="catalog-grid-section">
                {productsLoading ? (
                  <div className="no-results-box flex-center" style={{ minHeight: '300px' }}>
                    <div className="spinner" style={{ marginBottom: '1.5rem', borderWidth: '3px', borderColor: 'rgba(99, 102, 241, 0.1)', borderTopColor: 'var(--accent-primary)', width: '40px', height: '40px' }}></div>
                    <h4>Loading Elite Catalog...</h4>
                    <p>Fetching curated designs and devices from database.</p>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="no-results-box flex-center">
                    <span className="material-icons no-results-icon">search_off</span>
                    <h4>No Curations Found</h4>
                    <p>No products match your current filtering or search criteria. Try modifying your terms.</p>
                  </div>
                ) : (
                  <div className="catalog-grid">
                    {filteredProducts.map((prod) => (
                      <ProductCard 
                        key={prod.id}
                        product={prod}
                        onProductClick={(p) => setActiveProduct(p)}
                        onAddToCart={handleAddToCart}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {currentView === 'checkout' && (
          <CheckoutView 
            cartItems={cart}
            user={user}
            onOrderSuccess={handleOrderSuccess}
            onCancel={() => setCurrentView('home')}
          />
        )}

        {currentView === 'orders' && (
          <OrdersView 
            orders={orders}
            onReturnToShop={() => setCurrentView('home')}
          />
        )}
      </main>

      {/* Cart Sidebar drawer */}
      <CartDrawer 
        active={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => setCurrentView('checkout')}
      />

      {/* Product Detail Modal */}
      {activeProduct && (
        <ProductModal 
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
}
