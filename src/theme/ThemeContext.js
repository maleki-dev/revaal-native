import React, { createContext, useContext } from 'react';
import { darkColors, lightColors } from '../theme';

const Theme = createContext(lightColors);
export const ThemeProvider = ({ dark, children }) => <Theme.Provider value={dark ? darkColors : lightColors}>{children}</Theme.Provider>;
export const useTheme = () => useContext(Theme);
export const Accent = createContext(lightColors.brand);
