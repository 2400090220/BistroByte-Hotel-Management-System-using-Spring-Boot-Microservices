import React, { useState, useEffect } from 'react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { getFoodImage, handleImageError } from '../utils/foodImages';
import {
  ShieldCheck,
  Plus,
  Edit2,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
  X,
  UtensilsCrossed,
  Layers,
  ClipboardList
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('MENU');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal State for Add / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('CREATE'); // 'CREATE' or 'EDIT'
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    availabilityStatus: 'AVAILABLE',
  });
  const [modalSubmitting, setModalSubmitting] = useState(false);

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
      setError('Unable to load menu. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const openCreateModal = () => {
    setModalMode('CREATE');
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      availabilityStatus: 'AVAILABLE',
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setModalMode('EDIT');
    setEditingId(item.itemId);
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price,
      availabilityStatus: item.availabilityStatus,
    });
    setModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalSubmitting(true);
    setError('');

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        availabilityStatus: formData.availabilityStatus,
      };

      if (modalMode === 'CREATE') {
        const response = await api.post('/api/menu', payload);
        setMenuItems((prev) => [...prev, response.data]);
        showNotification(`Dish "${response.data.name}" added successfully.`);
      } else {
        const response = await api.put(`/api/menu/${editingId}`, payload);
        setMenuItems((prev) =>
          prev.map((item) => (item.itemId === editingId ? response.data : item))
        );
        showNotification(`Dish "${response.data.name}" updated successfully.`);
      }
      setModalOpen(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing request');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleDeleteItem = async (itemId, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the menu?`)) {
      return;
    }

    try {
      await api.delete(`/api/menu/${itemId}`);
      setMenuItems((prev) => prev.filter((i) => i.itemId !== itemId));
      showNotification(`"${name}" deleted from menu.`);
    } catch (err) {
      alert('Failed to delete item. It may be part of previous orders.');
    }
  };

  const handleToggleAvailability = async (item) => {
    const nextStatus = item.availabilityStatus === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    try {
      const response = await api.patch(`/api/menu/${item.itemId}/availability`, {
        availabilityStatus: nextStatus,
      });
      setMenuItems((prev) =>
        prev.map((i) => (i.itemId === item.itemId ? response.data : i))
      );
      showNotification(`Availability for "${item.name}" changed to ${nextStatus}.`);
    } catch (err) {
      alert('Failed to update availability status.');
    }
  };

  return (
    <div className="page-container">
      {/* Top Header */}
      <div className="orders-header-row">
        <div>
          <span className="section-eyebrow">
            <ShieldCheck size={14} className="text-primary" />
            Administrative Portal
          </span>
          <h1 className="page-title">Admin Management Console</h1>
          <p className="page-subtitle">
            Configure restaurant catalog, live menu pricing, availability, and operations
          </p>
        </div>

        <button onClick={openCreateModal} className="btn btn-primary btn-sm">
          <Plus size={16} style={{ marginRight: '6px' }} />
          Add New Dish
        </button>
      </div>

      {successMsg && (
        <div className="alert-box alert-success" style={{ margin: '1rem 0' }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="alert-box alert-error" style={{ margin: '1rem 0' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Menu Catalog Table Card */}
      <div className="section-card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header-flex">
          <h2 className="section-heading">Menu Catalog ({menuItems.length} dishes)</h2>
          <button
            onClick={fetchMenu}
            className="btn btn-outline btn-sm"
            title="Reload menu data"
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} style={{ marginRight: '5px' }} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading menu management data...</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {menuItems.map((item) => {
                  const imgUrl = getFoodImage(item.name);
                  const isAvailable = item.availabilityStatus === 'AVAILABLE';

                  return (
                    <tr key={item.itemId}>
                      <td className="admin-dish-cell">
                        <img
                          src={imgUrl}
                          alt={item.name}
                          className="admin-dish-thumb"
                          onError={handleImageError}
                        />
                        <div>
                          <strong className="dish-table-name">{item.name}</strong>
                          <span className="dish-table-id">ID: #{item.itemId}</span>
                        </div>
                      </td>
                      <td className="admin-desc-cell">{item.description}</td>
                      <td className="font-semibold text-primary">₹{Number(item.price).toFixed(2)}</td>
                      <td>
                        <button
                          onClick={() => handleToggleAvailability(item)}
                          className={`btn-toggle-availability ${
                            isAvailable ? 'toggle-avail' : 'toggle-unavail'
                          }`}
                          title="Click to toggle availability"
                        >
                          <StatusBadge status={item.availabilityStatus} />
                        </button>
                      </td>
                      <td>
                        <div className="admin-actions-cell">
                          <button
                            onClick={() => openEditModal(item)}
                            className="btn-icon-subtle"
                            title="Edit dish"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.itemId, item.name)}
                            className="btn-icon-danger"
                            title="Delete dish"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 className="modal-title">
                {modalMode === 'CREATE' ? 'Add New Dish to Menu' : 'Edit Menu Dish'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="btn-icon-subtle">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="modal-form">
              <div className="form-group">
                <label className="form-label">Dish Name *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Butter Chicken"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Flavor profile, spices, and ingredients..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="form-input"
                  required
                  placeholder="e.g. 260.00"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Initial Availability</label>
                <select
                  className="form-input"
                  value={formData.availabilityStatus}
                  onChange={(e) =>
                    setFormData({ ...formData, availabilityStatus: e.target.value })
                  }
                >
                  <option value="AVAILABLE">AVAILABLE (In Stock)</option>
                  <option value="UNAVAILABLE">UNAVAILABLE (Sold Out)</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={modalSubmitting}
                >
                  {modalSubmitting
                    ? 'Saving...'
                    : modalMode === 'CREATE'
                    ? 'Create Dish'
                    : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
