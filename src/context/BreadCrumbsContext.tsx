import { createContext, useState, useContext } from "react";

export interface Crumb {
  label: string;
  to?: string;
}

interface BreadcrumbContextType {
  crumbs: Crumb[];
  setCrumbs: React.Dispatch<React.SetStateAction<Crumb[]>>;
}

const BreadcrumbContext = createContext<BreadcrumbContextType | undefined>(undefined);

export const BreadcrumbProvider = ({ children }: { children: React.ReactNode }) => {
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);

  const value: BreadcrumbContextType = { crumbs, setCrumbs };

  return (
    <BreadcrumbContext.Provider value={value}>
      {children}
    </BreadcrumbContext.Provider>
  );
};

export const useBreadcrumbsContext = (): BreadcrumbContextType => {
  const ctx = useContext(BreadcrumbContext);
  if (ctx === undefined) {
    throw new Error("useBreadcrumbsContext must be used within BreadcrumbProvider");
  }
  return ctx;
};