import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { formatCurrency, formatDateShort, calculateInvoiceSubtotal, calculateInvoiceTax, calculateInvoiceTotal } from '../utils/helpers';

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: 'Helvetica', color: '#1f2937' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  companyName: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#4f46e5' },
  companyDetail: { fontSize: 9, color: '#6b7280', marginTop: 2 },
  invoiceTitle: { fontSize: 28, fontFamily: 'Helvetica-Bold', color: '#111827', textAlign: 'right' },
  invoiceMeta: { fontSize: 9, color: '#6b7280', textAlign: 'right', marginTop: 2 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  billTo: { fontSize: 10, lineHeight: 1.6 },
  billToName: { fontFamily: 'Helvetica-Bold', fontSize: 12 },
  table: { marginTop: 10 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f3f4f6', borderRadius: 4, padding: 8, marginBottom: 4 },
  tableHeaderText: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: '#6b7280', textTransform: 'uppercase' },
  tableRow: { flexDirection: 'row', padding: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  tableCell: { fontSize: 10 },
  colDesc: { flex: 3 },
  colQty: { flex: 1, textAlign: 'center' },
  colRate: { flex: 1, textAlign: 'right' },
  colAmount: { flex: 1, textAlign: 'right' },
  totals: { marginTop: 16, alignItems: 'flex-end' },
  totalRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 4, width: 220 },
  totalLabel: { flex: 1, fontSize: 10, color: '#6b7280' },
  totalValue: { width: 100, textAlign: 'right', fontSize: 10 },
  grandTotal: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8, paddingTop: 8, borderTopWidth: 2, borderTopColor: '#4f46e5', width: 220 },
  grandTotalLabel: { flex: 1, fontSize: 13, fontFamily: 'Helvetica-Bold', color: '#111827' },
  grandTotalValue: { width: 100, textAlign: 'right', fontSize: 13, fontFamily: 'Helvetica-Bold', color: '#4f46e5' },
  notes: { marginTop: 30, padding: 12, backgroundColor: '#f9fafb', borderRadius: 6 },
  notesTitle: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: '#6b7280', marginBottom: 4, textTransform: 'uppercase' },
  notesText: { fontSize: 9, color: '#4b5563', lineHeight: 1.5 },
  footer: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', fontSize: 8, color: '#9ca3af' },
  statusBadge: { padding: '3 10', borderRadius: 10, fontSize: 9, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase' },
});

const statusColors = {
  paid: { bg: '#d1fae5', color: '#065f46' },
  pending: { bg: '#fef3c7', color: '#92400e' },
  overdue: { bg: '#fee2e2', color: '#991b1b' },
  draft: { bg: '#f3f4f6', color: '#374151' },
};

export default function InvoicePDF({ invoice, customer, company }) {
  const subtotal = calculateInvoiceSubtotal(invoice.items);
  const tax = calculateInvoiceTax(invoice.items, invoice.taxRate);
  const total = calculateInvoiceTotal(invoice.items, invoice.taxRate);
  const sc = statusColors[invoice.status] || statusColors.draft;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.companyName}>{company.name}</Text>
            <Text style={styles.companyDetail}>{company.address}</Text>
            <Text style={styles.companyDetail}>{company.city}, {company.state} {company.zip}</Text>
            <Text style={styles.companyDetail}>{company.email}</Text>
            <Text style={styles.companyDetail}>{company.phone}</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceMeta}>{invoice.id}</Text>
            <Text style={styles.invoiceMeta}>Issued: {formatDateShort(invoice.issueDate)}</Text>
            <Text style={styles.invoiceMeta}>Due: {formatDateShort(invoice.dueDate)}</Text>
            <View style={{ marginTop: 6, alignItems: 'flex-end' }}>
              <Text style={[styles.statusBadge, { backgroundColor: sc.bg, color: sc.color }]}>
                {invoice.status}
              </Text>
            </View>
          </View>
        </View>

        {/* Bill To */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bill To</Text>
          <Text style={styles.billToName}>{customer.name}</Text>
          <Text style={styles.billTo}>{customer.address}</Text>
          <Text style={styles.billTo}>{customer.city}{customer.state ? `, ${customer.state}` : ''} {customer.zip}</Text>
          <Text style={styles.billTo}>{customer.email}</Text>
          {customer.taxId && <Text style={styles.billTo}>Tax ID: {customer.taxId}</Text>}
        </View>

        {/* Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.colDesc]}>Description</Text>
            <Text style={[styles.tableHeaderText, styles.colQty]}>Qty</Text>
            <Text style={[styles.tableHeaderText, styles.colRate]}>Rate</Text>
            <Text style={[styles.tableHeaderText, styles.colAmount]}>Amount</Text>
          </View>
          {invoice.items.map((item, idx) => (
            <View key={idx} style={styles.tableRow}>
              <Text style={[styles.tableCell, styles.colDesc]}>{item.description}</Text>
              <Text style={[styles.tableCell, styles.colQty]}>{item.quantity}</Text>
              <Text style={[styles.tableCell, styles.colRate]}>{formatCurrency(item.rate)}</Text>
              <Text style={[styles.tableCell, styles.colAmount]}>{formatCurrency(item.quantity * item.rate)}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax ({invoice.taxRate}%)</Text>
            <Text style={styles.totalValue}>{formatCurrency(tax)}</Text>
          </View>
          <View style={styles.grandTotal}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(total)}</Text>
          </View>
        </View>

        {/* Notes */}
        {invoice.notes && (
          <View style={styles.notes}>
            <Text style={styles.notesTitle}>Notes</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          {company.name} • {company.website} • {company.email} • Tax ID: {company.taxId}
        </Text>
      </Page>
    </Document>
  );
}
