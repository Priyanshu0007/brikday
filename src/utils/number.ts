/**
 * Parses an amount typed by the user. Accepts thousands separators ("1,500", "1,00,000",
 * "1 500") and either decimal mark ("12.50", "12,50", "1.500,75"). Returns NaN when invalid.
 */
export const parseAmount = (input: string): number => {
  let text = input.replace(/\s/g, '');

  const groupedByComma = /^\d{1,3}(,\d{2,3})*,\d{3}(\.\d+)?$/;
  const groupedByDot = /^\d{1,3}(\.\d{3})+,\d+$/;

  if (groupedByComma.test(text)) text = text.replace(/,/g, '');
  else if (groupedByDot.test(text)) text = text.replace(/\./g, '').replace(',', '.');
  else text = text.replace(',', '.');

  return /^(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
};

/** Whole amounts stay short ("2,100"); anything with cents always shows two digits ("3,350.50"). */
export const formatAmount = (amount: number): string => {
  const cents = Math.round(amount * 100);
  const digits = cents % 100 === 0 ? 0 : 2;
  return (cents / 100).toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};
