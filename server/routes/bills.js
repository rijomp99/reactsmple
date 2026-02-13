import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getSeedBills } from '../data/seedBills.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
const billsFile = path.join(dataDir, 'bills.json');

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(billsFile)) fs.writeFileSync(billsFile, '[]', 'utf8');
}

function readBills() {
  ensureDataDir();
  let bills = JSON.parse(fs.readFileSync(billsFile, 'utf8'));
  if (!Array.isArray(bills)) bills = [];
  const seedBills = getSeedBills();
  const existingIds = new Set((bills || []).map((b) => b.id));
  let changed = false;
  for (const seed of seedBills) {
    if (!existingIds.has(seed.id)) {
      bills.push(seed);
      existingIds.add(seed.id);
      changed = true;
    }
  }
  if (changed) writeBills(bills);
  return bills.length ? bills : seedBills;
}

function writeBills(bills) {
  ensureDataDir();
  fs.writeFileSync(billsFile, JSON.stringify(bills, null, 2), 'utf8');
}

export const billsRouter = Router();

billsRouter.get('/', (req, res) => {
  try {
    const bills = readBills();
    return res.json(bills);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

billsRouter.get('/:id', (req, res) => {
  const bills = readBills();
  const bill = bills.find((b) => b.id === req.params.id);
  if (!bill) return res.status(404).json({ error: 'Bill not found' });
  return res.json(bill);
});

billsRouter.post('/', (req, res) => {
  const bills = readBills();
  const newBill = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date().toISOString(),
  };
  bills.push(newBill);
  writeBills(bills);
  return res.status(201).json(newBill);
});

billsRouter.put('/:id', (req, res) => {
  const bills = readBills();
  const idx = bills.findIndex((b) => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Bill not found' });
  bills[idx] = { ...bills[idx], ...req.body, updatedAt: new Date().toISOString() };
  writeBills(bills);
  return res.json(bills[idx]);
});

billsRouter.delete('/:id', (req, res) => {
  const bills = readBills().filter((b) => b.id !== req.params.id);
  writeBills(bills);
  return res.json({ success: true });
});
