const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export const MICRO_SAAS_PRICE = Number(
  process.env.NEXT_PUBLIC_BILLING_MICRO_SAAS_PRICE ??
  process.env.BILLING_MICRO_SAAS_PRICE ??
  19.0
);

export const MICRO_SAAS_PRICE_LABEL =
  process.env.NEXT_PUBLIC_MICRO_SAAS_PRICE_LABEL ??
  formatCurrency(MICRO_SAAS_PRICE);

