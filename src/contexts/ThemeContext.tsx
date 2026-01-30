import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../api';

interface ThemeContextType {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  toggleDarkMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkModeState] = useState(() => {
    // 从 localStorage 读取
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });

  // 应用深色模式到 HTML 元素
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#1C1C1E';
      document.body.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#F2F2F7';
      document.body.style.colorScheme = 'light';
    }
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  const setDarkMode = (value: boolean) => {
    setDarkModeState(value);
    // 同步到后端（静默更新）
    api.users.updateSettings({ darkMode: value }).catch(console.error);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// 导出深色模式的颜色常量
export const darkColors = {
  bg: {
    primary: '#1C1C1E',
    secondary: '#2C2C2E',
    tertiary: '#3A3A3C',
    elevated: '#48484A',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#EBEBF5',
    tertiary: '#AEAEB2',
    quaternary: '#636366',
  },
  border: {
    primary: '#3A3A3C',
    secondary: '#48484A',
  },
  accent: {
    blue: '#0A84FF',
    green: '#30D158',
    red: '#FF453A',
    orange: '#FF9F0A',
    yellow: '#FFD60A',
    purple: '#BF5AF2',
  },
};

export const lightColors = {
  bg: {
    primary: '#FFFFFF',
    secondary: '#F2F2F7',
    tertiary: '#E5E5EA',
    elevated: '#FFFFFF',
  },
  text: {
    primary: '#1C1C1E',
    secondary: '#3C3C43',
    tertiary: '#8E8E93',
    quaternary: '#AEAEB2',
  },
  border: {
    primary: '#E5E5EA',
    secondary: '#D1D1D6',
  },
  accent: {
    blue: '#007AFF',
    green: '#34C759',
    red: '#FF3B30',
    orange: '#FF9500',
    yellow: '#FFCC00',
    purple: '#AF52DE',
  },
};
