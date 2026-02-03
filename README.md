# 🧾 Invoice Generator

A modern, full-featured invoice management application built with React and TailwindCSS. Create professional invoices, manage customers and services, export to PDF, and track payment statuses — all from a clean, responsive interface.

![Dashboard](https://via.placeholder.com/1200x630/4F46E5/ffffff?text=Invoice+Generator+Dashboard)

## ✨ Features

- **📊 Dashboard** — Revenue overview, pending/overdue tracking, recent invoices at a glance
- **📄 Invoice Management** — Create, view, filter, and delete invoices with full line-item support
- **📥 PDF Export** — Download professional PDF invoices with company branding and full details
- **👥 Customer Management** — Add, edit, and manage client records with contact info and tax IDs
- **📦 Service Catalog** — Maintain a reusable library of services with rates and billing units
- **🔄 Status Tracking** — Draft → Pending → Paid/Overdue workflow with one-click status updates
- **⚙️ Company Settings** — Customize company info and bank details that appear on invoices
- **📱 Fully Responsive** — Works beautifully on desktop, tablet, and mobile devices
- **🎨 Modern UI** — Clean design with TailwindCSS, smooth transitions, and intuitive navigation

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **React 19** | UI framework with hooks & context |
| **TailwindCSS 4** | Utility-first styling |
| **React Router 7** | Client-side routing |
| **@react-pdf/renderer** | PDF generation in the browser |
| **Lucide React** | Beautiful icon library |
| **date-fns** | Date formatting utilities |
| **Vite** | Fast build tool & dev server |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Clone the repository
git clone https://github.com/emreylmaz/invoice-generator.git

# Navigate to project directory
cd invoice-generator

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## 📸 Screenshots

### Dashboard
> Revenue overview with stats, recent invoices, and payment breakdown

### Invoice List
> Filter by status, search by client or invoice number

### Invoice Detail & PDF Export
> Full invoice view with PDF download capability

### Create Invoice
> Line items with auto-calculated totals and tax

### Customer Management
> Card-based client directory with stats

### Service Catalog
> Reusable services with rates and billing units

## 📁 Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Layout.jsx        # Sidebar navigation layout
│   ├── Modal.jsx         # Reusable modal dialog
│   ├── StatCard.jsx      # Dashboard stat cards
│   └── InvoicePDF.jsx    # PDF document template
├── context/
│   └── AppContext.jsx    # Global state management
├── data/
│   └── demoData.js       # Realistic demo data
├── pages/
│   ├── Dashboard.jsx     # Main dashboard
│   ├── Invoices.jsx      # Invoice list
│   ├── InvoiceDetail.jsx # Single invoice view
│   ├── CreateInvoice.jsx # Invoice creation form
│   ├── Customers.jsx     # Customer management
│   ├── Services.jsx      # Service catalog
│   └── Settings.jsx      # Company settings
├── utils/
│   └── helpers.js        # Utility functions
├── App.jsx               # Route definitions
├── main.jsx              # App entry point
└── index.css             # Global styles
```

## 🎯 Demo Data

The app comes pre-loaded with realistic demo data:

- **5 Customers** — Companies from US, UK, and Sweden
- **10 Services** — Web dev, design, cloud, SEO, and more
- **6 Invoices** — Various statuses (paid, pending, overdue, draft)
- **Company Profile** — Pre-configured "DevStudio Pro" branding

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
