export const defaultSeller = {
  name: 'ANNA ENTERPRISES',
  address: 'ADIMALI, IDUKKI',
  email: 'annaenterprisesadimaly@gmail.com',
  phone1: '9745822242',
  phone2: '04864-222171',
  gstin: '32AAFFA6281J1ZI',
  state: 'Kerala',
  stateCode: '32',
};

export const defaultBuyer = {
  name: '',
  organization: '',
  location: '',
  phone: '',
  state: 'KERALA',
  stateCode: '32',
  gstin: '',
};

export const defaultBank = {
  name: 'STATE BANK OF INDIA',
  accountNo: '39746036305',
  ifsc: 'SBIN0008588',
  branch: 'ADIMALI',
};

export const defaultInvoiceMeta = {
  invoiceNo: '',
  date: new Date().toISOString().slice(0, 10),
  invoiceType: 'TAX INVOICE - CASH',
  copyLabel: 'Original for Buyer',
  deliveryAddress: '',
  orderNoDate: '',
  creditDays: '0',
  despatch: '',
  dueDate: new Date().toISOString().slice(0, 10),
  site: '',
  remarks: '',
  ewayBillNo: '',
  ewayBillDate: '',
  paymentInstructions: 'Payment to be made by crossed DD/Cheque',
  jurisdiction: 'Every legal matters relating to this transaction shall come under jurisdiction of ADIMALI Courts',
};

export const defaultItem = () => ({
  si: 1,
  description: '',
  hsnCode: '',
  quantity: 1,
  units: 'NOS',
  price: 0,
  discAmt: 0,
  netValue: 0,
  cgstRate: 9,
  cgstAmt: 0,
  sgstRate: 9,
  sgstAmt: 0,
  total: 0,
});

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function formatDateShort(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS_SHORT[d.getMonth()]}-${String(d.getFullYear()).slice(-2)}`;
}
