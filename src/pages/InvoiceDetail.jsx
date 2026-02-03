import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { pdf } from '@react-pdf/renderer';
import InvoicePDF from '../components/InvoicePDF';
import { ArrowLeft, Download, Send, CheckCircle, Clock, FileText, Printer } from 'lucide-react';
import { formatCurrency, formatDate, calculateInvoiceSubtotal, calculateInvoiceTax, calculateInvoiceTotal, getStatusColor, getStatusLabel } from '../utils/helpers';

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { invoices, customers, companyInfo } = state;

  const invoice = invoices.find(i => i.id === id);
  const customer = invoice ? customers.find(c => c.id === invoice.customerId) : null;

  if (!invoice || !customer) {
    return (
      <div className="text-center py-20">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900">Invoice not found</h2>
        <p className="text-gray-500 mt-2">The invoice you're looking for doesn't exist.</p>
        <Link to="/invoices" className="btn-primary inline-block mt-4">Back to Invoices</Link>
      </div>
    );
  }

  const subtotal = calculateInvoiceSubtotal(invoice.items);
  const tax = calculateInvoiceTax(invoice.items, invoice.taxRate);
  const total = calculateInvoiceTotal(invoice.items, invoice.taxRate);

  const handleDownloadPDF = async () => {
    const blob = await pdf(<InvoicePDF invoice={invoice} customer={customer} company={companyInfo} />).toBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${invoice.id}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStatusChange = (status) => {
    dispatch({ type: 'UPDATE_INVOICE_STATUS', payload: { id: invoice.id, status } });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/invoices')} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{invoice.id}</h1>
              <span className={getStatusColor(invoice.status)}>{getStatusLabel(invoice.status)}</span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">Issued {formatDate(invoice.issueDate)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {invoice.status === 'draft' && (
            <button onClick={() => handleStatusChange('pending')} className="btn-secondary inline-flex items-center gap-2">
              <Send className="w-4 h-4" /> Send Invoice
            </button>
          )}
          {(invoice.status === 'pending' || invoice.status === 'overdue') && (
            <button onClick={() => handleStatusChange('paid')} className="btn-success inline-flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Mark as Paid
            </button>
          )}
          <button onClick={handleDownloadPDF} className="btn-primary inline-flex items-center gap-2">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Invoice Card */}
      <div className="card">
        {/* From / To */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">From</h3>
            <p className="font-semibold text-gray-900">{companyInfo.name}</p>
            <p className="text-sm text-gray-600 mt-1">{companyInfo.address}</p>
            <p className="text-sm text-gray-600">{companyInfo.city}, {companyInfo.state} {companyInfo.zip}</p>
            <p className="text-sm text-gray-600">{companyInfo.email}</p>
            <p className="text-sm text-gray-600">{companyInfo.phone}</p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Bill To</h3>
            <p className="font-semibold text-gray-900">{customer.name}</p>
            <p className="text-sm text-gray-600 mt-1">{customer.address}</p>
            <p className="text-sm text-gray-600">{customer.city}{customer.state ? `, ${customer.state}` : ''} {customer.zip}</p>
            <p className="text-sm text-gray-600">{customer.email}</p>
            {customer.taxId && <p className="text-sm text-gray-600">Tax ID: {customer.taxId}</p>}
          </div>
        </div>

        {/* Invoice Meta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-xl mb-8">
          <div>
            <p className="text-xs text-gray-500 font-medium">Invoice Number</p>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">{invoice.id}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Issue Date</p>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">{formatDate(invoice.issueDate)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Due Date</p>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">{formatDate(invoice.dueDate)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Payment Status</p>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">
              {invoice.paidDate ? `Paid ${formatDate(invoice.paidDate)}` : getStatusLabel(invoice.status)}
            </p>
          </div>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase pb-3 pr-4">Description</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase pb-3 px-4">Qty</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase pb-3 px-4">Rate</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase pb-3 pl-4">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, idx) => (
                <tr key={idx} className="border-b border-gray-100">
                  <td className="py-3 pr-4">
                    <p className="text-sm font-medium text-gray-900">{item.description}</p>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600 text-center">{item.quantity}</td>
                  <td className="py-3 px-4 text-sm text-gray-600 text-right">{formatCurrency(item.rate)}</td>
                  <td className="py-3 pl-4 text-sm font-medium text-gray-900 text-right">{formatCurrency(item.quantity * item.rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mt-6">
          <div className="w-72 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="text-gray-900 font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Tax ({invoice.taxRate}%)</span>
              <span className="text-gray-900 font-medium">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-indigo-600">
              <span className="text-gray-900">Total</span>
              <span className="text-indigo-600">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="mt-8 p-4 bg-gray-50 rounded-xl">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Notes</h3>
            <p className="text-sm text-gray-600">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
