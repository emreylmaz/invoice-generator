import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Building2, Save, CheckCircle } from 'lucide-react';

export default function Settings() {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState({ ...state.companyInfo });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    dispatch({ type: 'UPDATE_COMPANY', payload: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your company information</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
            <Building2 className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Company Information</h2>
            <p className="text-sm text-gray-500">This appears on your invoices</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Company Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="label">Phone</label>
            <input type="text" value={form.phone} onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))} className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <input type="text" value={form.address} onChange={(e) => setForm(prev => ({ ...prev, address: e.target.value }))} className="input-field" />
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
          <div>
            <label className="label">Website</label>
            <input type="text" value={form.website} onChange={(e) => setForm(prev => ({ ...prev, website: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="label">Tax ID</label>
            <input type="text" value={form.taxId} onChange={(e) => setForm(prev => ({ ...prev, taxId: e.target.value }))} className="input-field" />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Bank Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Bank Name</label>
            <input type="text" value={form.bankName} onChange={(e) => setForm(prev => ({ ...prev, bankName: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="label">Account Number</label>
            <input type="text" value={form.bankAccount} onChange={(e) => setForm(prev => ({ ...prev, bankAccount: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="label">Routing Number</label>
            <input type="text" value={form.bankRouting} onChange={(e) => setForm(prev => ({ ...prev, bankRouting: e.target.value }))} className="input-field" />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={handleSave} className="btn-primary inline-flex items-center gap-2">
          {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
