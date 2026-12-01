import * as SecureStore from 'expo-secure-store';

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  AppTheme,
  DEFAULT_THEME,
  ThemeName,
  themes,
} from './theme';

const THEME_STORAGE_KEY =
  'stash_theme';

type ThemeContextType = {
  themeName: ThemeName;
  theme: AppTheme;

  changeTheme: (
    themeName: ThemeName
  ) => Promise<void>;

  resetTheme: () => Promise<void>;

  loadingTheme: boolean;
};

const ThemeContext =
  createContext<
    ThemeContextType | undefined
  >(undefined);

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [
    themeName,
    setThemeName,
  ] =
    useState<ThemeName>(
      DEFAULT_THEME
    );

  const [
    loadingTheme,
    setLoadingTheme,
  ] =
    useState(true);

  useEffect(() => {
    loadSavedTheme();
  }, []);

  async function loadSavedTheme() {
    try {
      const savedTheme =
        await SecureStore.getItemAsync(
          THEME_STORAGE_KEY
        );

      if (
        savedTheme &&
        savedTheme in themes
      ) {
        setThemeName(
          savedTheme as ThemeName
        );
      }
    } catch (error) {
      console.error(
        'Error al cargar tema:',
        error
      );
    } finally {
      setLoadingTheme(false);
    }
  }

  async function changeTheme(
    newTheme: ThemeName
  ) {
    try {
      setThemeName(newTheme);

      await SecureStore.setItemAsync(
        THEME_STORAGE_KEY,
        newTheme
      );
    } catch (error) {
      console.error(
        'Error al guardar tema:',
        error
      );
    }
  }

  async function resetTheme() {
    try {
      setThemeName(
        DEFAULT_THEME
      );

      await SecureStore.setItemAsync(
        THEME_STORAGE_KEY,
        DEFAULT_THEME
      );
    } catch (error) {
      console.error(
        'Error al restablecer tema:',
        error
      );
    }
  }

  return (
    <ThemeContext.Provider
      value={{
        themeName,

        theme:
          themes[themeName],

        changeTheme,

        resetTheme,

        loadingTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context =
    useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useTheme debe utilizarse dentro de ThemeProvider.'
    );
  }

  return context;
}