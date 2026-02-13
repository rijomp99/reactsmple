import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { bills } from '../api';
import BillPaper from '../components/BillPaper';
import TaxInvoicePaper from '../components/TaxInvoicePaper';
import { computeTotals, roundOffAndFinal } from '../lib/billCalculations';
import { defaultItem } from '../lib/billDefaults';
import { annaBill } from '../lib/annaBill';
import { taxInvoiceBill } from '../lib/taxInvoiceBill';

const TEMPLATES = [
  { value: 'anna', label: 'Anna Style (TAX INVOICE - CASH)' },
  { value: 'tax-invoice', label: 'Tax Invoice (GST format)' },
];

export default function CreateBill() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [bill, setBill] = useState(() => JSON.parse(JSON.stringify(annaBill)));
  const isTaxInvoice = bill.billFormat === 'tax-invoice';

  useEffect(() => {
    if (!id) return;
    bills.get(id)
      .then((data) => setBill(JSON.parse(JSON.stringify(data))))
      .catch((e) => alert(e.message || 'Failed to load bill'))
      .finally(() => setLoading(false));
  }, [id]);

  const setTemplate = (value) => {
    setBill(JSON.parse(JSON.stringify(value === 'tax-invoice' ? taxInvoiceBill : annaBill)));
  };

  const update = (path, value) => {
    setBill((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const parts = path.split('.');
      let o = next;
      for (let i = 0; i < parts.length - 1; i++) {
        const k = parts[i];
        if (!(k in o)) o[k] = {};
        o = o[k];
      }
      o[parts[parts.length - 1]] = value;
      return next;
    });
  };

  const updateItem = (index, field, value) => {
    setBill((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next.items[index] = { ...next.items[index], [field]: value };
      return next;
    });
  };

  const addItem = () => {
    setBill((prev) => ({
      ...prev,
      items: [...prev.items, { ...defaultItem(), si: prev.items.length + 1 }],
    }));
  };

  const removeItem = (index) => {
    if (bill.items.length <= 1) return;
    setBill((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const saveBill = async () => {
    setSaving(true);
    try {
      const { total } = computeTotals(bill.items);
      const { finalAmount } = roundOffAndFinal(total);
      const toSave = { ...bill, finalAmount };
      if (isEdit) {
        await bills.update(id, toSave);
        navigate('/bill/' + id, { replace: true });
      } else {
        const created = await bills.create(toSave);
        navigate('/bill/' + created.id, { replace: true });
      }
    } catch (e) {
      alert(e.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div className="no-print" style={{ padding: '1rem 2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Link to={isEdit ? '/bill/' + id : '/'} style={{ color: '#1e3a5f' }}>← Back</Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ fontSize: '14px', fontWeight: 600, color: '#333' }}>Template:</label>
          <select
            value={bill.billFormat || 'anna'}
            onChange={(e) => setTemplate(e.target.value)}
            style={{ padding: '6px 10px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '14px', minWidth: '200px' }}
          >
            {TEMPLATES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <button type="button" onClick={saveBill} disabled={saving} style={btnPrimary}>
          {saving ? 'Saving...' : isEdit ? 'Update Bill' : 'Save Bill'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 520px', gap: '2rem' }}>
        <div>
          <Section title="Seller">
            <Row label="Name" value={bill.seller.name} onChange={(v) => update('seller.name', v)} />
            <Row label="Address" value={bill.seller.address} onChange={(v) => update('seller.address', v)} />
            <Row label="Email" value={bill.seller.email} onChange={(v) => update('seller.email', v)} />
            <Row label="Phone 1" value={bill.seller.phone1} onChange={(v) => update('seller.phone1', v)} />
            <Row label="Phone 2" value={bill.seller.phone2} onChange={(v) => update('seller.phone2', v)} />
            <Row label="GSTIN" value={bill.seller.gstin} onChange={(v) => update('seller.gstin', v)} />
            <Row label="State" value={bill.seller.state} onChange={(v) => update('seller.state', v)} />
            <Row label="State Code" value={bill.seller.stateCode} onChange={(v) => update('seller.stateCode', v)} />
          </Section>

          {isTaxInvoice ? (
            <>
              <Section title="Invoice Details">
                <Row label="Invoice No" value={bill.invoiceNo} onChange={(v) => update('invoiceNo', v)} />
                <Row label="Date" type="date" value={bill.date} onChange={(v) => update('date', v)} />
                <Row label="Destination" value={bill.destination} onChange={(v) => update('destination', v)} />
                <Row label="Motor Vehicle No" value={bill.vehicleNo} onChange={(v) => update('vehicleNo', v)} />
                <Row label="Delivery Note" value={bill.deliveryNote} onChange={(v) => update('deliveryNote', v)} />
                <Row label="Mode/Terms of Payment" value={bill.paymentTerms} onChange={(v) => update('paymentTerms', v)} />
                <Row label="Reference No. & Date" value={bill.referenceNo} onChange={(v) => update('referenceNo', v)} />
                <Row label="Other References" value={bill.otherRef} onChange={(v) => update('otherRef', v)} />
                <Row label="Buyer's Order No." value={bill.buyerOrderNo} onChange={(v) => update('buyerOrderNo', v)} />
                <Row label="Buyer Order Date" type="date" value={bill.buyerOrderDate} onChange={(v) => update('buyerOrderDate', v)} />
                <Row label="Dispatch Doc No." value={bill.dispatchDocNo} onChange={(v) => update('dispatchDocNo', v)} />
                <Row label="Delivery Note Date" type="date" value={bill.deliveryNoteDate} onChange={(v) => update('deliveryNoteDate', v)} />
                <Row label="Dispatched through" value={bill.dispatchedThrough} onChange={(v) => update('dispatchedThrough', v)} />
                <Row label="Bill of Lading / LR-RR No." value={bill.lrRrNo} onChange={(v) => update('lrRrNo', v)} />
                <Row label="Terms of Delivery" value={bill.termsOfDelivery} onChange={(v) => update('termsOfDelivery', v)} />
              </Section>
              <Section title="Consignee (Ship to)">
                <Row label="Name" value={bill.consigneeName} onChange={(v) => update('consigneeName', v)} />
                <Row label="State" value={bill.consigneeState} onChange={(v) => update('consigneeState', v)} />
                <Row label="State Code" value={bill.consigneeStateCode} onChange={(v) => update('consigneeStateCode', v)} />
              </Section>
            </>
          ) : (
            <Section title="Invoice Details">
              <Row label="Invoice No" value={bill.invoiceNo} onChange={(v) => update('invoiceNo', v)} />
              <Row label="Date" type="date" value={bill.date} onChange={(v) => update('date', v)} />
              <Row label="Due Date" type="date" value={bill.dueDate} onChange={(v) => update('dueDate', v)} />
              <Row label="Credit Days" value={bill.creditDays} onChange={(v) => update('creditDays', v)} />
              <Row label="Delivery Address" value={bill.deliveryAddress} onChange={(v) => update('deliveryAddress', v)} />
              <Row label="P.Order No. & Date" value={bill.orderNoDate} onChange={(v) => update('orderNoDate', v)} />
              <Row label="Despatch" value={bill.despatch} onChange={(v) => update('despatch', v)} />
              <Row label="Site" value={bill.site} onChange={(v) => update('site', v)} />
              <Row label="Remarks" value={bill.remarks} onChange={(v) => update('remarks', v)} />
              <Row label="Eway Bill No" value={bill.ewayBillNo} onChange={(v) => update('ewayBillNo', v)} />
              <Row label="Eway Bill Date" type="date" value={bill.ewayBillDate} onChange={(v) => update('ewayBillDate', v)} />
            </Section>
          )}

          <Section title={isTaxInvoice ? 'Buyer (Bill to)' : 'Buyer (TO:)'}>
            <Row label="Name" value={bill.buyer.name} onChange={(v) => update('buyer.name', v)} />
            <Row label="Organization" value={bill.buyer.organization} onChange={(v) => update('buyer.organization', v)} />
            <Row label="Location" value={bill.buyer.location} onChange={(v) => update('buyer.location', v)} />
            <Row label="Phone" value={bill.buyer.phone} onChange={(v) => update('buyer.phone', v)} />
            <Row label="State" value={bill.buyer.state} onChange={(v) => update('buyer.state', v)} />
            <Row label="State Code" value={bill.buyer.stateCode} onChange={(v) => update('buyer.stateCode', v)} />
            <Row label="GSTIN" value={bill.buyer.gstin} onChange={(v) => update('buyer.gstin', v)} />
          </Section>

          <Section title="Line Items">
            {bill.items.map((item, i) => (
              <div key={i} style={{ border: '1px solid #ddd', padding: '10px', marginBottom: '10px', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong>Item {i + 1}</strong>
                  <button type="button" onClick={() => removeItem(i)} disabled={bill.items.length === 1} style={btnSm}>Remove</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <Row label="Description" value={item.description} onChange={(v) => updateItem(i, 'description', v)} />
                  <Row label="HSN Code" value={item.hsnCode} onChange={(v) => updateItem(i, 'hsnCode', v)} />
                  <Row label="Quantity" type="number" step="any" value={item.quantity} onChange={(v) => updateItem(i, 'quantity', v)} />
                  <Row label="Units" value={item.units} onChange={(v) => updateItem(i, 'units', v)} />
                  <Row label="Price" type="number" step="any" value={item.price} onChange={(v) => updateItem(i, 'price', v)} />
                  <Row label="Disc. Amt" type="number" step="any" value={item.discAmt} onChange={(v) => updateItem(i, 'discAmt', v)} />
                  <Row label="CGST %" type="number" step="any" value={item.cgstRate} onChange={(v) => updateItem(i, 'cgstRate', v)} />
                  <Row label="SGST %" type="number" step="any" value={item.sgstRate} onChange={(v) => updateItem(i, 'sgstRate', v)} />
                </div>
              </div>
            ))}
            <button type="button" onClick={addItem} style={btnSecondary}>+ Add Item</button>
          </Section>

          {!isTaxInvoice && (
            <Section title="Payment & Legal">
              <Row label="Payment instructions" value={bill.paymentInstructions} onChange={(v) => update('paymentInstructions', v)} />
              <Row label="Jurisdiction" value={bill.jurisdiction} onChange={(v) => update('jurisdiction', v)} />
            </Section>
          )}

          <Section title="Bank">
            <Row label="Bank Name" value={bill.bank.name} onChange={(v) => update('bank.name', v)} />
            <Row label="Account No" value={bill.bank.accountNo} onChange={(v) => update('bank.accountNo', v)} />
            <Row label="IFSC" value={bill.bank.ifsc} onChange={(v) => update('bank.ifsc', v)} />
            <Row label="Branch" value={bill.bank.branch} onChange={(v) => update('bank.branch', v)} />
          </Section>
        </div>

        <div style={{ position: 'sticky', top: '1rem', alignSelf: 'start' }}>
          <div style={{ marginBottom: '8px', fontWeight: 600 }}>Preview</div>
          <div style={{ border: '1px solid #ccc', borderRadius: '8px', overflow: 'auto', maxHeight: '90vh' }}>
            {isTaxInvoice ? <TaxInvoicePaper bill={bill} /> : <BillPaper bill={bill} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem', color: '#1e3a5f' }}>{title}</h3>
      {children}
    </section>
  );
}

function Row({ label, value, onChange, type = 'text' }) {
  const isNum = type === 'number';
  const displayValue = isNum && (value === undefined || value === null) ? '' : (value ?? '');
  return (
    <div style={{ marginBottom: '6px' }}>
      <label style={{ display: 'block', fontSize: '12px', color: '#555', marginBottom: '2px' }}>{label}</label>
      <input
        type={type}
        step={isNum ? 'any' : undefined}
        value={displayValue}
        onChange={(e) => onChange(isNum ? (e.target.value === '' ? 0 : Number(e.target.value)) : e.target.value)}
        style={{ width: '100%', padding: '6px 8px', border: '1px solid #ccc', borderRadius: '4px' }}
      />
    </div>
  );
}

const btnPrimary = { background: '#1e3a5f', color: '#fff', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', fontWeight: 600 };
const btnSecondary = { background: '#eee', color: '#333', border: '1px solid #ccc', padding: '0.5rem 1rem', borderRadius: '6px' };
const btnSm = { background: 'transparent', color: '#c00', border: 'none', padding: '2px 8px', fontSize: '12px' };
