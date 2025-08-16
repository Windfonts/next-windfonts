'use client';

import React, { createContext, useContext } from 'react';
import { TypefaceOutput } from '@/types/typing';

interface FontDataContextType {
  previewInfo: TypefaceOutput;
}

const FontDataContext = createContext<FontDataContextType | null>(null);

interface FontDataProviderProps {
  children: React.ReactNode;
  previewInfo: TypefaceOutput;
}

export function FontDataProvider({ children, previewInfo }: FontDataProviderProps) {
  return (
    <FontDataContext.Provider value={{ previewInfo }}>
      {children}
    </FontDataContext.Provider>
  );
}

export function useFontData() {
  const context = useContext(FontDataContext);
  if (!context) {
    throw new Error('useFontData must be used within a FontDataProvider');
  }
  return context;
}
