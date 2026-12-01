/** Money arrives in minor units (santim). 15000 ETB → "150 ETB" / "150 ብር". */
export function formatMoney(
  amountMinor: number,
  currency: string,
  locale: string,
): string {
  const whole = amountMinor % 100 === 0;
  try {
    return new Intl.NumberFormat(locale === 'am' ? 'am-ET' : 'en-ET', {
      style: 'currency',
      currency,
      currencyDisplay: locale === 'am' ? 'symbol' : 'code',
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    }).format(amountMinor / 100);
  } catch {
    return `${(amountMinor / 100).toFixed(whole ? 0 : 2)} ${currency}`;
  }
}

/** Major units typed in a form ("150.50") → minor units (15050). */
export function toMinor(value: string): number | null {
  const n = Number(value.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

/** ISO string → value for <input type="datetime-local"> in local time. */
export function toDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** <input type="datetime-local"> value → ISO string (UTC). */
export function fromDateTimeInput(value: string): string | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Initials for avatar fallbacks (works for Ge'ez names too). */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts.length > 1
      ? `${parts[0]![0]}${parts[1]![0]}`
      : (parts[0]?.slice(0, 2) ?? '?')
  ).toUpperCase();
}
