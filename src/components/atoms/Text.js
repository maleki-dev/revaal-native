import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { right } from '../../utils/ui';

const fonts = { 400: 'Vazirmatn_400Regular', 700: 'Vazirmatn_700Bold', 900: 'Vazirmatn_900Black' };

export function T({ w = 400, size = 14, color, style, ...props }) {
  const theme = useTheme();
  return <Text {...props} style={[{ fontFamily: fonts[w], fontSize: size, color: color || theme.ink, textAlign: right }, style]} />;
}
