import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bills } from '../api';
import BillPaper from '../components/BillPaper';
import TaxInvoicePaper from '../components/TaxInvoicePaper';

export default function ViewBill() {
  const { id } = useParams();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bills.get(id).then(setBill).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => window.print();

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  if (error) return <div style={{ padding: '2rem' }}>Error: {error}. <Link to="/">Back to list</Link></div>;
  if (!bill) return null;

  return (
    <>
      <div className="no-print" style={styles.toolbar}>
        <Link to="/" style={styles.link}>← Back to list</Link>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to={'/bill/' + id + '/edit'} style={styles.editBtn}>Edit</Link>
          <button type="button" onClick={handlePrint} style={styles.printBtn}>Print / Save as PDF</button>
        </div>
      </div>
      <div style={styles.container}>
        {bill.billFormat === 'tax-invoice' ? (
          <TaxInvoicePaper bill={bill} />
        ) : (
          <BillPaper bill={bill} />
        )}
      </div>
    </>
  );
}

const styles = {
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    background: '#1e3a5f',
    color: '#fff',
  },
  link: { color: '#fff', textDecoration: 'none' },
  editBtn: { color: '#fff', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.7)', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 600 },
  printBtn: { background: '#fff', color: '#1e3a5f', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' },
  container: { padding: '1rem', background: '#f0f2f5' },
};
