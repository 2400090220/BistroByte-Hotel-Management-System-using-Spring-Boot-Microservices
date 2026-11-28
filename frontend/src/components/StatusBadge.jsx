import React from 'react';

const STATUS_CONFIGS = {
  // Menu availability
  AVAILABLE: {
    label: 'Available',
    bg: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.35)',
    color: '#34d399',
    dot: '#10b981',
  },
  UNAVAILABLE: {
    label: 'SOLD OUT',
    bg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.4)',
    color: '#f87171',
    dot: '#ef4444',
  },
  SOLD_OUT: {
    label: 'SOLD OUT',
    bg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.4)',
    color: '#f87171',
    dot: '#ef4444',
  },

  // Order Statuses (all 8 microservices values)
  PLACED: {
    label: 'Order Placed',
    bg: 'rgba(59, 130, 246, 0.15)',
    border: 'rgba(59, 130, 246, 0.35)',
    color: '#60a5fa',
    dot: '#3b82f6',
  },
  CONFIRMED: {
    label: 'Confirmed',
    bg: 'rgba(14, 165, 233, 0.15)',
    border: 'rgba(14, 165, 233, 0.35)',
    color: '#38bdf8',
    dot: '#0ea5e9',
  },
  PREPARING: {
    label: 'Preparing in Kitchen',
    bg: 'rgba(245, 158, 11, 0.15)',
    border: 'rgba(245, 158, 11, 0.35)',
    color: '#fbbf24',
    dot: '#f59e0b',
  },
  READY: {
    label: 'Ready for Pickup',
    bg: 'rgba(168, 85, 247, 0.15)',
    border: 'rgba(168, 85, 247, 0.35)',
    color: '#c084fc',
    dot: '#a855f7',
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    bg: 'rgba(249, 115, 22, 0.16)',
    border: 'rgba(249, 115, 22, 0.4)',
    color: '#fb923c',
    dot: '#f97316',
  },
  DELIVERED: {
    label: 'Delivered',
    bg: 'rgba(16, 185, 129, 0.15)',
    border: 'rgba(16, 185, 129, 0.35)',
    color: '#34d399',
    dot: '#10b981',
  },
  COMPLETED: {
    label: 'Completed',
    bg: 'rgba(16, 185, 129, 0.15)',
    border: 'rgba(16, 185, 129, 0.35)',
    color: '#34d399',
    dot: '#10b981',
  },
  CANCELLED: {
    label: 'Cancelled',
    bg: 'rgba(239, 68, 68, 0.15)',
    border: 'rgba(239, 68, 68, 0.35)',
    color: '#f87171',
    dot: '#ef4444',
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIGS[status] || {
    label: status,
    bg: 'rgba(148, 163, 184, 0.15)',
    border: 'rgba(148, 163, 184, 0.3)',
    color: '#cbd5e1',
    dot: '#94a3b8',
  };

  const isSoldOut = status === 'UNAVAILABLE' || status === 'SOLD_OUT';

  return (
    <span
      className={`status-badge ${isSoldOut ? 'badge-sold-out' : ''}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 10px',
        borderRadius: '9999px',
        fontSize: '0.725rem',
        fontWeight: '700',
        letterSpacing: '0.03em',
        backgroundColor: config.bg,
        border: `1px solid ${config.border}`,
        color: config.color,
        textTransform: isSoldOut ? 'uppercase' : 'none',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: config.dot,
        }}
      />
      {config.label}
    </span>
  );
}
