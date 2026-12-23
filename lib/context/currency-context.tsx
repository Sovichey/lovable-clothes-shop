"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type Currency = "USD" | "KHR";

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatCurrency: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);
const USD_TO_KHR = 4000;

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");

  useEffect(() => {
    const savedCurrency = window.localStorage.getItem("store-currency");
    if (savedCurrency === "USD" || savedCurrency === "KHR") {
      setCurrencyState(savedCurrency);
    }
  }, []);

  const setCurrency = (nextCurrency: Currency) => {
    setCurrencyState(nextCurrency);
    window.localStorage.setItem("store-currency", nextCurrency);
  };

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      formatCurrency: (amount) =>
        currency === "USD"
          ? `$${amount.toFixed(2)}`
          : `\u17db${Math.round(amount * USD_TO_KHR).toLocaleString("en-US")}`,
    }),
    [currency]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}
