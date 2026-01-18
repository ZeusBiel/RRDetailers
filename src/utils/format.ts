export const formatCurrency = (value: number) => {
  if (Number.isNaN(value)) return 'R$ 0,00';
  try {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    }).format(value);
  } catch {
    return `R$ ${value.toFixed(2)}`;
  }
};

export const formatDateLabel = (date?: string) => {
  if (!date) return '';
  // Accepts dd/mm/yyyy or ISO yyyy-mm-dd, returns dd/mm/yyyy
  if (date.includes('/')) return date;
  if (date.includes('-')) {
    const [y, m, d] = date.split('T')[0].split('-');
    if (y && m && d) return `${d}/${m}/${y}`;
  }
  return date;
};
