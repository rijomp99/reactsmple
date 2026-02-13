const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

function twoDigits(n) {
  if (n < 10) return ones[n];
  if (n < 20) return teens[n - 10];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return tens[t] + (o ? ' ' + ones[o] : '');
}

function threeDigits(n) {
  if (n === 0) return '';
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const part = h ? ones[h] + ' Hundred' : '';
  return part + (rest ? ' ' + twoDigits(rest) : '');
}

export function numberToWords(num) {
  const n = Math.floor(Number(num));
  if (n === 0) return 'Rupees Zero Only';
  if (n > 999999999) return 'Rupees ' + num + ' Only';

  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;

  let out = '';
  if (crore) out += threeDigits(crore) + ' Crore ';
  if (lakh) out += threeDigits(lakh) + ' Lakh ';
  if (thousand) out += threeDigits(thousand) + ' Thousand ';
  if (rest) out += threeDigits(rest);

  return 'Rupees ' + out.trim() + ' Only';
}
