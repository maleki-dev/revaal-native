import React, { useContext } from 'react';
import { Pressable } from 'react-native';
import { Accent, useTheme } from '../../theme/ThemeContext';
import { accentText } from '../../utils/ui';
import { T } from './Text';

export function Button({ label, onPress, danger }) {
  const theme = useTheme();
  const accent = useContext(Accent);
  const color = danger ? theme.danger : accent;
  return <Pressable onPress={onPress} android_ripple={{ color: '#ffffff44' }} style={{ backgroundColor: color, borderRadius: 16, padding: 14 }}>
    <T w={700} color={accentText(color)} style={{ textAlign: 'center' }}>{label}</T>
  </Pressable>;
}
