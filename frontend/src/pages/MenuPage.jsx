import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import StatusBadge from '../components/StatusBadge';
import { getFoodImage, handleImageError } from '../utils/foodImages';
import {
  Plus,
  Minus,
  ShoppingBag,
  Search,
  Sparkles,
  Flame,
  Check,
  Star,
  RefreshCw,
  Utensils
} from 'lucide-react';

const CATEGORY_CHIPS = [
  { id: 'ALL', label: 'All Dishes' },
  { id: 'BIRYANI', label: 'Biryani Specialties', keywords: ['biryani'] },
  { id: 'RICE', label: 'Wok & Rice', keywords: ['rice'] },
  { id: 'MAINS', label: 'Mains & Pizzas', keywords: ['pizza', 'dosa'] },
  { id: 'SIDES', label: 'Sides & Breads', keywords: ['fries', 'naan', 'bread'] },
  { id: 'DRINKS', label: 'Beverages', keywords: ['coke', 'drink', 'beverage'] },
];

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const { cartItems, addToCart, updateQuantity, totalCount, totalAmount } = useCart();

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/menu');
      setMenuItems(response.data);
    } catch (err) {
      setError('Unable to load menu items. Please check if services are running.');
    } finally {
      setLoading(false);
    }
  };

  const getCartQuantity = (itemId) => {
    const item = cartItems.find((i) => i.itemId === itemId);
    return item ? item.quantity : 0;
  };

  // Filter items by category chip and search query
  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedCategory === 'ALL') return true;

    const chip = CATEGORY_CHIPS.find((c) => c.id === selectedCategory);
    if (!chip || !chip.keywords) return true;

    const itemNameLower = item.name.toLowerCase();
    const itemDescLower = (item.description || '').toLowerCase();
    return chip.keywords.some(
      (kw) => itemNameLower.includes(kw) || itemDescLower.includes(kw)
    );
  });

  // Featured items: top items that are available (e.g. Biryani, Pizza)
  const featuredItems = menuItems.filter(
    (item) =>
      item.availabilityStatus === 'AVAILABLE' &&
      (item.name.toLowerCase().includes('biryani') || item.name.toLowerCase().includes('pizza'))
  );

  return (
    <div className="page-container">
      {/* Hero Banner */}
      <section className="menu-hero-luxury">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} className="text-primary" />
            <span>Master Crafted Cuisine</span>
          </div>

          <h1 className="hero-title">
            Artisanal Dining, <br />
            <span className="text-gradient">Freshly Prepared</span>
          </h1>

          <p className="hero-description">
            Explore our signature slow-cooked Biryanis, stone-baked pizzas, and wok specialties prepared by expert chefs.
          </p>

          <div className="search-bar-wrapper">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              className="search-input"
              placeholder="Search for biryani, fried rice, pizza, dosa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Visual Category Chips */}
      <nav className="category-chips-nav" aria-label="Menu categories">
        {CATEGORY_CHIPS.map((chip) => (
          <button
            key={chip.id}
            className={`category-chip ${selectedCategory === chip.id ? 'chip-active' : ''}`}
            onClick={() => setSelectedCategory(chip.id)}
          >
            {chip.label}
          </button>
        ))}
      </nav>

      {/* Main Content Area */}
      <main className="menu-section">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Curating handcrafted menu...</p>
          </div>
        ) : error ? (
          <div className="alert-box alert-error">
            <span>{error}</span>
            <button onClick={fetchMenu} className="btn btn-outline btn-sm">
              <RefreshCw size={14} style={{ marginRight: '6px' }} />
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Featured Section (Shown when no search/filter active) */}
            {selectedCategory === 'ALL' && !searchQuery && featuredItems.length > 0 && (
              <section className="featured-section">
                <div className="section-title-row">
                  <div className="section-title-group">
                    <span className="section-eyebrow">
                      <Flame size={14} className="text-primary" />
                      Chef's Specials
                    </span>
                    <h2 className="section-main-title">Featured Specialties</h2>
                  </div>
                </div>

                <div className="menu-grid featured-grid">
                  {featuredItems.slice(0, 3).map((item) => {
                    const qty = getCartQuantity(item.itemId);
                    const isAvailable = item.availabilityStatus === 'AVAILABLE';
                    const imgUrl = getFoodImage(item.name);

                    return (
                      <div key={`featured-${item.itemId}`} className="menu-card featured-card">
                        <div className="card-media-wrapper">
                          <img
                            src={imgUrl}
                            alt={item.name}
                            className="card-media-img"
                            onError={handleImageError}
                            loading="lazy"
                          />
                          <div className="card-badge-overlay">
                            <span className="badge-featured">
                              <Star size={12} fill="#f59e0b" color="#f59e0b" />
                              Popular
                            </span>
                            <StatusBadge status={item.availabilityStatus} />
                          </div>
                        </div>

                        <div className="menu-card-body">
                          <h3 className="item-title">{item.name}</h3>
                          <p className="item-description">{item.description}</p>

                          <div className="menu-card-footer">
                            <div className="item-price">
                              <span className="currency-symbol">₹</span>
                              <span className="price-val">{Number(item.price).toFixed(2)}</span>
                            </div>

                            <div className="item-actions">
                              {isAvailable ? (
                                qty > 0 ? (
                                  <div className="quantity-control-group">
                                    <button
                                      className="qty-btn"
                                      onClick={() => updateQuantity(item.itemId, qty - 1)}
                                      title="Decrease quantity"
                                    >
                                      <Minus size={14} />
                                    </button>
                                    <span className="qty-display">{qty}</span>
                                    <button
                                      className="qty-btn"
                                      onClick={() => updateQuantity(item.itemId, qty + 1)}
                                      title="Increase quantity"
                                    >
                                      <Plus size={14} />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    id={`add-featured-${item.itemId}`}
                                    className="btn btn-primary btn-sm btn-cart-add"
                                    onClick={() => addToCart(item, 1)}
                                  >
                                    <Plus size={14} />
                                    Add
                                  </button>
                                )
                              ) : (
                                <button className="btn btn-disabled btn-sm" disabled>
                                  SOLD OUT
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* All Menu Items Section */}
            <section className="all-menu-section">
              <div className="section-title-row">
                <div className="section-title-group">
                  <span className="section-eyebrow">
                    <Utensils size={14} className="text-primary" />
                    Full Collection
                  </span>
                  <h2 className="section-main-title">
                    {selectedCategory === 'ALL'
                      ? 'All Menu Dishes'
                      : CATEGORY_CHIPS.find((c) => c.id === selectedCategory)?.label || 'Dishes'}
                    <span className="count-tag">({filteredItems.length})</span>
                  </h2>
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="empty-state">
                  <p>No dishes found matching your current filter.</p>
                  <button
                    onClick={() => {
                      setSelectedCategory('ALL');
                      setSearchQuery('');
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: '0.75rem' }}
                  >
                    View Full Menu
                  </button>
                </div>
              ) : (
                <div className="menu-grid">
                  {filteredItems.map((item) => {
                    const qty = getCartQuantity(item.itemId);
                    const isAvailable = item.availabilityStatus === 'AVAILABLE';
                    const imgUrl = getFoodImage(item.name);

                    return (
                      <div
                        key={item.itemId}
                        className={`menu-card ${!isAvailable ? 'card-unavailable' : ''}`}
                      >
                        <div className="card-media-wrapper">
                          <img
                            src={imgUrl}
                            alt={item.name}
                            className="card-media-img"
                            onError={handleImageError}
                            loading="lazy"
                          />
                          <div className="card-badge-overlay">
                            <StatusBadge status={item.availabilityStatus} />
                          </div>
                        </div>

                        <div className="menu-card-body">
                          <h3 className="item-title">{item.name}</h3>
                          <p className="item-description">{item.description}</p>

                          <div className="menu-card-footer">
                            <div className="item-price">
                              <span className="currency-symbol">₹</span>
                              <span className="price-val">{Number(item.price).toFixed(2)}</span>
                            </div>

                            <div className="item-actions">
                              {isAvailable ? (
                                qty > 0 ? (
                                  <div className="quantity-control-group">
                                    <button
                                      className="qty-btn"
                                      onClick={() => updateQuantity(item.itemId, qty - 1)}
                                      title="Decrease quantity"
                                    >
                                      <Minus size={14} />
                                    </button>
                                    <span className="qty-display">{qty}</span>
                                    <button
                                      className="qty-btn"
                                      onClick={() => updateQuantity(item.itemId, qty + 1)}
                                      title="Increase quantity"
                                    >
                                      <Plus size={14} />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    id={`add-to-cart-${item.itemId}`}
                                    className="btn btn-primary btn-sm btn-cart-add"
                                    onClick={() => addToCart(item, 1)}
                                  >
                                    <Plus size={14} />
                                    Add
                                  </button>
                                )
                              ) : (
                                <button
                                  id={`add-to-cart-${item.itemId}`}
                                  className="btn btn-disabled btn-sm btn-sold-out"
                                  disabled
                                >
                                  SOLD OUT
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Floating Bottom Cart Bar */}
      {totalCount > 0 && (
        <aside className="floating-cart-bar">
          <div className="floating-cart-content">
            <div className="floating-cart-info">
              <span className="floating-count">
                {totalCount} {totalCount === 1 ? 'item' : 'items'}
              </span>
              <span className="floating-dot">•</span>
              <span className="floating-total">₹{totalAmount.toFixed(2)}</span>
            </div>
            <Link to="/cart" id="view-cart-floating-btn" className="btn btn-primary btn-sm">
              <ShoppingBag size={16} style={{ marginRight: '6px' }} />
              View Cart & Checkout
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
