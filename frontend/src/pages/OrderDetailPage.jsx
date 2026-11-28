import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { getFoodImage, handleImageError } from '../utils/foodImages';
import {
  ArrowLeft,
  Clock,
  RefreshCw,
  CheckCircle2,
  ChefHat,
  Package,
  Bike,
  CheckCheck,
  AlertCircle,
  Utensils,
  ShieldCheck,
  MapPin,
  Calendar,
  XCircle
} from 'lucide-react';

const TIMELINE_STEPS = [
  { key: 'PLACED', label: 'Order Placed', desc: 'Received & routed to kitchen', icon: Clock },
  { key: 'CONFIRMED', label: 'Confirmed', desc: 'Kitchen acknowledged order', icon: CheckCircle2 },
  { key: 'PREPARING', label: 'Preparing', desc: 'Freshly cooking your dishes', icon: ChefHat },
  { key: 'READY', label: 'Ready', desc: 'Packaged & ready for handover', icon: Package },
  { key: 'DELIVERED', label: 'Delivered / Completed', desc: 'Order fulfilled successfully', icon: CheckCheck },
];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState('CONFIRMED');
  const [updateSuccess, setUpdateSuccess] = useState('');

  const isStaffOrAdmin = user?.role === 'STAFF' || user?.role === 'ADMIN';

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/api/orders/${id}`);
      setOrder(response.data);
      setNewStatus(response.data.status);
    } catch (err) {
      setError(
        err.response?.status === 403
          ? 'You do not have authorization to view this order.'
          : 'Unable to retrieve order details.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!isStaffOrAdmin) return;
    setUpdatingStatus(true);
    setUpdateSuccess('');
    try {
      const response = await api.patch(`/api/orders/${id}/status`, { status: newStatus });
      setOrder(response.data);
      setUpdateSuccess(`Order status successfully updated to ${newStatus}`);
      setTimeout(() => setUpdateSuccess(''), 4000);
    } catch (err) {
      alert('Failed to update status. Please check permissions.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStepState = (stepKey) => {
    if (!order) return 'upcoming';
    if (order.status === 'CANCELLED') return 'cancelled';

    const orderHierarchy = [
      'PLACED',
      'CONFIRMED',
      'PREPARING',
      'READY',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'COMPLETED',
    ];

    // Normalize OUT_FOR_DELIVERY to step READY/DELIVERED
    let normalizedCurrent = order.status;
    if (normalizedCurrent === 'COMPLETED') normalizedCurrent = 'DELIVERED';

    const currentIdx = orderHierarchy.indexOf(order.status);
    const stepIdx = orderHierarchy.indexOf(stepKey);

    if (stepKey === normalizedCurrent || (stepKey === 'READY' && order.status === 'OUT_FOR_DELIVERY')) {
      return 'current';
    }

    if (currentIdx > stepIdx) {
      return 'completed';
    }

    return 'upcoming';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Tracking order #{id} status in real-time...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="page-container">
        <div className="alert-box alert-error">
          <AlertCircle size={20} />
          <div>{error || 'Order record not found.'}</div>
        </div>
        <Link to="/orders" className="btn btn-outline" style={{ marginTop: '1.25rem' }}>
          <ArrowLeft size={16} style={{ marginRight: '6px' }} />
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="order-detail-header-card">
        <div className="order-header-top">
          <Link to="/orders" className="back-link">
            <ArrowLeft size={16} />
            <span>Back to Orders</span>
          </Link>

          <button
            onClick={fetchOrder}
            className="btn btn-outline btn-sm"
            title="Refresh order status"
          >
            <RefreshCw size={14} style={{ marginRight: '6px' }} />
            Refresh
          </button>
        </div>

        <div className="order-header-title-flex">
          <div>
            <div className="order-tag-row">
              <span className="order-large-id">Order #{order.orderId}</span>
              <span className="order-type-pill">{order.orderType}</span>
            </div>
            <div className="order-meta-dates">
              <span className="meta-info-item">
                <Calendar size={14} className="text-muted" />
                {formatDate(order.createdAt)}
              </span>
            </div>
          </div>

          <div className="order-header-status-box">
            <StatusBadge status={order.status} />
          </div>
        </div>
      </div>

      {/* Staff Update Alert */}
      {updateSuccess && (
        <div className="alert-box alert-success" style={{ margin: '1rem 0' }}>
          <CheckCircle2 size={18} />
          <span>{updateSuccess}</span>
        </div>
      )}

      {/* Live Timeline Tracker */}
      <section className="section-card timeline-panel">
        <div className="timeline-header">
          <h2 className="section-heading">Live Order Progress</h2>
          <span className="live-status-indicator">
            <span className="pulse-dot"></span>
            Real-time Status: <strong>{order.status}</strong>
          </span>
        </div>

        {order.status === 'CANCELLED' ? (
          <div className="cancelled-timeline-notice">
            <XCircle size={32} className="text-error" />
            <div>
              <h3>This Order Has Been Cancelled</h3>
              <p>The kitchen or customer marked this order as cancelled.</p>
            </div>
          </div>
        ) : (
          <div className="timeline-stepper-luxury">
            {TIMELINE_STEPS.map((step, idx) => {
              const state = getStepState(step.key);
              const StepIcon = step.icon;

              return (
                <div key={step.key} className={`timeline-node state-${state}`}>
                  <div className="node-icon-circle">
                    <StepIcon size={20} />
                  </div>
                  <div className="node-info">
                    <span className="node-title">{step.label}</span>
                    <span className="node-desc">{step.desc}</span>
                  </div>

                  {idx < TIMELINE_STEPS.length - 1 && (
                    <div className={`node-connector conn-${state}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Staff Quick Action Bar */}
        {isStaffOrAdmin && (
          <div className="staff-control-strip">
            <div className="staff-strip-title">
              <ShieldCheck size={18} className="text-primary" />
              <span>
                <strong>Kitchen Staff Controls:</strong> Advance or modify order status
              </span>
            </div>

            <div className="staff-strip-actions">
              <select
                className="form-input form-select-sm"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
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

              <button
                id="update-status-btn"
                className="btn btn-primary btn-sm"
                onClick={handleStatusUpdate}
                disabled={updatingStatus}
              >
                {updatingStatus ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Itemized Order Receipt */}
      <section className="section-card receipt-panel">
        <h2 className="section-heading">Itemized Order Receipt</h2>

        <div className="receipt-container">
          <div className="receipt-head">
            <span className="head-dish">Dish Details</span>
            <span className="head-qty">Quantity</span>
            <span className="head-unit">Price</span>
            <span className="head-subtotal">Subtotal</span>
          </div>

          <div className="receipt-items-rows">
            {order.items &&
              order.items.map((item) => {
                const imgUrl = getFoodImage(item.itemName);

                return (
                  <div key={item.id} className="receipt-row-item">
                    <div className="head-dish dish-cell">
                      <img
                        src={imgUrl}
                        alt={item.itemName}
                        className="dish-thumb"
                        onError={handleImageError}
                      />
                      <div>
                        <span className="dish-name-txt">{item.itemName}</span>
                        <span className="dish-item-id">Item ID: #{item.itemId}</span>
                      </div>
                    </div>

                    <div className="head-qty font-semibold">{item.quantity}x</div>
                    <div className="head-unit text-muted">₹{Number(item.price).toFixed(2)}</div>
                    <div className="head-subtotal font-bold text-main">
                      ₹{Number(item.subtotal).toFixed(2)}
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="receipt-final-summary">
            <div className="summary-line">
              <span className="text-muted">Payment Mode</span>
              <span className="font-semibold">Cash on Delivery / Card</span>
            </div>
            <div className="summary-line">
              <span className="text-muted">Fulfillment Method</span>
              <span className="font-semibold text-primary">{order.orderType}</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-line grand-total-line">
              <span className="font-bold">Total Amount Paid</span>
              <span className="font-bold text-primary grand-amount">
                ₹{Number(order.totalAmount).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
