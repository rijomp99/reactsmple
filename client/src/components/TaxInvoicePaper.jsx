import React from 'react';
import { numberToWords } from '../utils/numberToWords';
import { formatDateShort } from '../lib/billDefaults';
import { computeTotals } from '../lib/billCalculations';

function fmtNum(v, decimals = 2) {
  const n = Number(v);
  if (isNaN(n)) return '0.00';
  return n.toFixed(decimals);
}

function fmtQty(qty, units) {
  return `${Number(qty) || 0} ${units || 'QTY'}`;
}

const cell = { border: '1px solid #000', padding: 6, verticalAlign: 'top' };
const itemCell = { ...cell, minHeight: 48, padding: '16px 6px', lineHeight: 1.6 };
const center = { ...cell, textAlign: 'center' };
const right = { ...cell, textAlign: 'right' };
const bold = { fontWeight: 'bold' };

export default function TaxInvoicePaper({ bill }) {
  const { seller = {}, buyer = {}, bank = {}, items = [], ...meta } = bill;
  const {
    invoiceNo,
    date,
    deliveryNote = '',
    paymentTerms = '',
    referenceNo = '',
    otherRef = '',
    buyerOrderNo = '',
    buyerOrderDate = '',
    dispatchDocNo = '',
    deliveryNoteDate = '',
    dispatchedThrough = '',
    destination = '',
    lrRrNo = '',
    vehicleNo = '',
    termsOfDelivery = '',
    consigneeName = 'Cash',
    consigneeState = 'Kerala',
    consigneeStateCode = '32',
  } = meta;

  const { items: computedItems, quantity, netValue, cgstAmt, sgstAmt, total } = computeTotals(items);
  const totalTax = (Number(cgstAmt) || 0) + (Number(sgstAmt) || 0);
  const amountWords = numberToWords(total);
  const taxWords = numberToWords(Math.round(totalTax));
  const primaryUnits = computedItems[0]?.units || 'QTY';
  const cgstRate = computedItems[0]?.cgstRate ?? 0;
  const sgstRate = computedItems[0]?.sgstRate ?? 0;
  const hsnCode = computedItems[0]?.hsnCode || '';

  const invRows = [
    [
      { label: 'Invoice No.', value: invoiceNo, bold: true },
      { label: 'Dated', value: formatDateShort(date), bold: true },
    ],
    [
      { label: 'Delivery Note', value: deliveryNote, bold: false },
      { label: 'Mode/Terms of Payment', value: paymentTerms, bold: false },
    ],
    [
      { label: 'Reference No. & Date.', value: referenceNo, bold: false },
      { label: 'Other References', value: otherRef, bold: false },
    ],
    [
      { label: "Buyer's Order No.", value: buyerOrderNo, bold: false },
      { label: 'Dated', value: formatDateShort(buyerOrderDate), bold: false },
    ],
    [
      { label: 'Dispatch Doc No.', value: dispatchDocNo, bold: false },
      { label: 'Delivery Note Date', value: formatDateShort(deliveryNoteDate), bold: false },
    ],
    [
      { label: 'Dispatched through', value: dispatchedThrough, bold: false },
      { label: 'Destination', value: destination, bold: true },
    ],
    [
      { label: 'Bill of Lading/LR-RR No.', value: lrRrNo, bold: false },
      { label: 'Motor Vehicle No.', value: vehicleNo, bold: true },
    ],
  ];

  return (
    <div className="bill-paper" style={s.container}>
      {/* Header */}
      <table style={s.table}>
        <tbody>
          <tr>
            <td style={{ ...bold, textAlign: 'center', fontSize: 18, padding: 8, border: 'none' }} colSpan={2}>
              Tax Invoice
            </td>
          </tr>
          <tr>
            <td style={{ ...cell, width: '45%', verticalAlign: 'top' }}>
              <span style={bold}>{seller.name}</span><br />
              {seller.address}<br />
              GSTIN/UIN: {seller.gstin || ''}<br />
              State Name : {seller.state || ''}, Code : {seller.stateCode || ''}<br />
              E-Mail : {seller.email || ''}
            </td>
            <td style={{ ...cell, width: '55%', padding: 0, verticalAlign: 'top', borderRight: '1px solid #000', borderTop: '1px solid #000' }} rowSpan={2}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }} frame="void">
                <tbody>
                  {invRows.map((pair, i) => (
                    <tr key={i}>
                      <td style={{ ...cell, width: '50%', borderTop: i === 0 ? 'none' : undefined }}>
                        {pair[0].label}{pair[0].label ? ' :' : ''}
                        <br />
                        <span style={bold}>{(pair[0].value || '').toString().trim() || '\u00A0'}</span>
                      </td>
                      <td style={{ ...cell, width: '50%', borderTop: i === 0 ? 'none' : undefined }}>
                        {pair[1].label}{pair[1].label ? ' :' : ''}
                        <br />
                        <span style={bold}>{(pair[1].value || '').toString().trim() || '\u00A0'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td style={{ ...cell, width: '45%', verticalAlign: 'top' }}>
              Consignee (Ship to)<br />
              <span style={bold}>{consigneeName}</span><br />
              <span style={bold}>State Name : {consigneeState}, Code : {consigneeStateCode}</span>
            </td>
          </tr>
          <tr>
            <td style={{ ...cell, width: '50%', verticalAlign: 'top' }}>
              Buyer (Bill to)<br />
              <span style={bold}>{buyer.name}</span><br />
              <span style={bold}>{buyer.organization}{buyer.location ? `, ${buyer.location}` : ''}</span><br />
              <span style={bold}>State Name : {buyer.state || ''}, Code : {buyer.stateCode || ''}</span>
            </td>
            <td style={{ ...cell, width: '50%', verticalAlign: 'top' }}>
              Terms of Delivery : {termsOfDelivery || '\u00A0'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Items Table - column widths: 5%, 32%, 10%, 15%, 10%, 5%, 20% */}
      <table style={s.table}>
        <thead>
          <tr>
            <th style={{ ...cell, ...center, ...bold, width: '5%', padding: '10px 6px' }}>Sl No</th>
            <th style={{ ...cell, ...center, ...bold, width: '32%', padding: '10px 6px' }}>Description of Goods</th>
            <th style={{ ...cell, ...center, ...bold, width: '10%', padding: '10px 6px' }}>HSN/SAC</th>
            <th style={{ ...cell, ...center, ...bold, width: '15%', padding: '10px 6px' }}>Quantity</th>
            <th style={{ ...cell, ...center, ...bold, width: '10%', padding: '10px 6px' }}>Rate</th>
            <th style={{ ...cell, ...center, ...bold, width: '5%', padding: '10px 6px' }}>Per</th>
            <th style={{ ...cell, ...center, ...bold, width: '20%', padding: '10px 6px' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {computedItems.map((row, idx) => {
            const isLast = idx === computedItems.length - 1;
            const noBottom = { borderBottom: 'none' };
            const rowCell = { ...itemCell, minHeight: isLast ? 72 : 52, ...(isLast ? noBottom : {}) };
            return (
              <tr key={row.si}>
                <td style={{ ...center, ...rowCell, width: '5%' }}>{row.si}</td>
                <td style={{ ...itemCell, width: '32%', minHeight: isLast ? 72 : 52, ...(isLast ? noBottom : {}) }}>
                  <span style={bold}>{row.description}</span>
                  {isLast && (
                    <>
                      <br />
                      <span style={{ ...bold, fontStyle: 'italic', display: 'block', textAlign: 'right' }}>Output Cgst</span>
                      <span style={{ ...bold, fontStyle: 'italic', display: 'block', textAlign: 'right' }}>Output Sgst</span>
                      <div style={{ height: 24 }} />
                    </>
                  )}
                </td>
                <td style={{ ...center, ...rowCell, width: '10%' }}>{row.hsnCode}</td>
                <td style={{ ...right, ...rowCell, width: '15%' }}><span style={bold}>{fmtQty(row.quantity, row.units)}</span></td>
                <td style={{ ...right, ...rowCell, width: '10%' }}>{fmtNum(row.price)}</td>
                <td style={{ ...center, ...rowCell, width: '5%' }}>{row.units || 'QTY'}</td>
                <td style={{ ...right, ...rowCell, width: '20%', ...(isLast ? noBottom : {}) }}>
                  <span style={bold}>{Number(row.netValue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  {isLast && (
                    <>
                      <br /><span style={bold}>{fmtNum(cgstAmt)}</span>
                      <br /><span style={bold}>{fmtNum(sgstAmt)}</span>
                      <div style={{ height: 24 }} />
                    </>
                  )}
                </td>
              </tr>
            );
          })}
          {[...Array(2)].map((_, i) => (
            <tr key={`empty-${i}`}>
              <td style={{ ...cell, width: '5%', borderTop: 'none', borderBottom: 'none' }}></td>
              <td style={{ ...cell, width: '32%', borderTop: 'none', borderBottom: 'none' }}></td>
              <td style={{ ...cell, width: '10%', borderTop: 'none', borderBottom: 'none' }}></td>
              <td style={{ ...cell, width: '15%', borderTop: 'none', borderBottom: 'none' }}></td>
              <td style={{ ...cell, width: '10%', borderTop: 'none', borderBottom: 'none' }}></td>
              <td style={{ ...cell, width: '5%', borderTop: 'none', borderBottom: 'none' }}></td>
              <td style={{ ...cell, width: '20%', borderTop: 'none', borderBottom: 'none' }}></td>
            </tr>
          ))}
          <tr style={bold}>
            <td style={{ ...cell, padding: 6, minHeight: 60, textAlign: 'right' }} colSpan={3}>Total</td>
            <td style={{ ...right, ...cell, padding: 6, width: '15%' }}><span style={bold}>{fmtQty(quantity, primaryUnits)}</span></td>
            <td style={{ ...cell, padding: 6, width: '10%' }}></td>
            <td style={{ ...cell, padding: 6, width: '5%' }}></td>
            <td style={{ ...right, ...cell, padding: 6, width: '20%', fontSize: 15, fontWeight: 'bold' }}>
              ₹ {total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </td>
          </tr>
          <tr>
            <td style={{ ...cell, padding: '10px' }} colSpan={7}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span>Amount Chargeable (in words) :</span>
                <span style={s.eoe}>E. & O.E</span>
              </div>
              <div style={bold}>{amountWords.replace(/^Rupees /i, 'INR ')}</div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Tax Summary */}
      <table style={s.table}>
        <thead>
          <tr>
            <th style={{ ...cell, ...center, ...bold, width: '35%' }} rowSpan={2}>HSN/SAC</th>
            <th style={{ ...cell, ...center, ...bold }} rowSpan={2}>Taxable Value</th>
            <th style={{ ...cell, ...center, ...bold }} colSpan={2}>Central Tax</th>
            <th style={{ ...cell, ...center, ...bold }} colSpan={2}>State Tax</th>
            <th style={{ ...cell, ...center, ...bold }} rowSpan={2}>Total Tax Amount</th>
          </tr>
          <tr>
            <th style={{ ...cell, ...center, ...bold }}>Rate</th>
            <th style={{ ...cell, ...center, ...bold }}>Amount</th>
            <th style={{ ...cell, ...center, ...bold }}>Rate</th>
            <th style={{ ...cell, ...center, ...bold }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ ...center, width: '35%' }}>{hsnCode}</td>
            <td style={right}>{netValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            <td style={right}>{fmtNum(cgstRate)}%</td>
            <td style={right}>{fmtNum(cgstAmt)}</td>
            <td style={right}>{fmtNum(sgstRate)}%</td>
            <td style={right}>{fmtNum(sgstAmt)}</td>
            <td style={right}>{fmtNum(totalTax)}</td>
          </tr>
          <tr style={bold}>
            <td style={{ ...cell, width: '35%' }}>Total</td>
            <td style={right}>{netValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            <td style={cell}></td>
            <td style={right}>{fmtNum(cgstAmt)}</td>
            <td style={cell}></td>
            <td style={right}>{fmtNum(sgstAmt)}</td>
            <td style={right}>{fmtNum(totalTax)}</td>
          </tr>
        </tbody>
      </table>

      {/* Tax amount in words */}
      <table style={s.table}>
        <tbody>
          <tr>
            <td style={{ ...cell, padding: '10px', borderBottom: 'none' }}>
              Tax Amount (in words) : <span style={bold}>{taxWords.replace(/^Rupees /i, 'INR ')}</span>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Footer - Declaration & Bank Details */}
      <table style={s.table}>
        <tbody>
          <tr>
            <td style={{ ...cell, width: '50%', verticalAlign: 'top', borderTop: 'none', borderRight: 'none' }}>
              <span style={bold}>Declaration</span><br />
              We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.
            </td>
            <td style={{ ...cell, width: '50%', borderTop: 'none', borderLeft: 'none' }}>
              <span style={bold}>Company's Bank Details</span><br />
              Bank Name : <span style={bold}>{bank.name}</span><br />
              A/c No. : <span style={bold}>{bank.accountNo}</span><br />
              Branch & IFSC Code : <span style={bold}>{bank.branch} & {bank.ifsc}</span>
            </td>
          </tr>
          <tr>
            <td colSpan={2} style={{ ...cell, paddingTop: 16, textAlign: 'right' }}>
              for {seller.name}<br />
              <div style={{ width: 180, height: 24, margin: '4px 0 4px auto' }} />
              Authorised Signatory
            </td>
          </tr>
        </tbody>
      </table>

      {/* Computer Generated */}
      <div style={s.genNote}>
        This is a Computer Generated Invoice
      </div>
    </div>
  );
}

const s = {
  container: {
    width: '210mm',
    minHeight: '297mm',
    height: '297mm',
    overflowY: 'auto',
    maxWidth: '100%',
    margin: '0 auto',
    padding: '10mm',
    fontFamily: 'Arial, sans-serif',
    fontSize: 13,
    background: '#fff',
    boxSizing: 'border-box',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  eoe: { fontSize: 11, fontWeight: 'normal', fontStyle: 'italic' },
  amountBlock: { margin: '10px 0', padding: '0 6px', fontSize: 13 },
  genNote: { textAlign: 'center', margin: '12px 0', fontSize: 12 },
};
