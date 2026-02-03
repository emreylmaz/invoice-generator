import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import { Users, Plus, Search, Edit2, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import { formatDate, formatCurrency, calculateInvoiceTotal } from '../utils/helpers';

const emptyCustomer = { name: '', email: '', phone: '', address: '', city: '', state: '', zip: '', country: '', taxId: '' };

export default function Customers() {
  const { state, dispatch } = useApp();
  const { customers, invoices } = state;
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(emptyCustomer);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const getCustomerStats = (customerId) => {
    const custInvoices = invoices.filter(i => i.customerId === customerId);
    const total = custInvoices.reduce((sum, i) => sum + calculateInvoiceTotal(i.items, i.taxRate), 0);
    return { count: custInvoices.length, total };
  };

  const openNew = () => {
    setEditingCustomer(null);
    setForm(emptyCustomer);
    setModalOpen(true);
  };

  const openEdit = (customer) => {
    setEditingCustomer(customer);
    setForm({ ...customer });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.email) {
      alert('Name and email are required');
      return;
    }
    if (editingCustomer) {
      dispatch({ type: 'UPDATE_CUSTOMER', payload: { ...form, id: editingCustomer.id } });
    } else {
      dispatch({ type: 'ADD_CUSTOMER', payload: form });
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    const hasInvoices = invoices.some(i => i.customerId === id);
    if (hasInvoices) {
      alert('Cannot delete customer with existing invoices');
      return;
    }
    if (window.confirm('Are you sure you want to delete this customer?')) {
      dispatch({ type: 'DELETE_CUSTOMER', payload: id });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-1">{customers.length} total customers</p>
        </div>
        <button onClick={openNew} className="btn-primary inline-flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Customer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(customer => {
          const stats = getCustomerStats(customer.id);
          return (
            <div key={customer.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-indigo-600">
                      {customer.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{customer.name}</h3>
                    <p className="text-xs text-gray-500">Since {formatDate(customer.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(customer)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(customer.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{customer.email}</span>
                </div>
                {customer.phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>{customer.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{customer.city}{customer.state ? `, ${customer.state}` : ''}, {customer.country}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                <div className="text-xs text-gray-500">{stats.count} invoice{stats.count !== 1 ? 's' : ''}</div>
                <div className="text-sm font-semibold text-gray-900">{formatCurrency(stats.total)}</div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No customers found</p>
          </div>
        )}
      </div>

      {/* Customer Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCustomer ? 'Edit Customer' : 'Add Customer'} maxWidth="max-w-xl">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Company Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))} className="input-field" placeholder="Acme Corporation" />
            </div>
            <div>
              <label className="label">Email *</label>
              <input type="email" value={form.email} onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))} className="input-field" placeholder="billing@company.com" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input type="text" value={form.phone} onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))} className="input-field" placeholder="+1 (555) 000-0000" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address</label>
              <input type="text" value={form.address} onChange={(e) => setForm(prev => ({ ...prev, address: e.target.value }))} className="input-field" placeholder="123 Business Ave" />
            </div>
            <div>
              <label className="label">City</label>
              <input type="text" value={form.city} onChange={(e) => setForm(prev => ({ ...prev, city: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="label">State</label>
              <input type="text" value={form.state} onChange={(e) => setForm(prev => ({ ...prev, state: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="label">ZIP Code</label>
              <input type="text" value={form.zip} onChange={(e) => setForm(prev => ({ ...prev, zip: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="label">Country</label>
              <input type="text" value={form.country} onChange={(e) => setForm(prev => ({ ...prev, country: e.target.value }))} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Tax ID</label>
              <input type="text" value={form.taxId} onChange={(e) => setForm(prev => ({ ...prev, taxId: e.target.value }))} className="input-field" placeholder="TAX-000-000" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">{editingCustomer ? 'Update' : 'Add'} Customer</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
