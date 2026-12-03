"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { EditorialSection } from "@/lib/editorial/taxonomy";

interface EditorialSectionContextValue {
  activeSection: EditorialSection | undefined;
  setActiveSection: (section: EditorialSection | undefined) => void;
}

const EditorialSectionContext = createContext<EditorialSectionContextValue>({
  activeSection: undefined,
  setActiveSection: () => {},
});

export function EditorialSectionProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState<EditorialSection | undefined>(undefined);

  return (
    <EditorialSectionContext.Provider value={{ activeSection, setActiveSection }}>
      {children}
    </EditorialSectionContext.Provider>
  );
}

export function useActiveEditorialSection(): EditorialSection | undefined {
  return useContext(EditorialSectionContext).activeSection;
}

export function EditorialSectionSync({ section }: { section?: EditorialSection }) {
  const { setActiveSection } = useContext(EditorialSectionContext);

  useEffect(() => {
    setActiveSection(section);
    return () => setActiveSection(undefined);
  }, [section, setActiveSection]);

  return null;
}
