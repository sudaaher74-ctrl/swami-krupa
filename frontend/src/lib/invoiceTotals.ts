export function computeInvoiceTotals(particulars: any[], advance: number) {
  const billTotal = (particulars || []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  return { billTotal, balance: billTotal - (advance || 0) };
}
