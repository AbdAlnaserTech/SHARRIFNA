"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Direction, getDirectionForLocale, Locale } from "@sharrifna/shared";

interface DirectionContextType {
  locale: Locale;
  direction: Direction;
  toggleLocale: () => void;
  setLocale: (locale: Locale) => void;
}

const DirectionContext = createContext<DirectionContextType>({
  locale: "ar",
  direction: "rtl",
  toggleLocale: () => {},
  setLocale: () => {},
});

export const DirectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>("ar");
  const direction = getDirectionForLocale(locale);

  useEffect(() => {
    const savedLocale = (localStorage.getItem("invailix_locale") || localStorage.getItem("sharrifna_locale")) as Locale | null;
    if (savedLocale === "ar" || savedLocale === "en") {
      setLocaleState(savedLocale);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("dir", direction);
    document.documentElement.setAttribute("lang", locale);
    localStorage.setItem("invailix_locale", locale);
    localStorage.setItem("sharrifna_locale", locale);
  }, [locale, direction]);

  const toggleLocale = () => {
    setLocaleState((prev) => (prev === "ar" ? "en" : "ar"));
  };

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
  };

  return (
    <DirectionContext.Provider value={{ locale, direction, toggleLocale, setLocale }}>
      {children}
    </DirectionContext.Provider>
  );
};

export const useDirection = () => useContext(DirectionContext);
