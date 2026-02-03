import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { getTodayString, getDueDateString, formatCurrency } from '../utils/helpers';

export default function CreateInvoice() {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { customers, services } = state;

  const [form, setForm] = useState({
    customerId: '',
    issueDate: getTodayString(),
    dueDate: getDueDateString(),
    taxRate: 10,
    notes: '',
    items: [{ serviceId: '', description: '', quantity: 1, rate: 0 }],
  });

  const addItem = () => {
    setForm(prev => ({
      ...prev,
      items: [...prev.items, { serviceId: '', description: '', quantity: 1, rate: 0 }],
    }));
  };

  const removeItem = (idx) => {
    if (form.items.length <= 1) return;
    setForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));
  };

  const updateItem = (idx, field, value) => {
    setForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i !== idx) return item;
        const updated = { ...item, [field]: value };
        if (field === 'serviceId' && value) {
          const svc = services.find(s => s.id === value);
          if (svc) {
            updated.description = svc.description;
            updated.rate = svc.rate;
          }
        }
        return updated;
      }),
    }));
  };

  const subtotal = form.items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
  const tax = subtotal * (form.taxRate / 100);
  const total = subtotal + tax;

  const handleSubmit = (status) => {
    if (!form.customerId) {
      alert('Please select a customer');
      return;
    }
    if (form.items.some(item => !item.description)) {
      alert('Please fill in all item descriptions');
      return;
    }

    dispatch({
      type: 'ADD_INVOICE',
      payload: {
        ...form,
        status,
        paidDate: null,
        items: form.items.map(({ serviceId, ...rest }) => ({ ...rest, serviceId })),
      },
    });
    navigate('/invoices');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/invoices')} className="p-2 rounded-lg hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Invoice</h1>
          <p className="text-sm text-gray-500 mt-0.5">Fill in the details below</p>
        </div>
      </div>

      {/* Customer & Dates */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Invoice Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Customer</label>
            <select value={form.customerId} onChange={(e) => setForm(prev => ({ ...prev, customerId: e.target.value }))} className="input-field">
              <option value="">Select a customer...</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Issue Date</label>
            <input type="date" value={form.issueDate} onChange={(e) => setForm(prev => ({ ...prev, issueDate: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="label">Due Date</label>
            <input type="date" value={form.dueDate} onChange={(e) => setForm(prev => ({ ...prev, dueDate: e.target.value }))} className="input-field" />
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Line Items</h2>
          <button onClick={addItem} className="btn-secondary inline-flex items-center gap-1.5 text-xs">
            <Plus className="w-3.5 h-3.5" /> Add Item
          </button>
        </div>

        <div className="space-y-3">
          {/* Header */}
          <div className="hidden sm:grid grid-cols-12 gap-3 text-xs font-medium text-gray-500 uppercase px-1">
            <div className="col-span-2">Service</div>
            <div className="col-span-4">Description</div>
            <div className="col-span-2">Quantity</div>
            <div className="col-span-2">Rate ($)</div>
            <div className="col-span-1 text-right">Amount</div>
            <div className="col-span-1"></div>
          </div>

          {form.items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="sm:col-span-2">
                <label className="label sm:hidden">Service</label>
                <select value={item.serviceId} onChange={(e) => updateItem(idx, 'serviceId', e.target.value)} className="input-field text-sm">
                  <option value="">Custom</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="label sm:hidden">Description</label>
                <input type="text" value={item.description} onChange={(e) => updateItem(idx, 'description', e.target.value)} placeholder="Description" className="input-field text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="label sm:hidden">Quantity</label>
                <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', parseInt(e.target.value) || 0)} className="input-field text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="label sm:hidden">Rate</label>
                <input type="number" min="0" step="0.01" value={item.rate} onChange={(e) => updateItem(idx, 'rate', parseFloat(e.target.value) || 0)} className="input-field text-sm" />
              </div>
              <div className="sm:col-span-1 flex items-center justify-end">
                <span className="text-sm font-semibold text-gray-900">{formatCurrency(item.quantity * item.rate)}</span>
              </div>
              <div className="sm:col-span-1 flex items-center justify-end">
                <button onClick={() => removeItem(idx)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500" disabled={form.items.length <= 1}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="flex flex-col items-end mt-6 pt-4 border-t border-gray-200">
          <div className="w-72 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm items-center gap-3">
              <span className="text-gray-500">Tax</span>
              <div className="flex items-center gap-2">
                <input type="number" min="0" max="100" value={form.taxRate} onChange={(e) => setForm(prev => ({ ...prev, taxRate: parseFloat(e.target.value) || 0 }))} className="w-16 input-field text-sm text-right" />
                <span className="text-gray-500">%</span>
                <span className="font-medium text-gray-900 w-24 text-right">{formatCurrency(tax)}</span>
              </div>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-indigo-600">
              <span>Total</span>
              <span className="text-indigo-600">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Notes</h2>
        <textarea
          value={form.notes}
          onChange={(e) => setForm(prev => ({ ...prev, notes: e.target.value }))}
          rows={3}
          placeholder="Additional notes or payment instructions..."
          className="input-field"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <button onClick={() => navigate('/invoices')} className="btn-secondary">Cancel</button>
        <button onClick={() => handleSubmit('draft')} className="btn-secondary">Save as Draft</button>
        <button onClick={() => handleSubmit('pending')} className="btn-primary">Create & Send</button>
      </div>
    </div>
  );
}
