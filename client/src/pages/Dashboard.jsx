import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bills } from '../api';

export default function Dashboard({ user, onLogout }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bills.list().then(setList).catch(() => setList([])).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <header className="no-print" style={styles.header}>
        <h1 style={styles.logo}>Bill Creator</h1>
        <div style={styles.actions}>
          <Link to="/bill/new" style={styles.newBtn}>+ New Bill</Link>
          <span style={styles.user}>{user}</span>
          <button type="button" onClick={onLogout} style={styles.logout}>Logout</button>
        </div>
      </header>
      <main style={styles.main}>
        <h2>Bills</h2>
        {loading ? (
          <p>Loading...</p>
        ) : list.length === 0 ? (
          <p style={styles.empty}>No bills yet. <Link to="/bill/new">Create your first bill</Link>.</p>
        ) : (
          <ul style={styles.list}>
            {list.map((b) => (
              <li key={b.id} style={styles.item}>
                <Link to={'/bill/' + b.id} style={styles.link}>
                  {b.invoiceNo || 'Bill'} – {b.date || 'No date'} – ₹{b.finalAmount != null ? Number(b.finalAmount).toLocaleString('en-IN') : '—'}
                </Link>
                <Link to={'/bill/' + b.id + '/edit'} style={styles.editLink}>Edit</Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    background: '#1e3a5f',
    color: '#fff',
  },
  logo: { margin: 0, fontSize: '1.35rem' },
  actions: { display: 'flex', alignItems: 'center', gap: '1rem' },
  newBtn: { background: '#fff', color: '#1e3a5f', padding: '0.5rem 1rem', borderRadius: '8px', textDecoration: 'none', fontWeight: 600 },
  user: { opacity: 0.9, fontSize: '0.9rem' },
  logout: { background: 'transparent', border: '1px solid rgba(255,255,255,0.6)', color: '#fff', padding: '0.5rem 1rem', borderRadius: '8px' },
  main: { padding: '2rem', maxWidth: '800px', margin: '0 auto' },
  empty: { color: '#666' },
  list: { listStyle: 'none', padding: 0, margin: 0 },
  item: { marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' },
  link: { color: '#1e3a5f', textDecoration: 'none', fontWeight: 500, flex: 1 },
  editLink: { color: '#666', fontSize: '0.85rem', textDecoration: 'none' },
};
