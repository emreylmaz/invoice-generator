import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FileText, Plus, Search, Filter, Trash2, Eye } from 'lucide-react';
import { formatCurrency, formatDate, calculateInvoiceTotal, getStatusColor, getStatusLabel } from '../utils/helpers';

export default function Invoices() {
  const { state, dispatch } = useApp();
  const { invoices, customers } = state;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = invoices.filter(inv => {
    const customer = customers.find(c => c.id === inv.customerId);
    const matchesSearch = inv.id.toLowerCase().includes(search.toLowerCase()) ||
      customer?.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sorted = [...filtered].sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate));

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      dispatch({ type: 'DELETE_INVOICE', payload: id });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-sm text-gray-500 mt-1">{invoices.length} total invoices</p>
        </div>
        <Link to="/invoices/new" className="btn-primary inline-flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" />
          Create Invoice
        </Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-auto"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Invoice</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Client</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Issue Date</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Due Date</th>
                <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Amount</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
                <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(invoice => {
                const customer = customers.find(c => c.id === invoice.customerId);
                return (
                  <tr key={invoice.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <Link to={`/invoices/${invoice.id}`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
                        {invoice.id}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{customer?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{customer?.email}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(invoice.issueDate)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(invoice.dueDate)}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                      {formatCurrency(calculateInvoiceTotal(invoice.items, invoice.taxRate))}
                    </td>
                    <td className="px-6 py-4">
                      <span className={getStatusColor(invoice.status)}>{getStatusLabel(invoice.status)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/invoices/${invoice.id}`} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDelete(invoice.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No invoices found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
