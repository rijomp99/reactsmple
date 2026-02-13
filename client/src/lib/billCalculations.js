export function computeItem(item, index) {
  const qty = Number(item.quantity) || 0;
  const price = Number(item.price) || 0;
  const disc = Number(item.discAmt) || 0;
  const net = Math.round((qty * price - disc) * 100) / 100;
  const cgstRate = Number(item.cgstRate) || 0;
  const sgstRate = Number(item.sgstRate) || 0;
  const cgstAmt = Math.round((net * cgstRate / 100) * 100) / 100;
  const sgstAmt = Math.round((net * sgstRate / 100) * 100) / 100;
  const total = Math.round((net + cgstAmt + sgstAmt) * 100) / 100;
  return {
    ...item,
    si: index + 1,
    quantity: qty,
    price,
    discAmt: disc,
    netValue: net,
    cgstRate,
    cgstAmt,
    sgstRate,
    sgstAmt,
    total,
  };
}

export function computeTotals(items) {
  const computed = items.map((it, i) => computeItem(it, i));
  const quantity = computed.reduce((s, i) => s + i.quantity, 0);
  const discAmt = computed.reduce((s, i) => s + i.discAmt, 0);
  const netValue = Math.round(computed.reduce((s, i) => s + i.netValue, 0) * 100) / 100;
  const cgstAmt = Math.round(computed.reduce((s, i) => s + i.cgstAmt, 0) * 100) / 100;
  const sgstAmt = Math.round(computed.reduce((s, i) => s + i.sgstAmt, 0) * 100) / 100;
  const total = Math.round(computed.reduce((s, i) => s + i.total, 0) * 100) / 100;
  return {
    items: computed,
    quantity,
    discAmt,
    netValue,
    cgstAmt,
    sgstAmt,
    total,
  };
}

export function roundOffAndFinal(grandTotal) {
  const rounded = Math.round(grandTotal);
  const roundOff = Math.round((rounded - grandTotal) * 100) / 100;
  return { roundOff, finalAmount: rounded };
}

export function salesTaxBreakdown(netValue, cgstAmt, sgstAmt) {
  const totalTax = (Number(cgstAmt) || 0) + (Number(sgstAmt) || 0);
  const rate = netValue ? Math.round((totalTax / netValue) * 100) : 0;
  return `Sales ${rate}% ${Number(netValue).toFixed(2)} / ${totalTax.toFixed(2)}`;
}
