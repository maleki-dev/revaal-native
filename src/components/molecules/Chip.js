import React, { useContext } from 'react';
import { Pressable } from 'react-native';
import { Accent, useTheme } from '../../theme/ThemeContext';
import { accentText } from '../../utils/ui';
import { T } from '@/atoms';

export function Chip({ label, on, onPress, style }) {
  const theme = useTheme();
  const accent = useContext(Accent);
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
    style={[{ minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? accent : theme.line, backgroundColor: on ? accent : theme.card }, style]}>
    <T w={on ? 700 : 400} color={on ? accentText(accent) : theme.ink} style={{ textAlign: 'center' }}>{label}</T>
  </Pressable>;
}
