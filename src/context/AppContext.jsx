import { createContext, useContext, useReducer } from 'react';
import { customers as initialCustomers, services as initialServices, invoices as initialInvoices, companyInfo } from '../data/demoData';
import { generateInvoiceId } from '../utils/helpers';

const AppContext = createContext();

const initialState = {
  customers: initialCustomers,
  services: initialServices,
  invoices: initialInvoices,
  companyInfo,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'ADD_CUSTOMER':
      return { ...state, customers: [...state.customers, { ...action.payload, id: `cust-${String(state.customers.length + 1).padStart(3, '0')}`, createdAt: new Date().toISOString().split('T')[0] }] };
    case 'UPDATE_CUSTOMER':
      return { ...state, customers: state.customers.map(c => c.id === action.payload.id ? action.payload : c) };
    case 'DELETE_CUSTOMER':
      return { ...state, customers: state.customers.filter(c => c.id !== action.payload) };
    case 'ADD_INVOICE':
      return { ...state, invoices: [...state.invoices, { ...action.payload, id: generateInvoiceId(state.invoices) }] };
    case 'UPDATE_INVOICE':
      return { ...state, invoices: state.invoices.map(i => i.id === action.payload.id ? action.payload : i) };
    case 'DELETE_INVOICE':
      return { ...state, invoices: state.invoices.filter(i => i.id !== action.payload) };
    case 'UPDATE_INVOICE_STATUS':
      return { ...state, invoices: state.invoices.map(i => i.id === action.payload.id ? { ...i, status: action.payload.status, paidDate: action.payload.status === 'paid' ? new Date().toISOString().split('T')[0] : i.paidDate } : i) };
    case 'ADD_SERVICE':
      return { ...state, services: [...state.services, { ...action.payload, id: `svc-${String(state.services.length + 1).padStart(3, '0')}` }] };
    case 'UPDATE_SERVICE':
      return { ...state, services: state.services.map(s => s.id === action.payload.id ? action.payload : s) };
    case 'DELETE_SERVICE':
      return { ...state, services: state.services.filter(s => s.id !== action.payload) };
    case 'UPDATE_COMPANY':
      return { ...state, companyInfo: action.payload };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
