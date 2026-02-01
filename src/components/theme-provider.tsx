'use client';

import { useEffect } from 'react';
import { getSystemTheme } from '@/lib/utils';

type ThemeProviderProps = {
  children: React.ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  useEffect(() => {
    const root = document.documentElement;
    const updateTheme = () => {
      const theme = getSystemTheme();
      root.classList.toggle('dark', theme === 'dark');
    };
    updateTheme();
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', updateTheme);
    return () => media.removeEventListener('change', updateTheme);
  }, []);

  return <>{children}</>;
}
