import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import { Package, Plus, Search, Edit2, Trash2, DollarSign } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

const emptyService = { name: '', description: '', rate: 0, unit: 'hour' };

export default function Services() {
  const { state, dispatch } = useApp();
  const { services } = state;
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [form, setForm] = useState(emptyService);

  const filtered = services.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => {
    setEditingService(null);
    setForm(emptyService);
    setModalOpen(true);
  };

  const openEdit = (service) => {
    setEditingService(service);
    setForm({ ...service });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name) {
      alert('Service name is required');
      return;
    }
    if (editingService) {
      dispatch({ type: 'UPDATE_SERVICE', payload: { ...form, id: editingService.id } });
    } else {
      dispatch({ type: 'ADD_SERVICE', payload: form });
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      dispatch({ type: 'DELETE_SERVICE', payload: id });
    }
  };

  const unitLabels = {
    hour: '/hr',
    project: '/project',
    month: '/mo',
    day: '/day',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-sm text-gray-500 mt-1">{services.length} services available</p>
        </div>
        <button onClick={openNew} className="btn-primary inline-flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(service => (
          <div key={service.id} className="card hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">{service.name}</h3>
                  <p className="text-xs text-gray-500">{service.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(service)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(service.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-4">{service.description}</p>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div className="flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                <span className="text-lg font-bold text-gray-900">{formatCurrency(service.rate)}</span>
              </div>
              <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                {unitLabels[service.unit] || service.unit}
              </span>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No services found</p>
          </div>
        )}
      </div>

      {/* Service Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingService ? 'Edit Service' : 'Add Service'}>
        <div className="space-y-4">
          <div>
            <label className="label">Service Name *</label>
            <input type="text" value={form.name} onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))} className="input-field" placeholder="Web Development" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))} className="input-field" rows={2} placeholder="Service description..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Rate ($)</label>
              <input type="number" min="0" step="0.01" value={form.rate} onChange={(e) => setForm(prev => ({ ...prev, rate: parseFloat(e.target.value) || 0 }))} className="input-field" />
            </div>
            <div>
              <label className="label">Billing Unit</label>
              <select value={form.unit} onChange={(e) => setForm(prev => ({ ...prev, unit: e.target.value }))} className="input-field">
                <option value="hour">Per Hour</option>
                <option value="day">Per Day</option>
                <option value="project">Per Project</option>
                <option value="month">Per Month</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">{editingService ? 'Update' : 'Add'} Service</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
