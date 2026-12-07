export const fields = [
  { key: 'hours', label: 'Hours worked', unit: 'h', placeholder: '40' },
  { key: 'rate', label: 'Hourly rate', unit: '$/h', placeholder: '25.00' },
  { key: 'taxRate', label: 'Tax rate', unit: '%', placeholder: '15' },
];

export function calculatePayroll(inputs) {
  const values = {};
  for (const { key, label } of fields) {
    const input = inputs[key].trim();
    const value = Number(input.replace(',', '.'));
    if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(input) || !Number.isFinite(value)) {
      return { error: `Enter a valid non-negative number for ${label.toLowerCase()}.`, field: key };
    }
    values[key] = value;
  }

  const { hours, rate, taxRate } = values;
  if (taxRate > 100) {
    return { error: 'Enter a tax rate from 0 to 100%.', field: 'taxRate' };
  }

  const pay = Math.min(hours, 40) * rate;
  const overtime = Math.max(hours - 40, 0) * rate * 1.5;
  const total = pay + overtime;
  const tax = pay * (taxRate / 100);
  if (!Number.isFinite(total)) {
    return { error: 'These values are too large to calculate.' };
  }
  return { pay, overtime, total, tax };
}
