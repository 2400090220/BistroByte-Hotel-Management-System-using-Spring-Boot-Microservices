import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { getFoodImage, handleImageError } from '../utils/foodImages';
import {
  ChefHat,
  RefreshCw,
  Clock,
  CheckCircle2,
  Package,
  Bike,
  AlertCircle,
  Eye,
  Check,
  Flame,
  ArrowRight
} from 'lucide-react';

export default function StaffDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/orders');
      setOrders(response.data);
    } catch (err) {
      setError('Unable to load orders. Verify you have STAFF or ADMIN permissions.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const response = await api.patch(`/api/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? response.data : o))
      );
    } catch (err) {
      alert('Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'ACTIVE') {
      return ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY'].includes(o.status);
    }
    return o.status === statusFilter;
  });

  const totalCount = orders.length;
  const inKitchenCount = orders.filter((o) => ['CONFIRMED', 'PREPARING'].includes(o.status)).length;
  const readyCount = orders.filter((o) => o.status === 'READY').length;
  const completedCount = orders.filter((o) => ['DELIVERED', 'COMPLETED'].includes(o.status)).length;

  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="page-container">
      {/* Dashboard Top Header */}
      <div className="orders-header-row">
        <div>
          <span className="section-eyebrow">
            <ChefHat size={14} className="text-primary" />
            Kitchen Operations
          </span>
          <h1 className="page-title">Staff Order Dashboard</h1>
          <p className="page-subtitle">Manage live kitchen tickets and update customer order lifecycle</p>
        </div>

        <button
          onClick={fetchOrders}
          className="btn btn-outline btn-sm"
          title="Refresh orders"
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} style={{ marginRight: '6px' }} />
          Refresh Orders
        </button>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Total Orders</span>
          <span className="metric-value">{totalCount}</span>
        </div>
        <div className="metric-card metric-warning">
          <span className="metric-label">In Kitchen</span>
          <span className="metric-value">{inKitchenCount}</span>
        </div>
        <div className="metric-card metric-purple">
          <span className="metric-label">Ready for Handover</span>
          <span className="metric-value">{readyCount}</span>
        </div>
        <div className="metric-card metric-success">
          <span className="metric-label">Completed</span>
          <span className="metric-value">{completedCount}</span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="category-chips-nav" style={{ marginTop: '1.5rem' }}>
        {[
          { id: 'ALL', label: 'All Orders' },
          { id: 'ACTIVE', label: 'Active in Kitchen' },
          { id: 'PLACED', label: 'Placed' },
          { id: 'PREPARING', label: 'Preparing' },
          { id: 'READY', label: 'Ready' },
          { id: 'DELIVERED', label: 'Delivered' },
        ].map((tab) => (
          <button
            key={tab.id}
            className={`category-chip ${statusFilter === tab.id ? 'chip-active' : ''}`}
            onClick={() => setStatusFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <main style={{ marginTop: '1.5rem' }}>
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Fetching kitchen orders...</p>
          </div>
        ) : error ? (
          <div className="alert-box alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-cart-card">
            <h2>No orders match this filter</h2>
            <p className="text-muted">Currently no active tickets under "{statusFilter}".</p>
          </div>
        ) : (
          <div className="staff-orders-grid">
            {filteredOrders.map((order) => (
              <div key={order.orderId} className="staff-order-card">
                <div className="staff-card-head">
                  <div className="staff-head-left">
                    <span className="order-id-badge">Order #{order.orderId}</span>
                    <span className="order-type-tag">{order.orderType}</span>
                    <span className="staff-time-pill">
                      <Clock size={12} style={{ marginRight: '4px' }} />
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                {/* Items preview */}
                <div className="staff-items-box">
                  {order.items &&
                    order.items.map((item) => (
                      <div key={item.id} className="staff-item-row">
                        <span className="staff-item-qty">{item.quantity}×</span>
                        <span className="staff-item-name">{item.itemName}</span>
                        <span className="staff-item-price">₹{Number(item.subtotal).toFixed(2)}</span>
                      </div>
                    ))}
                </div>

                <div className="staff-card-total">
                  <span className="text-muted">Total Bill:</span>
                  <span className="staff-total-num">₹{Number(order.totalAmount).toFixed(2)}</span>
                </div>

                {/* Status transition action controls */}
                <div className="staff-action-controls">
                  <span className="action-control-label">Advance Status:</span>
                  <div className="staff-btn-group">
                    {order.status === 'PLACED' && (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={updatingId === order.orderId}
                        onClick={() => handleUpdateStatus(order.orderId, 'CONFIRMED')}
                      >
                        Confirm Order
                      </button>
                    )}

                    {order.status === 'CONFIRMED' && (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={updatingId === order.orderId}
                        onClick={() => handleUpdateStatus(order.orderId, 'PREPARING')}
                      >
                        Start Cooking
                      </button>
                    )}

                    {order.status === 'PREPARING' && (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={updatingId === order.orderId}
                        onClick={() => handleUpdateStatus(order.orderId, 'READY')}
                      >
                        Mark Ready
                      </button>
                    )}

                    {order.status === 'READY' && (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={updatingId === order.orderId}
                        onClick={() => handleUpdateStatus(order.orderId, 'DELIVERED')}
                      >
                        Mark Delivered
                      </button>
                    )}

                    {/* Quick status selector */}
                    <select
                      className="form-input form-select-sm"
                      value={order.status}
                      disabled={updatingId === order.orderId}
                      onChange={(e) => handleUpdateStatus(order.orderId, e.target.value)}
                    >
                      <option value="PLACED">PLACED</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="PREPARING">PREPARING</option>
                      <option value="READY">READY</option>
                      <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>

                    <Link
                      to={`/orders/${order.orderId}`}
                      className="btn btn-outline btn-sm"
                      title="View Detailed Ticket"
                    >
                      <Eye size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
