export const DEFAULT_CURRENCY = "EUR";

export const CURRENCIES = [
  { code: "EUR", label: "Euro (€)" },
  { code: "USD", label: "Američki dolar ($)" },
  { code: "BAM", label: "Konvertibilna marka (KM)" },
  { code: "RSD", label: "Srpski dinar (RSD)" },
];

export const normalizeCurrency = (value) =>
  CURRENCIES.some(({ code }) => code === value) ? value : DEFAULT_CURRENCY;

export const currencySymbol = (currency) => {
  switch (normalizeCurrency(currency)) {
    case "USD": return "$";
    case "BAM": return "KM";
    case "RSD": return "RSD";
    default: return "€";
  }
};

export const formatCurrency = (value, currency = DEFAULT_CURRENCY) => {
  let rawAmount = typeof value === "number" ? value : String(value ?? "0").trim()
    .replace(/[\s€$]/g, "")
    .replace(/\b(?:KM|BAM|RSD|USD|EUR)\b/gi, "");
  if (typeof rawAmount === "string") {
    const comma = rawAmount.lastIndexOf(",");
    const dot = rawAmount.lastIndexOf(".");
    if (comma !== -1 && dot !== -1) {
      rawAmount = comma > dot ? rawAmount.replace(/\./g, "").replace(",", ".") : rawAmount.replace(/,/g, "");
    } else if (comma !== -1) {
      rawAmount = rawAmount.replace(",", ".");
    }
  }
  const amount = typeof rawAmount === "number" ? rawAmount : Number(rawAmount);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const code = normalizeCurrency(currency);

  if (code === "USD") {
    return `$${safeAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  const formatted = safeAmount.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const symbol = code === "BAM" ? "KM" : code === "RSD" ? "RSD" : "€";
  return `${formatted} ${symbol}`;
};
