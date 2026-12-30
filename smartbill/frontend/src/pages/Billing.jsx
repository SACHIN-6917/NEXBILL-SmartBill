import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Plus, Printer, Trash2 } from 'lucide-react';
import { createInvoice, listParties } from '../services/invoiceService';
import { listProducts } from '../services/inventoryService';
import { formatCurrency } from '../utils/formatCurrency';

export default function Billing() {
  const [parties, setParties] = useState([]);
  const [products, setProducts] = useState([]);
  const [partyId, setPartyId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [placeOfSupply, setPlaceOfSupply] = useState('');
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState([{ product_id: '', quantity: 1, unit_price: '', discount: 0 }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedResult, setSavedResult] = useState(null);

  useEffect(() => {
    Promise.all([listParties({ limit: 100 }), listProducts({ limit: 100 })])
      .then(([pa, pr]) => {
        setParties(pa.parties || []);
        setProducts(pr.products || []);
      })
      .catch((err) => setError(err.message));
  }, []);

  const productMap = useMemo(() => {
    const m = new Map();
    products.forEach((p) => m.set(String(p.id), p));
    return m;
  }, [products]);

  const handleRowChange = (idx, field, value) => {
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== idx) return r;
        const next = { ...r, [field]: value };
        if (field === 'product_id') {
          const prod = productMap.get(String(value));
          if (prod) next.unit_price = prod.sale_price;
        }
        return next;
      })
    );
  };

  const addRow = () => setRows((prev) => [...prev, { product_id: '', quantity: 1, unit_price: '', discount: 0 }]);
  const removeRow = (idx) => setRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));

  const previewSubtotal = rows.reduce((sum, r) => {
    const qty = Number(r.quantity || 0);
    const price = Number(r.unit_price || 0);
    const disc = Number(r.discount || 0);
    return sum + Math.max(0, qty * price - disc);
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!partyId) {
      setError('Please select a customer/party.');
      return;
    }
    const validItems = rows.filter((r) => r.product_id && Number(r.quantity) > 0);
    if (validItems.length === 0) {
      setError('Add at least one valid product row.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createInvoice({
        party_id: Number(partyId),
        invoice_date: invoiceDate,
        place_of_supply: placeOfSupply || undefined,
        notes: notes || undefined,
        items: validItems.map((r) => ({
          product_id: Number(r.product_id),
          quantity: Number(r.quantity),
          unit_price: r.unit_price !== '' ? Number(r.unit_price) : undefined,
          discount: Number(r.discount || 0),
        })),
      });
      setSavedResult(res);
    } catch (err) {
      setError(err.message || 'Failed to save invoice');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="text-2xl font-heading font-bold">New GST Invoice</h1>
          <p className="text-sm text-muted">Fast billing with server-authoritative GST & stock locking.</p>
        </div>
        {savedResult && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal text-white text-sm font-medium"
          >
            <Printer className="w-4 h-4" /> Print A4 Invoice
          </button>
        )}
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm no-print">{error}</div>}

      <AnimatePresence>
        {savedResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-card bg-success/10 border border-success/30 text-success flex items-center gap-3 no-print"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div className="text-sm">
              Invoice <strong>{savedResult.invoice.invoice_number}</strong> saved! Grand Total:{' '}
              <strong className="tabular-nums">{formatCurrency(savedResult.invoice.grand_total)}</strong>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-6 no-print">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-surface border border-border rounded-card p-5 shadow-soft grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Party *</label>
              <select
                value={partyId}
                onChange={(e) => {
                  setPartyId(e.target.value);
                  const p = parties.find((x) => String(x.id) === e.target.value);
                  if (p) setPlaceOfSupply(p.state_code);
                }}
                required
                className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm"
              >
                <option value="">Select party...</option>
                {parties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.state_code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Invoice Date *</label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Place of Supply (State Code)</label>
              <input
                type="text"
                maxLength={2}
                value={placeOfSupply}
                onChange={(e) => setPlaceOfSupply(e.target.value)}
                placeholder="29"
                className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm"
              />
            </div>
          </div>

          <div className="bg-surface border border-border rounded-card p-5 shadow-soft space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-semibold text-base">Line Items</h2>
              <button type="button" onClick={addRow} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                <Plus className="w-4 h-4" /> Add Row
              </button>
            </div>

            <div className="space-y-2">
              {rows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <select
                    value={row.product_id}
                    onChange={(e) => handleRowChange(idx, 'product_id', e.target.value)}
                    className="col-span-5 px-2.5 py-2 rounded-lg border border-border bg-bg text-sm"
                    required
                  >
                    <option value="">Select product...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Stock: {p.current_stock})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0.001"
                    step="0.001"
                    placeholder="Qty"
                    value={row.quantity}
                    onChange={(e) => handleRowChange(idx, 'quantity', e.target.value)}
                    className="col-span-2 px-2.5 py-2 rounded-lg border border-border bg-bg text-sm tabular-nums"
                    required
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Price"
                    value={row.unit_price}
                    onChange={(e) => handleRowChange(idx, 'unit_price', e.target.value)}
                    className="col-span-2 px-2.5 py-2 rounded-lg border border-border bg-bg text-sm tabular-nums"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Disc"
                    value={row.discount}
                    onChange={(e) => handleRowChange(idx, 'discount', e.target.value)}
                    className="col-span-2 px-2.5 py-2 rounded-lg border border-border bg-bg text-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    className="col-span-1 p-2 text-danger hover:bg-danger/10 rounded-lg justify-self-center"
                    aria-label="Remove row"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <textarea
              placeholder="Notes (optional)"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm mt-2"
            />
          </div>
        </div>

        <div className="lg:sticky lg:top-6 h-fit bg-surface border border-border rounded-card p-5 shadow-soft space-y-4">
          <h2 className="font-heading font-semibold text-base">Invoice Summary</h2>
          <div className="space-y-2 text-sm tabular-nums">
            <div className="flex justify-between">
              <span className="text-muted">Estimated Taxable</span>
              <span>{formatCurrency(savedResult ? savedResult.invoice.subtotal : previewSubtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">CGST</span>
              <span>{formatCurrency(savedResult?.invoice.cgst_total || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">SGST</span>
              <span>{formatCurrency(savedResult?.invoice.sgst_total || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">IGST</span>
              <span>{formatCurrency(savedResult?.invoice.igst_total || 0)}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between font-bold text-base">
              <span>Grand Total</span>
              <span className="text-teal">{formatCurrency(savedResult ? savedResult.invoice.grand_total : previewSubtotal)}</span>
            </div>
            <p className="text-[11px] text-muted">Final GST & totals are computed by the server.</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-primary text-white font-medium text-sm hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Saving Invoice...' : 'Save Invoice'}
          </button>
        </div>
      </form>

      {/* Clean Printable A4 Invoice (no animation, no dark mode) */}
      {savedResult && (
        <div className="hidden print-only p-8 bg-white text-black">
          <div className="flex justify-between border-b pb-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold">TAX INVOICE</h1>
              <p className="text-sm">Invoice #: {savedResult.invoice.invoice_number}</p>
              <p className="text-sm">Date: {String(savedResult.invoice.invoice_date).slice(0, 10)}</p>
            </div>
            <div className="text-right text-sm">
              <p>Place of Supply: {savedResult.invoice.place_of_supply}</p>
              <p>Status: {savedResult.invoice.status}</p>
            </div>
          </div>
          <table className="w-full text-left border-collapse text-sm mb-6">
            <thead>
              <tr className="border-b">
                <th className="py-2">Product ID</th>
                <th className="py-2">Qty</th>
                <th className="py-2">Rate</th>
                <th className="py-2">Taxable</th>
                <th className="py-2">CGST</th>
                <th className="py-2">SGST</th>
                <th className="py-2">IGST</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {savedResult.items.map((it) => (
                <tr key={it.id} className="border-b">
                  <td className="py-2">{it.product_id}</td>
                  <td className="py-2">{it.quantity}</td>
                  <td className="py-2">{it.gst_rate}%</td>
                  <td className="py-2">{it.taxable_value}</td>
                  <td className="py-2">{it.cgst_amount}</td>
                  <td className="py-2">{it.sgst_amount}</td>
                  <td className="py-2">{it.igst_amount}</td>
                  <td className="py-2 text-right">{it.total_amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-right text-sm space-y-1">
            <p>Subtotal: {formatCurrency(savedResult.invoice.subtotal)}</p>
            <p>Grand Total: <strong>{formatCurrency(savedResult.invoice.grand_total)}</strong></p>
          </div>
        </div>
      )}
    </div>
  );
}
