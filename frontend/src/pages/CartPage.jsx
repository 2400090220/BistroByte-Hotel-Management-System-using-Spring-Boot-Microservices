import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getFoodImage, handleImageError } from '../utils/foodImages';
import {
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Utensils,
  PackageCheck,
  Bike,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState('DELIVERY');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;
    setSubmitting(true);
    setErrorMessage('');

    const payload = {
      orderType,
      items: cartItems.map((item) => ({
        itemId: item.itemId,
        quantity: item.quantity,
      })),
    };

    try {
      const response = await api.post('/api/orders', payload);
      const order = response.data;
      clearCart();
      setPlacedOrder(order);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Unable to place order. An unexpected error occurred.';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // 6. ORDER SUCCESS SCREEN
  if (placedOrder) {
    return (
      <div className="page-container">
        <div className="order-success-card">
          <div className="success-icon-wrapper">
            <CheckCircle2 size={52} className="text-success" />
          </div>

          <span className="success-tag">Order Confirmed</span>
          <h1 className="success-title">Order Placed Successfully!</h1>
          <p className="success-subtitle">
            Thank you, <strong>{user?.name || 'Valued Guest'}</strong>! Your order has been received and routed directly to our kitchen staff.
          </p>

          <div className="order-summary-box">
            <div className="summary-row">
              <span className="text-muted">Order Reference:</span>
              <span className="font-bold highlight-id">#{placedOrder.orderId}</span>
            </div>
            <div className="summary-row">
              <span className="text-muted">Fulfillment Type:</span>
              <span className="font-semibold text-main">{placedOrder.orderType}</span>
            </div>
            <div className="summary-row">
              <span className="text-muted">Current Status:</span>
              <span className="status-pill status-placed font-semibold">{placedOrder.status}</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row total-row">
              <span className="font-bold">Total Paid:</span>
              <span className="font-bold text-primary text-lg">
                ₹{Number(placedOrder.totalAmount).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="success-actions">
            <button
              id="track-order-btn"
              onClick={() => navigate(`/orders/${placedOrder.orderId}`)}
              className="btn btn-primary btn-lg"
            >
              Track Order Live
              <ArrowRight size={18} style={{ marginLeft: '8px' }} />
            </button>
            <Link to="/menu" className="btn btn-outline">
              Continue Shopping
            </Link>
            <Link to="/orders" className="btn btn-ghost">
              View Order History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // EMPTY CART STATE
  if (cartItems.length === 0) {
    return (
      <div className="page-container">
        <div className="empty-cart-card">
          <div className="empty-icon-circle">
            <ShoppingBag size={48} className="text-muted" />
          </div>
          <h2 className="empty-title">Your Cart is Empty</h2>
          <p className="empty-desc">
            Explore our chef's signature dishes and add your favorites to start an order.
          </p>
          <Link to="/menu" className="btn btn-primary" style={{ marginTop: '1.25rem' }}>
            <ArrowLeft size={16} style={{ marginRight: '6px' }} />
            Explore Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="cart-page-header">
        <Link to="/menu" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Menu</span>
        </Link>
        <h1 className="page-title">Cart & Checkout</h1>
        <p className="page-subtitle">Review your selected dishes and choose how you'd like to dine</p>
      </div>

      {errorMessage && (
        <div className="alert-box alert-error" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={20} />
          <div>
            <strong>Order Issue:</strong> {errorMessage}
          </div>
        </div>
      )}

      <div className="cart-layout">
        {/* Left: Cart Items Table/List */}
        <section className="cart-items-section">
          <div className="section-card">
            <div className="card-header-flex">
              <h2 className="section-heading">Your Order ({cartItems.length} items)</h2>
              <button onClick={clearCart} className="btn-link-danger">
                Clear Cart
              </button>
            </div>

            <div className="cart-items-list">
              {cartItems.map((item) => {
                const imgUrl = getFoodImage(item.name);
                const itemSubtotal = item.price * item.quantity;

                return (
                  <div key={item.itemId} className="cart-item-card">
                    <img
                      src={imgUrl}
                      alt={item.name}
                      className="cart-item-thumb"
                      onError={handleImageError}
                    />

                    <div className="cart-item-info">
                      <h3 className="cart-item-name">{item.name}</h3>
                      <span className="cart-item-unit-price">
                        ₹{item.price.toFixed(2)} each
                      </span>
                    </div>

                    <div className="cart-item-controls">
                      <div className="quantity-control-group">
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(item.itemId, item.quantity - 1)}
                          title="Decrease"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="qty-display">{item.quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(item.itemId, item.quantity + 1)}
                          title="Increase"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="cart-item-subtotal">
                        ₹{itemSubtotal.toFixed(2)}
                      </div>

                      <button
                        className="btn-icon-danger"
                        onClick={() => removeFromCart(item.itemId)}
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Fulfillment & Checkout */}
        <aside className="cart-summary-section">
          {/* Fulfillment Option */}
          <div className="section-card">
            <h2 className="section-heading">Fulfillment Option</h2>
            <div className="order-type-options">
              <label
                className={`type-option ${orderType === 'DELIVERY' ? 'type-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="orderType"
                  value="DELIVERY"
                  checked={orderType === 'DELIVERY'}
                  onChange={(e) => setOrderType(e.target.value)}
                />
                <div className="type-icon-box">
                  <Bike size={22} />
                </div>
                <div className="type-info">
                  <span className="type-name">Delivery</span>
                  <span className="type-desc">Direct to your doorstep</span>
                </div>
              </label>

              <label
                className={`type-option ${orderType === 'TAKEAWAY' ? 'type-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="orderType"
                  value="TAKEAWAY"
                  checked={orderType === 'TAKEAWAY'}
                  onChange={(e) => setOrderType(e.target.value)}
                />
                <div className="type-icon-box">
                  <PackageCheck size={22} />
                </div>
                <div className="type-info">
                  <span className="type-name">Takeaway</span>
                  <span className="type-desc">Fast pickup at counter</span>
                </div>
              </label>

              <label
                className={`type-option ${orderType === 'DINE_IN' ? 'type-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="orderType"
                  value="DINE_IN"
                  checked={orderType === 'DINE_IN'}
                  onChange={(e) => setOrderType(e.target.value)}
                />
                <div className="type-icon-box">
                  <Utensils size={22} />
                </div>
                <div className="type-info">
                  <span className="type-name">Dine In</span>
                  <span className="type-desc">Enjoy table service</span>
                </div>
              </label>
            </div>
          </div>

          {/* Bill Summary */}
          <div className="section-card bill-card">
            <h2 className="section-heading">Bill Summary</h2>
            <div className="bill-details">
              <div className="bill-row">
                <span className="text-muted">Items Subtotal</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>
              <div className="bill-row">
                <span className="text-muted">Packaging & Service</span>
                <span className="text-success font-semibold">FREE</span>
              </div>
              <div className="bill-row">
                <span className="text-muted">Restaurant Taxes</span>
                <span className="text-muted">Included</span>
              </div>

              <div className="bill-divider"></div>

              <div className="bill-row bill-total-row">
                <span className="font-bold">Total Amount</span>
                <span className="total-amount font-bold text-primary">
                  ₹{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              id="place-order-btn"
              className="btn btn-primary btn-block btn-lg btn-place-order"
              onClick={handlePlaceOrder}
              disabled={submitting}
            >
              {submitting ? 'Sending to Kitchen...' : `Place Order • ₹${totalAmount.toFixed(2)}`}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
