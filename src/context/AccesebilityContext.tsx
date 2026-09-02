// context/AccessibilityContext.tsx
import { createContext, useContext, useState, useEffect } from "react";

interface AccessibilityContextType {
  fontSize: number;
  setFontSize: React.Dispatch<React.SetStateAction<number>>;
  colorMode: string;
  setColorMode: React.Dispatch<React.SetStateAction<string>>;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider = ({ children }: { children: React.ReactNode }) => {
  const [fontSize, setFontSize] = useState(
    () => Number(localStorage.getItem("fontSize")) || 16,
  );
  const [colorMode, setColorMode] = useState(
    () => localStorage.getItem("colorMode") || "normal",
  );

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
    localStorage.setItem("fontSize", String(fontSize));
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("colorMode", colorMode);
  }, [colorMode]);

  const value: AccessibilityContextType = { fontSize, setFontSize, colorMode, setColorMode };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const ctx = useContext(AccessibilityContext);
  if (ctx === undefined) {
    throw new Error("useAccessibility must be used within AccessibilityProvider");
  }
  return ctx;
};
