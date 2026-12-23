'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { t, ui } from '@/lib/i18n';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [locale, setLocaleState] = useState('en');
  const [currency, setCurrencyState] = useState('EUR');
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedLocale = localStorage.getItem('aurelia_locale');
    const storedCurrency = localStorage.getItem('aurelia_currency');
    if (storedLocale) setLocaleState(storedLocale);
    if (storedCurrency) setCurrencyState(storedCurrency);
  }, []);

  useEffect(() => {
    let active = true;
    api('/settings')
      .then((data) => {
        if (!active) return;
        setSettings(data);
        if (!localStorage.getItem('aurelia_currency') && data.defaultCurrency) {
          setCurrencyState(data.defaultCurrency);
        }
        if (!localStorage.getItem('aurelia_locale') && data.defaultLanguage) {
          setLocaleState(data.defaultLanguage);
        }
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const setLocale = (value) => {
    setLocaleState(value);
    localStorage.setItem('aurelia_locale', value);
  };

  const setCurrency = (value) => {
    setCurrencyState(value);
    localStorage.setItem('aurelia_currency', value);
  };

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      currency,
      setCurrency,
      settings,
      loading,
      tx: (val) => t(val, locale),
      label: (key) => ui(locale, key),
      refreshSettings: async () => setSettings(await api('/settings')),
    }),
    [locale, currency, settings, loading]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}
