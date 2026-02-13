import React from 'react';
import { numberToWords } from '../utils/numberToWords';
import { formatDate } from '../lib/billDefaults';
import { computeTotals, roundOffAndFinal, salesTaxBreakdown } from '../lib/billCalculations';

function fmtNum(v, decimals = 2) {
  const n = Number(v);
  if (isNaN(n)) return '0.00';
  return n.toFixed(decimals);
}
function fmtQty(v) {
  const n = Number(v);
  if (isNaN(n)) return '0.00';
  return n.toFixed(2);
}
function fmtQtyTotal(v) {
  const n = Number(v);
  if (isNaN(n)) return '0.000';
  return n.toFixed(3);
}
function fmtPrice(v) {
  const n = Number(v);
  if (isNaN(n)) return '0.00';
  return n.toFixed(3);
}

export default function BillPaper({ bill }) {
  const { seller = {}, buyer = {}, bank = {}, items = [], ...meta } = bill;
  const {
    invoiceNo, date, invoiceType, copyLabel, deliveryAddress, orderNoDate,
    creditDays, despatch, dueDate, site, remarks, ewayBillNo, ewayBillDate,
    paymentInstructions, jurisdiction,
  } = meta;

  const { items: computedItems, quantity, discAmt, netValue, cgstAmt, sgstAmt, total } = computeTotals(items);
  const { roundOff, finalAmount } = roundOffAndFinal(total);
  const amountWords = numberToWords(finalAmount);
  const salesBreakdown = salesTaxBreakdown(netValue, cgstAmt, sgstAmt);

  return (
    <div className="bill-paper" style={styles.paper}>
      <div style={styles.mainContent}>
      {/* Header: GSTIN left | Seller center | State right */}
      <div style={styles.header}>
        <div style={styles.headerTopRow}>
          <div style={styles.gstinBlock}>
            <strong>GSTIN:</strong> {seller.gstin || ''}
          </div>
          <div style={styles.stateBlock}>
            <strong>State: {seller.state}</strong><br />
            <strong>State Code: {seller.stateCode}</strong>
          </div>
        </div>
        <div style={styles.sellerCenter}>
          <div style={styles.sellerName}>{seller.name}</div>
          <div style={styles.sellerAddr}>{seller.address}</div>
          <div style={styles.sellerContact}>{seller.email}</div>
          <div style={styles.sellerContact}>{seller.state} Phone: {seller.phone1}, {seller.phone2}</div>
        </div>
      </div>

      {/* Original for Buyer - top right, outside the box */}
      <div style={styles.copyLabelRight}>Original for Buyer</div>

      {/* Box 1: Bill details (Invoice No./Date, meta + TO) */}
      <div style={styles.detailsBox}>
        <div style={styles.invoiceDateRowWrap}>
          <div style={styles.invoiceDateRow}>
            <div style={styles.invoiceNoBlock}>
              <span style={styles.invoiceDateLabel}>Invoice No.</span> <strong>{invoiceNo}</strong>
            </div>
            <div style={styles.invoiceTypeBox}>{invoiceType}</div>
            <div style={styles.dateBlock}>
              <span style={styles.invoiceDateLabel}>Date</span> : {formatDate(date)}
            </div>
          </div>
          <div style={styles.dottedLineFull} />
        </div>
        <div style={styles.toAndDeliveryRow}>
          <div style={styles.toBlock}>
            <strong>TO :</strong> {buyer.name}<br />
            {buyer.organization} {buyer.location}<br />
            Phone: {buyer.phone}<br />
            <strong>State:</strong> {buyer.state}<br />
            <strong>State Code:</strong> {buyer.stateCode}<br />
            <strong>GSTIN:</strong> {buyer.gstin || ''}
          </div>
          <div style={styles.deliveryAddressRight}>
            <div style={styles.deliveryAddressLabel}>Delivery Address</div>
            <div style={styles.deliveryAddressValue}>{deliveryAddress}</div>
          </div>
        </div>
        <div style={styles.metaDottedLine} />
        <table style={styles.metaTable}>
          <tbody>
            <tr>
              <td style={styles.metaTableLabelFixed}>P.Order No. & Date</td><td style={styles.metaTableColon}>:</td><td style={styles.metaTableValue180}>{orderNoDate || '\u00A0'}</td>
              <td style={styles.metaTableLabel80}>Credit Days</td><td style={styles.metaTableColon}>:</td><td style={styles.metaTableValue}>{creditDays ?? '\u00A0'}</td>
              <td style={styles.metaTableLabel}>Due Date</td><td style={styles.metaTableColon}>:</td><td style={styles.metaTableValue}>{formatDate(dueDate) || '\u00A0'}</td>
            </tr>
            <tr>
              <td style={styles.metaTableLabelFixed}>Site</td><td style={styles.metaTableColon}>:</td><td style={styles.metaTableValue}>{site || '\u00A0'}</td>
              <td style={styles.metaTableLabel80}>Despatch</td><td style={styles.metaTableColon}>:</td><td style={styles.metaTableValue}>{despatch || '\u00A0'}</td>
              <td style={styles.metaTableLabel}>{'\u00A0'}</td><td style={styles.metaTableColon}></td><td style={styles.metaTableValue}>{'\u00A0'}</td>
            </tr>
          </tbody>
        </table>
        <div style={styles.metaDottedLine} />
        <div style={styles.metaRemarks}>Remarks : {remarks}</div>
        <div style={styles.metaTwoCol}>
          <div style={styles.metaLeft}>Eway Bill No. : {ewayBillNo}</div>
          <div style={styles.metaRight}>Eway Bill Date : {formatDate(ewayBillDate)}</div>
        </div>
      </div>

      {/* Box 2: Item list and amount (table + totals + amount in words + bill amount) */}
      <div style={styles.itemsAmountBox}>
      <div style={styles.itemsTableWrap}>
      <table style={styles.itemsTable}>
        <thead>
          <tr>
            <th style={{...styles.thSi, ...styles.tblNoTop, ...styles.tblNoBottom, ...styles.tblNoLeft}}>SI</th>
            <th style={{...styles.thDesc, ...styles.tblNoTop, ...styles.tblNoBottom}}>Description of Goods</th>
            <th style={{...styles.thHsn, ...styles.tblNoTop, ...styles.tblNoBottom}}>Hsn Code</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom}}>Quantity</th>
            <th style={{...styles.thUnit, ...styles.tblNoTop, ...styles.tblNoBottom}}>Units</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom}}>Price</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom}}>Disc. Amt</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom}}>Net Value</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom}}>CGST Rate</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom}}>CGST Amt</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom}}>SGST Rate</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom}}>SGST Amt</th>
            <th style={{...styles.thNum, ...styles.tblNoTop, ...styles.tblNoBottom, ...styles.tblNoRight}}>Total</th>
          </tr>
        </thead>
        <tbody>
          {computedItems.map((row) => (
            <tr key={row.si} style={styles.tbodyRow}>
              <td style={{...styles.tdC, ...styles.tblNoLeft, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{row.si}</td>
              <td style={{...styles.tdL, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{row.description}</td>
              <td style={{...styles.tdC, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{row.hsnCode}</td>
              <td style={{...styles.tdR, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtQty(row.quantity)}</td>
              <td style={{...styles.tdC, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{row.units}</td>
              <td style={{...styles.tdR, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtPrice(row.price)}</td>
              <td style={{...styles.tdR, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtNum(row.discAmt)}</td>
              <td style={{...styles.tdR, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtNum(row.netValue)}</td>
              <td style={{...styles.tdR, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtNum(row.cgstRate, 2)}</td>
              <td style={{...styles.tdR, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtNum(row.cgstAmt)}</td>
              <td style={{...styles.tdR, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtNum(row.sgstRate, 2)}</td>
              <td style={{...styles.tdR, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtNum(row.sgstAmt)}</td>
              <td style={{...styles.tdR, ...styles.tblNoRight, ...styles.tblNoBottom, ...styles.tdDataMinHeight}}>{fmtNum(row.total)}</td>
            </tr>
          ))}
          {Array.from({ length: 15 }, (_, i) => (
            <tr key={`blank-${i}`}>
              <td style={{...styles.tdC, ...styles.tblNoLeft, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdL, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdC, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdC, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
              <td style={{...styles.tdR, ...styles.tblNoRight, ...styles.tblNoTop, ...styles.tblNoBottom}}>{'\u00A0'}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style={styles.totalRow}>
            <td colSpan={3} style={{...styles.tdL, ...styles.tblNoLeft, ...styles.tblNoBottom}}><strong>TOTAL</strong></td>
            <td style={{...styles.tdR, ...styles.tblNoBottom}}>{fmtQtyTotal(quantity)}</td>
            <td style={{...styles.tdC, ...styles.tblNoBottom}}></td>
            <td style={{...styles.tdR, ...styles.tblNoBottom}}></td>
            <td style={{...styles.tdR, ...styles.tblNoBottom}}>{fmtNum(discAmt)}</td>
            <td style={{...styles.tdR, ...styles.tblNoBottom}}>{fmtNum(netValue)}</td>
            <td style={{...styles.tdR, ...styles.tblNoBottom}}></td>
            <td style={{...styles.tdR, ...styles.tblNoBottom}}>{fmtNum(cgstAmt)}</td>
            <td style={{...styles.tdR, ...styles.tblNoBottom}}></td>
            <td style={{...styles.tdR, ...styles.tblNoBottom}}>{fmtNum(sgstAmt)}</td>
            <td style={{...styles.tdR, ...styles.tblNoRight}}>{fmtNum(total)}</td>
          </tr>
        </tfoot>
      </table>
      </div>
        <div style={styles.amountWords}>{amountWords}</div>
        <div style={styles.salesBreakdown}>{salesBreakdown}</div>
        <div style={styles.roundRow}>
          <span>Round Off: {roundOff >= 0 ? '' : ''}{fmtNum(roundOff)}</span>
          <div style={styles.finalAmountBox}>Bill Amount: ₹{finalAmount.toLocaleString('en-IN')}</div>
        </div>
      </div>
      </div>

      <div style={styles.footerSection}>
      <div style={styles.payment}>{paymentInstructions}</div>
      <div style={styles.jurisdiction}>{jurisdiction}</div>

      <div style={styles.footer}>
        <div style={styles.bank}>
          <strong>Bank Details</strong><br />
          Bank Name: {bank.name}<br />
          Account No: {bank.accountNo}<br />
          IFSC CODE: {bank.ifsc}<br />
          Branch: {bank.branch}
        </div>
        <div style={styles.signatory}>
          For {seller.name}<br />
          <br />
          Authorised Signatory
        </div>
      </div>

      <div style={styles.pageNo}>Page 1 of 1</div>
      </div>
    </div>
  );
}

const styles = {
  paper: {
    width: '210mm',
    minHeight: '297mm',
    height: '297mm',
    overflowY: 'auto',
    margin: '0 auto',
    padding: '10mm 12mm',
    background: '#fff',
    boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
    fontSize: '11px',
    lineHeight: 1.4,
    fontFamily: 'Arial, sans-serif',
    display: 'flex',
    flexDirection: 'column',
  },
  mainContent: { flex: '1 1 auto' },
  footerSection: { marginTop: 'auto', paddingTop: '16px' },
  header: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '4px',
  },
  headerTopRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: '4px',
  },
  gstinBlock: { fontSize: '11px', fontWeight: 600, minWidth: '140px' },
  sellerCenter: { textAlign: 'center', padding: '0 12px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  sellerName: { fontSize: '18px', fontWeight: 700, letterSpacing: '0.5px', textAlign: 'center' },
  sellerAddr: { fontSize: '11px', marginTop: '2px', textAlign: 'center' },
  sellerContact: { fontSize: '10px', marginTop: '1px', textAlign: 'center' },
  stateBlock: { textAlign: 'right', fontSize: '11px', minWidth: '80px', lineHeight: 1.4 },
  detailsBox: {
    border: '1px solid #000',
    marginTop: 0,
    padding: '10px 12px',
    borderRadius: '4px',
  },
  itemsAmountBox: {
    border: '1px solid #000',
    marginTop: '10px',
    padding: '0 12px 10px 12px',
    flex: '1 1 auto',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    borderRadius: '4px',
  },
  itemsTableWrap: { flex: '1 1 auto', minHeight: '200px', display: 'flex', flexDirection: 'column' },
  invoiceDateRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '0',
    gap: '8px',
    flexWrap: 'wrap',
  },
  invoiceNoBlock: { fontSize: '11px', flex: '1 1 auto', minWidth: '120px', paddingLeft: '12px' },
  dateBlock: { fontSize: '11px', flex: '1 1 auto', textAlign: 'right', minWidth: '100px', paddingRight: '12px' },
  invoiceDateLabel: { fontWeight: 500 },
  invoiceTypeBox: {
    flex: '0 0 auto',
    background: '#e5e5e5',
    color: '#000',
    border: '1px solid #000',
    padding: '6px 14px',
    fontWeight: 700,
    fontSize: '12px',
  },
  invoiceDateRowWrap: { marginLeft: '-12px', marginRight: '-12px' },
  dottedLineFull: { width: '100%', borderBottom: '1px dotted #000', marginTop: '6px' },
  copyLabelRight: { textAlign: 'right', marginTop: '4px', marginBottom: 0, fontSize: '11px', fontWeight: 600, fontStyle: 'italic' },
  metaDottedLine: { borderBottom: '1px dotted #000', marginTop: '8px', marginBottom: '8px' },
  metaTable: { width: '100%', borderCollapse: 'collapse', fontSize: '10px', lineHeight: 1.6 },
  metaTableLabel: { padding: '2px 4px 2px 0', verticalAlign: 'top', whiteSpace: 'nowrap', minWidth: '100px', maxWidth: '180px' },
  metaTableLabelFixed: { padding: '2px 4px 2px 0', verticalAlign: 'top', whiteSpace: 'nowrap', width: '100px', minWidth: '100px', maxWidth: '100px' },
  metaTableLabel80: { padding: '2px 4px 2px 0', verticalAlign: 'top', whiteSpace: 'nowrap', width: '80px', minWidth: '80px', maxWidth: '80px' },
  metaTableColon: { padding: '2px 2px', verticalAlign: 'top', width: '1%', minWidth: '12px', maxWidth: '20px' },
  metaTableValue: { padding: '2px 0', verticalAlign: 'top', minWidth: '60px', maxWidth: '200px' },
  metaTableValue180: { padding: '2px 0', verticalAlign: 'top', width: '180px', minWidth: '180px', maxWidth: '180px' },
  metaTwoCol: { display: 'flex', alignItems: 'center', fontSize: '10px', lineHeight: 1.6, marginBottom: '4px' },
  metaLeft: { flex: '0 0 auto', minWidth: '120px' },
  metaRight: { flex: '0 0 auto', marginLeft: 'auto' },
  metaRemarks: { fontSize: '10px', marginTop: '6px', marginBottom: '4px' },
  toAndDeliveryRow: { display: 'flex', marginTop: '10px', gap: '16px', alignItems: 'flex-start' },
  toBlock: { fontSize: '10px', lineHeight: 1.6, flex: '0 0 auto' },
  deliveryAddressRight: { flex: '1 1 auto', textAlign: 'center', minWidth: 0 },
  deliveryAddressLabel: { fontWeight: 700, textDecoration: 'underline', marginBottom: '4px' },
  deliveryAddressValue: { fontSize: '10px' },
  itemsTable: {
    width: 'calc(100% + 24px)',
    marginLeft: '-12px',
    marginRight: '-12px',
    borderCollapse: 'collapse',
    border: '0px solid transparent',
    marginTop: '0',
    marginBottom: '8px',
    boxSizing: 'border-box',
    fontSize: '10px',
    tableLayout: 'fixed',
    height: '100%',
  },
  thSi: { width: '28px', border: '1px solid #000', padding: '5px 4px', textAlign: 'center', fontWeight: 700 },
  thDesc: { border: '1px solid #000', padding: '5px 4px', textAlign: 'left', fontWeight: 700 },
  thHsn: { width: '76px', border: '1px solid #000', padding: '5px 4px', textAlign: 'center', fontWeight: 700 },
  thNum: { width: '52px', border: '1px solid #000', padding: '5px 4px', textAlign: 'right', fontWeight: 700 },
  thUnit: { width: '40px', border: '1px solid #000', padding: '5px 4px', textAlign: 'center', fontWeight: 700 },
  tdC: { border: '1px solid #000', padding: '4px', textAlign: 'center', verticalAlign: 'middle' },
  tdL: { border: '1px solid #000', padding: '4px', textAlign: 'left', verticalAlign: 'middle' },
  tdR: { border: '1px solid #000', padding: '4px', textAlign: 'right', verticalAlign: 'middle' },
  tblNoTop: { borderTop: 'none' },
  tblNoBottom: { borderBottom: 'none' },
  tblNoLeft: { borderLeft: 'none' },
  tblNoRight: { borderRight: 'none' },
  tbodyRow: { height: '100%' },
  tdDataMinHeight: { height: '1px', minHeight: '60px', verticalAlign: 'middle' },
  totalRow: { fontWeight: 700, background: '#e8e8e8' },
  amountWords: { marginTop: '10px', fontWeight: 600, fontSize: '11px' },
  salesBreakdown: { marginTop: '4px', fontSize: '10px' },
  roundRow: {
    marginTop: '10px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',
  },
  finalAmountBox: {
    fontSize: '16px',
    fontWeight: 700,
    border: '2px solid #000',
    padding: '8px 16px',
    background: '#f5f5f5',
  },
  payment: { marginTop: '10px', fontSize: '11px' },
  jurisdiction: { marginTop: '4px', fontSize: '10px' },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '20px',
    paddingTop: '12px',
    borderTop: '1px solid #000',
    fontSize: '10px',
  },
  bank: {},
  signatory: { textAlign: 'right' },
  pageNo: { textAlign: 'right', marginTop: '12px', fontSize: '10px' },
};
