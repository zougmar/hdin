const CURRENCIES = ['EUR', 'USD', 'MAD'];
const FALLBACK_RATES = { EUR: 1, USD: 1.08, MAD: 10.8 };

function convertAmount(amount, from = 'EUR', to = 'EUR', prices) {
  const value = Number(amount || 0);
  if (!value || from === to) return value;
  const source = Number(prices?.[from] || 0);
  const target = Number(prices?.[to] || 0);
  if (source > 0 && target > 0) return value * (target / source);
  const fromRate = FALLBACK_RATES[from] || 1;
  const toRate = FALLBACK_RATES[to] || 1;
  return value * (toRate / fromRate);
}

function emptyCurrencyTotals() {
  return { EUR: 0, USD: 0, MAD: 0 };
}

module.exports = {
  CURRENCIES,
  convertAmount,
  emptyCurrencyTotals,
};
