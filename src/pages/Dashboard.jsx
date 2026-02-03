import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import { FileText, DollarSign, Clock, AlertTriangle, Users, TrendingUp, ArrowRight } from 'lucide-react';
import { formatCurrency, formatDate, calculateInvoiceTotal, getStatusColor, getStatusLabel } from '../utils/helpers';

export default function Dashboard() {
  const { state } = useApp();
  const { invoices, customers } = state;

  const totalRevenue = invoices
    .filter(i => i.status === 'paid')
    .reduce((sum, i) => sum + calculateInvoiceTotal(i.items, i.taxRate), 0);

  const pendingAmount = invoices
    .filter(i => i.status === 'pending')
    .reduce((sum, i) => sum + calculateInvoiceTotal(i.items, i.taxRate), 0);

  const overdueAmount = invoices
    .filter(i => i.status === 'overdue')
    .reduce((sum, i) => sum + calculateInvoiceTotal(i.items, i.taxRate), 0);

  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Overview of your invoicing activity</p>
        </div>
        <Link to="/invoices/new" className="btn-primary inline-flex items-center gap-2 self-start">
          <FileText className="w-4 h-4" />
          New Invoice
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} subtitle="From paid invoices" icon={DollarSign} color="emerald" />
        <StatCard title="Pending" value={formatCurrency(pendingAmount)} subtitle={`${invoices.filter(i => i.status === 'pending').length} invoices`} icon={Clock} color="amber" />
        <StatCard title="Overdue" value={formatCurrency(overdueAmount)} subtitle={`${invoices.filter(i => i.status === 'overdue').length} invoices`} icon={AlertTriangle} color="red" />
        <StatCard title="Total Clients" value={customers.length} subtitle={`${invoices.length} total invoices`} icon={Users} color="indigo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Invoices</h2>
            <Link to="/invoices" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-3 pr-4">Invoice</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-3 pr-4">Client</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-3 pr-4">Amount</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-3 pr-4">Date</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map(invoice => {
                  const customer = customers.find(c => c.id === invoice.customerId);
                  return (
                    <tr key={invoice.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 pr-4">
                        <Link to={`/invoices/${invoice.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                          {invoice.id}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-sm text-gray-700">{customer?.name || 'Unknown'}</td>
                      <td className="py-3 pr-4 text-sm font-medium text-gray-900">
                        {formatCurrency(calculateInvoiceTotal(invoice.items, invoice.taxRate))}
                      </td>
                      <td className="py-3 pr-4 text-sm text-gray-500">{formatDate(invoice.issueDate)}</td>
                      <td className="py-3">
                        <span className={getStatusColor(invoice.status)}>{getStatusLabel(invoice.status)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Revenue Breakdown */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue Breakdown</h2>
          <div className="space-y-4">
            {[
              { label: 'Paid', amount: totalRevenue, color: 'bg-emerald-500', total: totalRevenue + pendingAmount + overdueAmount },
              { label: 'Pending', amount: pendingAmount, color: 'bg-amber-500', total: totalRevenue + pendingAmount + overdueAmount },
              { label: 'Overdue', amount: overdueAmount, color: 'bg-red-500', total: totalRevenue + pendingAmount + overdueAmount },
            ].map(({ label, amount, color, total }) => (
              <div key={label}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-gray-600 font-medium">{label}</span>
                  <span className="text-gray-900 font-semibold">{formatCurrency(amount)}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className={`${color} rounded-full h-2 transition-all`} style={{ width: `${total > 0 ? (amount / total) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Total Outstanding</span>
              <span className="text-lg font-bold text-gray-900">{formatCurrency(pendingAmount + overdueAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
