import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { getFoodImage, handleImageError } from '../utils/foodImages';
import {
  Clock,
  ArrowRight,
  RefreshCw,
  ShoppingBag,
  Eye,
  Utensils,
  Package,
  Bike
} from 'lucide-react';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/orders/my');
      setOrders(response.data);
    } catch (err) {
      setError('Unable to load your order history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'DELIVERY':
        return <Bike size={14} />;
      case 'TAKEAWAY':
        return <Package size={14} />;
      default:
        return <Utensils size={14} />;
    }
  };

  return (
    <div className="page-container">
      <div className="orders-header-row">
        <div>
          <span className="section-eyebrow">Customer Dashboard</span>
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">Track, review, and re-check all your dining and delivery orders</p>
        </div>

        <button
          onClick={fetchOrders}
          className="btn btn-outline btn-sm"
          title="Refresh orders"
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} style={{ marginRight: '6px' }} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Retrieving your dining records...</p>
        </div>
      ) : error ? (
        <div className="alert-box alert-error">
          <span>{error}</span>
          <button onClick={fetchOrders} className="btn btn-outline btn-sm">
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-cart-card">
          <div className="empty-icon-circle">
            <ShoppingBag size={48} className="text-muted" />
          </div>
          <h2 className="empty-title">No Orders Placed Yet</h2>
          <p className="empty-desc">
            You haven't placed any delicious meals with BistroByte yet.
          </p>
          <Link to="/menu" className="btn btn-primary" style={{ marginTop: '1.25rem' }}>
            Browse Menu Now
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.orderId} className="order-card-luxury">
              {/* Header */}
              <div className="order-card-header">
                <div className="order-main-meta">
                  <span className="order-id-badge">Order #{order.orderId}</span>
                  <span className="order-type-tag">
                    {getTypeIcon(order.orderType)}
                    {order.orderType}
                  </span>
                  <div className="order-time-meta">
                    <Clock size={13} className="text-muted" />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                </div>

                <StatusBadge status={order.status} />
              </div>

              {/* Items Summary */}
              <div className="order-card-body">
                <div className="order-items-grid">
                  {order.items &&
                    order.items.map((item) => {
                      const imgUrl = getFoodImage(item.itemName);
                      return (
                        <div key={item.id} className="order-item-chip">
                          <img
                            src={imgUrl}
                            alt={item.itemName}
                            className="item-chip-img"
                            onError={handleImageError}
                          />
                          <div className="item-chip-details">
                            <span className="item-chip-name">{item.itemName}</span>
                            <span className="item-chip-qty">
                              {item.quantity} × ₹{Number(item.price).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Footer */}
              <div className="order-card-footer">
                <div className="order-total-display">
                  <span className="text-muted">Total:</span>
                  <span className="order-total-amount">
                    ₹{Number(order.totalAmount).toFixed(2)}
                  </span>
                </div>

                <button
                  id={`track-order-${order.orderId}`}
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(`/orders/${order.orderId}`)}
                >
                  <Eye size={14} style={{ marginRight: '6px' }} />
                  Track Order
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
