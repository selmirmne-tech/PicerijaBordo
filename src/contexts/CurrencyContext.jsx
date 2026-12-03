import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onValue } from "firebase/database";
import { currencySettingRef } from "../firebase/refs";
import { DEFAULT_CURRENCY, formatCurrency, normalizeCurrency } from "../utils/currency";

const CurrencyContext = createContext(null);
const CACHE_KEY = "app_currency_v1";

const readCachedCurrency = () => {
  try { return normalizeCurrency(localStorage.getItem(CACHE_KEY)); }
  catch { return DEFAULT_CURRENCY; }
};

export function CurrencyProvider({ children, enabled = true }) {
  const [currency, setCurrency] = useState(readCachedCurrency);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    return onValue(currencySettingRef(), (snapshot) => {
    const nextCurrency = normalizeCurrency(snapshot.val());
    setCurrency(nextCurrency);
    setReady(true);
    try { localStorage.setItem(CACHE_KEY, nextCurrency); } catch { /* cache is optional */ }
  }, (error) => {
    console.error("Ne mogu učitati valutu:", error);
    setReady(true);
    });
  }, [enabled]);

  const value = useMemo(() => ({ currency, ready, formatCurrency: (amount) => formatCurrency(amount, currency) }), [currency, ready]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency mora biti unutar CurrencyProvider.");
  return context;
}
