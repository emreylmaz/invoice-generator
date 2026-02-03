import { format, parseISO, isAfter, isBefore } from 'date-fns';

export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  return format(parseISO(dateString), 'MMM dd, yyyy');
};

export const formatDateShort = (dateString) => {
  if (!dateString) return '—';
  return format(parseISO(dateString), 'MM/dd/yyyy');
};

export const calculateInvoiceSubtotal = (items) => {
  return items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
};

export const calculateInvoiceTax = (items, taxRate) => {
  const subtotal = calculateInvoiceSubtotal(items);
  return subtotal * (taxRate / 100);
};

export const calculateInvoiceTotal = (items, taxRate) => {
  const subtotal = calculateInvoiceSubtotal(items);
  const tax = subtotal * (taxRate / 100);
  return subtotal + tax;
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'paid':
      return 'badge-paid';
    case 'pending':
      return 'badge-pending';
    case 'overdue':
      return 'badge-overdue';
    case 'draft':
      return 'badge-draft';
    default:
      return 'badge-draft';
  }
};

export const getStatusLabel = (status) => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};

export const generateInvoiceId = (invoices) => {
  const year = new Date().getFullYear();
  const maxNum = invoices.reduce((max, inv) => {
    const parts = inv.id.split('-');
    const num = parseInt(parts[2], 10);
    return num > max ? num : max;
  }, 0);
  return `INV-${year}-${String(maxNum + 1).padStart(3, '0')}`;
};

export const getTodayString = () => {
  return format(new Date(), 'yyyy-MM-dd');
};

export const getDueDateString = (days = 30) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return format(date, 'yyyy-MM-dd');
};
